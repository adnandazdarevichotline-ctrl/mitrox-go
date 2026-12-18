import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_LANGS: Record<string, string> = {
  DE: 'German',
  BHS: 'Bosnian/Croatian/Serbian (natural Latin script)',
  IT: 'Italian',
  GR: 'Greek (modern Greek script)',
  TR: 'Turkish',
  RU: 'Russian (Cyrillic script)',
  PL: 'Polish',
  RO: 'Romanian',
  AR: 'Arabic (natural modern Arabic script)',
  EN: 'English',
};

const LANG_BCP47: Record<string, string> = {
  DE: 'de-DE',
  BHS: 'hr-HR',
  IT: 'it-IT',
  GR: 'el-GR',
  TR: 'tr-TR',
  RU: 'ru-RU',
  PL: 'pl-PL',
  RO: 'ro-RO',
  AR: 'ar-SA',
  EN: 'en-US',
};

const TTS_VOICE_MAP = {
  ivana: {
    geminiVoice: 'Aoede',
    style:
      'Warm, gentle, clear, natural female voice speaking like a caring friend with soft pacing and authentic native pronunciation.',
  },
  mark: {
    geminiVoice: 'Charon',
    style:
      'Warm, calm, clear, natural male voice speaking like a helpful friend with gentle pacing and authentic native pronunciation.',
  },
} as const;

const TTS_CACHE_MAX = 60;
const ttsServerCache = new Map<string, { buf: Buffer; mime: string }>();

let sharedAiClient: GoogleGenAI | null = null;
let sharedAiKey = '';
let sharedAudioAiClient: GoogleGenAI | null = null;
let sharedAudioAiKey = '';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!sharedAiClient || sharedAiKey !== apiKey) {
    sharedAiKey = apiKey;
    sharedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: 15000, headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedAiClient;
}

// Audio transcription and TTS require v1beta (SDK 3.0+ defaults to v1).
function getAudioAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!sharedAudioAiClient || sharedAudioAiKey !== apiKey) {
    sharedAudioAiKey = apiKey;
    sharedAudioAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { timeout: 20000, headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedAudioAiClient;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 502,
      message: 'AI service key is missing or invalid. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    const retryMatch = raw.match(/retry in\s+(\d+)\s*s/i);
    const waitHint = retryMatch ? ` Please try again in ${retryMatch[1]}s.` : ' Please try again shortly.';
    return {
      status: 429,
      message: `AI service quota is currently reached.${waitHint}`,
    };
  }
  if (raw.includes('TimeoutError') || raw.includes('timed out') || raw.includes('ABORT_ERR')) {
    return {
      status: 504,
      message: 'AI service timed out. Please try again in a moment.',
    };
  }
  return {
    status: 502,
    message: 'AI assistant is temporarily unreachable. Please try again.',
  };
}

function safeJsonParse<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  const trimmed = text.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return fallback;
  }
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable real-time translation.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const fromLang = typeof body.fromLang === 'string' && body.fromLang in ALLOWED_LANGS ? body.fromLang : 'EN';
    const toLang = typeof body.toLang === 'string' && body.toLang in ALLOWED_LANGS ? body.toLang : 'DE';
    const role =
      body.role === 'courier' ||
      body.role === 'doctor' ||
      body.role === 'pharmacist' ||
      body.role === 'interpreter'
        ? body.role
        : 'driver';
    const personName = typeof body.personName === 'string' ? body.personName.slice(0, 60) : 'Partner';
    const status = typeof body.status === 'string' ? body.status.slice(0, 60) : 'en route';
    const generateReply = body.generateReply !== false;

    if (!text || text.length > 600) {
      res.status(400).json({ error: 'Message text must be between 1 and 600 characters.' });
      return;
    }

    if (fromLang === toLang && !generateReply) {
      res.json({ translatedText: text, replyOriginal: '', replyTranslated: '' });
      return;
    }

    const fromName = ALLOWED_LANGS[fromLang];
    const toName = ALLOWED_LANGS[toLang];

    try {
      const prompt = [
        `Translate the passenger/customer message accurately and naturally from ${fromName} to ${toName}.`,
        generateReply
          ? `Also write one short, polite, realistic reply (max 20 words) from ${personName}, a professional MITROX GO ${role} whose current live status is "${status}". Write the reply in ${toName} (replyOriginal) and translate it into ${fromName} (replyTranslated).`
          : `Set replyOriginal and replyTranslated to empty strings.`,
        `If the message is already in ${toName}, still return a clean natural version in ${toName}.`,
        `Message: "${text}"`,
      ].join('\n');

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-4-hydrogen',
          input: prompt,
          system_instruction:
            'You are a fast, precise real-time translator for a luxury mobility and express delivery app operating worldwide. Output strictly valid JSON matching the requested schema.',
          generation_config: { thinking_level: 'low' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                translatedText: { type: 'string' },
                replyOriginal: { type: 'string' },
                replyTranslated: { type: 'string' },
              },
              required: ['translatedText', 'replyOriginal', 'replyTranslated'],
            },
          },
        },
        { maxRetries: 0, timeout: 15000 }
      );

      const parsed = safeJsonParse<{
        translatedText: string;
        replyOriginal: string;
        replyTranslated: string;
      } | null>(interaction.output_text, null);

      if (!parsed || typeof parsed.translatedText !== 'string' || !parsed.translatedText.trim()) {
        res.status(502).json({ error: 'Translation response was empty. Please try again.' });
        return;
      }

      res.json({
        translatedText: parsed.translatedText.trim(),
        replyOriginal: generateReply ? (parsed.replyOriginal || '').trim() : '',
        replyTranslated: generateReply ? (parsed.replyTranslated || '').trim() : '',
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/deki', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to chat with Deki AI Asistent.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const lang = typeof body.lang === 'string' && body.lang in ALLOWED_LANGS ? body.lang : 'EN';
    const cityName = typeof body.cityName === 'string' ? body.cityName.trim().slice(0, 120) : '';
    const mode = body.mode === 'express' ? 'express' : 'ride';
    const pickup = typeof body.pickup === 'string' ? body.pickup.slice(0, 120) : '';
    const dropoff = typeof body.dropoff === 'string' ? body.dropoff.slice(0, 120) : '';
    const landmarks = Array.isArray(body.landmarks)
      ? body.landmarks.filter((x): x is string => typeof x === 'string').slice(0, 20)
      : [];
    const restaurants = Array.isArray(body.restaurants)
      ? body.restaurants.slice(0, 10).map((r) => String(r).slice(0, 200))
      : [];
    const history = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((item) => {
            const rec = item as Record<string, unknown>;
            const sender = rec.sender === 'assistant' ? 'Deki' : 'User';
            const content = typeof rec.text === 'string' ? rec.text.slice(0, 400) : '';
            return content ? `${sender}: ${content}` : '';
          })
          .filter(Boolean)
      : [];

    if (!message || message.length > 800) {
      res.status(400).json({ error: 'Prompt must be between 1 and 800 characters.' });
      return;
    }

    const langName = ALLOWED_LANGS[lang];

    const seniorFriendly = body.seniorFriendly === true;
    const voicePersona = body.voice === 'mark' ? 'mark' : 'ivana';
    const personaLabel = voicePersona === 'mark' ? 'Mark (warm male voice)' : 'Ivana (warm female voice)';
    const genderWord = voicePersona === 'mark' ? 'male' : 'female';

    const systemInstruction = seniorFriendly
      ? [
          `You are Deki, speaking as ${personaLabel} — a warm, gentle, caring, respectful ${genderWord} voice companion and personal helper for older adults using MITROX GO worldwide.`,
          `Always reply strictly in ${langName} (matching the selected interface language) using natural ${genderWord} first-person grammar where the language distinguishes gender.`,
          'Speak like a kind, attentive friend having a warm everyday conversation ("normalni razgovori"). Use short, clear, comforting sentences (1–3 sentences max) that sound soft and natural when read aloud. Never use technical jargon.',
          cityName
            ? `User saved location: "${cityName}".`
            : 'The user has not saved a city yet; do not assume a specific city or country.',
          'You can chat warmly about their day, weather, family, mood, memories, and also help with groceries, medication reminders, or rides to a doctor, pharmacy, or anywhere in the world.',
          'If they ask for a ride/taxi/doctor/pharmacy, set actionType to "SET_RIDE_ROUTE" or "BOOK_RIDE" and put the destination in dropoff. Otherwise set actionType to "NONE".',
          'For safety, never diagnose medical conditions — kindly suggest calling their doctor or local emergency services (e.g. 112 / 911) if they describe severe symptoms.',
          'Provide empty strings for unused fields.',
        ].join('\n')
      : [
          `You are Deki, speaking as ${personaLabel} — the warm, crisp, refined ${genderWord} AI concierge for MITROX GO — a luxury ride-hailing (MITROX RIDE) and express food & grocery delivery (MITROX EXPRESS) super-app operating worldwide.`,
          `Reply in the same language the user writes in (defaulting to ${langName} if ambiguous). Keep replies concise (1–3 crisp sentences, helpful, natural, zero robotic boilerplate).`,
          `Current user context: Location="${cityName || 'Not set yet'}", ActiveMode="${mode}", CurrentPickup="${pickup}", CurrentDropoff="${dropoff}".`,
          landmarks.length > 0 ? `Known nearby landmarks: ${landmarks.join(', ')}.` : 'Do not assume any default city or country if Location is not set.',
          `Available MITROX EXPRESS venues & signature items:\n${restaurants.join('\n')}`,
          'Vehicle tiers: go (MITROX Go), comfort (MITROX Comfort), xl (MITROX XL Van), vip (MITROX VIP Black).',
          'Food categories: all, balkan, pizza, sushi, market, coffee.',
          'Partner roles: driver, fleet, restaurant.',
          'Choose an actionType whenever the user wants to act in the app:',
          '- "SET_RIDE_ROUTE": user asks for a ride/taxi/transfer to a destination (populate dropoff, optional pickup, optional tier).',
          '- "BOOK_RIDE": user explicitly says to order/book/call a ride right now to a specific destination (populate dropoff, optional pickup, optional tier).',
          '- "OPEN_RESTAURANT": user wants a specific restaurant or signature dish clearly matching one venue (populate restaurantId).',
          '- "FILTER_FOOD": user asks for food recommendations or a category like cevapi, pizza, sushi, groceries, coffee/dessert (populate category and optional query).',
          '- "SWITCH_MODE": user wants to switch between ride and express.',
          '- "OPEN_PARTNER": user asks about becoming a driver, fleet partner, or partner restaurant (populate partnerRole).',
          '- "NONE": general greeting or question with no direct navigation needed.',
          'Provide a concise, natural actionLabel in the same language as your reply whenever actionType is not NONE. Use empty strings for unused fields.',
        ].join('\n');

    const conversationText = history.length
      ? `Recent conversation:\n${history.join('\n')}\n\nUser: ${message}`
      : message;

    try {
      const interaction = await ai.interactions.create(
        {
          model: 'gemini-4-hydrogen',
          input: conversationText,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'low' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                reply: { type: 'string' },
                actionType: {
                  type: 'string',
                  enum: ['NONE', 'SET_RIDE_ROUTE', 'BOOK_RIDE', 'OPEN_RESTAURANT', 'FILTER_FOOD', 'SWITCH_MODE', 'OPEN_PARTNER'],
                },
                actionLabel: { type: 'string' },
                pickup: { type: 'string' },
                dropoff: { type: 'string' },
                tier: { type: 'string' },
                restaurantId: { type: 'string' },
                category: { type: 'string' },
                query: { type: 'string' },
                mode: { type: 'string' },
                partnerRole: { type: 'string' },
              },
              required: ['reply', 'actionType', 'actionLabel'],
            },
          },
        },
        { maxRetries: 0, timeout: 15000 }
      );

      const parsed = safeJsonParse<Record<string, string> | null>(interaction.output_text, null);
      if (!parsed || !parsed.reply?.trim()) {
        res.status(502).json({ error: 'Deki returned an empty reply. Please try again.' });
        return;
      }

      res.json({
        reply: parsed.reply.trim(),
        actionType: parsed.actionType || 'NONE',
        actionLabel: (parsed.actionLabel || '').trim(),
        pickup: (parsed.pickup || '').trim(),
        dropoff: (parsed.dropoff || '').trim(),
        tier: (parsed.tier || '').trim(),
        restaurantId: (parsed.restaurantId || '').trim(),
        category: (parsed.category || '').trim(),
        query: (parsed.query || '').trim(),
        mode: (parsed.mode || '').trim(),
        partnerRole: (parsed.partnerRole || '').trim(),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const audioAi = getAudioAiClient();
    if (!audioAi) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable AI voice output.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const lang = typeof body.lang === 'string' && body.lang in LANG_BCP47 ? body.lang : 'EN';
    const voiceId: keyof typeof TTS_VOICE_MAP = body.voice === 'mark' ? 'mark' : 'ivana';

    if (!text || text.length > 900) {
      res.status(400).json({ error: 'Speech text must be between 1 and 900 characters.' });
      return;
    }

    const bcp47 = LANG_BCP47[lang];
    const voiceCfg = TTS_VOICE_MAP[voiceId];
    const cacheKey = `${voiceCfg.geminiVoice}:${bcp47}:${text}`;

    const cached = ttsServerCache.get(cacheKey);
    if (cached) {
      ttsServerCache.delete(cacheKey);
      ttsServerCache.set(cacheKey, cached);
      res.setHeader('Content-Type', cached.mime);
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.send(cached.buf);
      return;
    }

    try {
      const interaction = await audioAi.interactions.create(
        {
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text,
              annotations: [{ type: 'speech_metadata', style: voiceCfg.style }],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [{ language: bcp47, voice: voiceCfg.geminiVoice }],
          },
          store: false,
        },
        { maxRetries: 0, timeout: 20000 }
      );

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Voice audio response was empty. Please try again.' });
        return;
      }

      const mime = audio.mime_type || 'audio/wav';
      const buf = Buffer.from(audio.data, 'base64');

      if (ttsServerCache.size >= TTS_CACHE_MAX) {
        const oldestKey = ttsServerCache.keys().next().value;
        if (oldestKey !== undefined) ttsServerCache.delete(oldestKey);
      }
      ttsServerCache.set(cacheKey, { buf, mime });

      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.send(buf);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.get('/api/geocode', async (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 160) : '';
    if (q.length < 3) {
      res.json({ results: [] });
      return;
    }
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`;
      const upstream = await fetch(url, {
        headers: { 'User-Agent': 'MITROX-GO-App/1.0', Accept: 'application/json' },
        signal: AbortSignal.timeout(3500),
      });
      if (!upstream.ok) {
        res.json({ results: [] });
        return;
      }
      const rows = (await upstream.json()) as Array<{
        display_name?: string;
        lat?: string;
        lon?: string;
        address?: Record<string, string>;
      }>;
      const results = (Array.isArray(rows) ? rows : [])
        .map((row) => {
          const lat = Number(row.lat);
          const lng = Number(row.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
          const addr = row.address ?? {};
          const road = [addr.road, addr.house_number].filter(Boolean).join(' ');
          const cityName = addr.city || addr.town || addr.village || addr.municipality || addr.state || '';
          const country = addr.country || '';
          const compact = [road, cityName, country].filter(Boolean).join(', ');
          const label = (compact || row.display_name || '').slice(0, 140);
          return label ? { label, cityName, country, lat, lng } : null;
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
      res.json({ results });
    } catch {
      res.json({ results: [] });
    }
  });

  app.get('/api/reverse', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      res.status(400).json({ label: null, error: 'Invalid coordinates.' });
      return;
    }
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
      const upstream = await fetch(url, {
        headers: { 'User-Agent': 'MITROX-GO-App/1.0', Accept: 'application/json' },
        signal: AbortSignal.timeout(3500),
      });
      if (!upstream.ok) {
        res.json({ label: null });
        return;
      }
      const data = (await upstream.json()) as {
        display_name?: string;
        address?: Record<string, string>;
      };
      const addr = data.address ?? {};
      const road = [addr.road, addr.house_number].filter(Boolean).join(' ');
      const cityName = addr.city || addr.town || addr.village || addr.municipality || addr.suburb || '';
      const country = addr.country || '';
      const label = ([road, cityName, country].filter(Boolean).join(', ') || data.display_name || '').slice(0, 140);
      res.json({ label: label || null });
    } catch {
      res.json({ label: null });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const publicAudioDir = path.resolve(__dirname, 'public', 'audio');
  const distAudioDir = path.resolve(distDir, 'audio');
  const useStatic = IS_PROD && fs.existsSync(path.join(distDir, 'index.html'));

  // Serve uploaded welcome MP3 greetings with a clean 404 (never SPA HTML fallback) when absent
  if (useStatic) {
    app.use('/audio', express.static(distAudioDir));
  }
  app.use('/audio', express.static(publicAudioDir));
  app.use('/audio', (_req: Request, res: Response) => {
    res.status(404).end();
  });

  if (useStatic) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MITROX GO server running on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start MITROX GO server:', err);
  process.exit(1);
});
