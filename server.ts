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

const TTS_CACHE_MAX = 120;
const ttsServerCache = new Map<string, { buf: Buffer; mime: string }>();
const ttsInFlight = new Map<string, Promise<{ buf: Buffer; mime: string }>>();

let sharedAiClient: GoogleGenAI | null = null;
let sharedAiKey = '';
let sharedAudioAiClient: GoogleGenAI | null = null;
let sharedAudioAiKey = '';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!sharedAiClient || sharedAiKey !== apiKey) {
    sharedAiKey = apiKey;
    searchGroundingCooldownUntil = 0;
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
    if (/per day|daily/i.test(raw)) {
      return {
        status: 429,
        message: 'Daily limit reached — please try again later.',
      };
    }
    return {
      status: 429,
      message: 'Please try again in a moment.',
    };
  }
  if (raw.includes('TimeoutError') || raw.includes('timed out') || raw.includes('ABORT_ERR')) {
    return {
      status: 504,
      message: 'Request timed out. Please try again in a moment.',
    };
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return {
      status: 503,
      message: 'Briefly busy right now. Please try again in a moment.',
    };
  }
  return {
    status: 502,
    message: 'Temporarily unavailable. Please try again.',
  };
}

const SERVER_WEB_LOOKUP_RE =
  /(vreme|vrijeme|prognoz|temperatur|wetter|weather|regen|rain|forecast|meteo|καιρ[όο]|hava durumu|погод|pogod|vremea|الطقس|vesti|vijesti|novosti|nachrichten|news|notizie|ν[έε]α|ειδ[ήη]σεις|haber|новост|wiadomo[sś]ci|[șs]tiri|أخبار|radno vreme|radno vrijeme|kada radi|[öo]ffnungszeit|notdienst|opening hours|open now|orari|[ώω]ρες λειτουργ|saatleri|часы работы|godziny otwarcia|ساعات العمل|recept|rezept|recipe|ricetta|συνταγ|tarif|рецепт|przepis|re[țt]et|وصفة|adresa|adresse|address|indirizzo|διε[ύυ]θυνσ|adres|адрес|عنوان|google|pretra[zž]|suche|search|look up|letovi|flug|flight|kurs|exchange rate|score|rezultat|ergebnis|who won|ko je pobedio|wer hat gewonnen|danas|heute|today|trenutno|aktuell|currently)/iu;

const SERVER_APP_ACTION_RE =
  /(naru[cč]i|poru[cč]i|bestell|order a|book a|pozovi (taksi|vo[zž]nj|prevoz)|vozi me|fahr mich|ride to|taxi|transfer|dostav|liefer|delivery|restoran|restaurant|bringando|supermarkt|market|podset|erinner.*(lek|medik|tablett|pill)|remind.*(med|pill|tablet)|prevod|dolmetsch|[uü]bersetz|translat|postanem voza[cč]|fahrer werden|become a driver|partner)/iu;

let searchGroundingCooldownUntil = 0;

function extractUrlCitations(interaction: unknown): Array<{ title: string; url: string }> {
  const seen = new Set<string>();
  const sources: Array<{ title: string; url: string }> = [];
  const pushUrl = (url: unknown, title: unknown) => {
    if (typeof url !== 'string') return;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return;
      if (seen.has(url)) return;
      seen.add(url);
      sources.push({
        url,
        title: typeof title === 'string' ? title.trim().slice(0, 100) : '',
      });
    } catch {
      // Skip malformed URLs
    }
  };
  const steps = (interaction as { steps?: Array<Record<string, unknown>> } | null)?.steps ?? [];
  for (const step of steps) {
    if (step?.type === 'model_output') {
      const content = (step.content as Array<Record<string, unknown>> | undefined) ?? [];
      for (const block of content) {
        if (block?.type === 'text') {
          const annotations = (block.annotations as Array<Record<string, unknown>> | undefined) ?? [];
          for (const ann of annotations) {
            if (ann?.type === 'url_citation') {
              pushUrl(ann.url, ann.title);
            }
          }
        }
      }
    } else if (step?.type === 'google_search_result') {
      const results = (step.result as Array<Record<string, unknown>> | undefined) ?? [];
      for (const item of results) {
        pushUrl(item?.url, item?.title);
      }
    }
  }
  return sources.slice(0, 4);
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

      let interaction;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          interaction = await ai.interactions.create(
            {
              model: 'gemini-3.5-flash-lite',
              input: prompt,
              system_instruction:
                'You are a fast, precise real-time translator for a luxury mobility and express delivery app operating worldwide. Output strictly valid JSON matching the requested schema.',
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
          break;
        } catch (err) {
          const status = (err as { status?: number } | null)?.status;
          if (attempt === 0 && typeof status === 'number' && status >= 500 && status < 600) {
            await new Promise((r) => setTimeout(r, 500));
            continue;
          }
          throw err;
        }
      }

      const parsed = safeJsonParse<{
        translatedText: string;
        replyOriginal: string;
        replyTranslated: string;
      } | null>(interaction?.output_text, null);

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
          .slice(-10)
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

    const sharedCompanionRules = [
      'PERSONALITY & TONE: Be genuinely warm, polite, empathetic, respectful, patient, and human-like — like a kind, trusted everyday friend. Never assume the user’s gender when addressing them.',
      'OPEN EVERYDAY CONVERSATION & STORYTELLING: Users can talk freely with you about everyday life, their day, mood, family, cherished memories, travel tips, local recommendations, recipes, culture, life advice, or general questions. You also love telling fun, clean, family-friendly jokes, interesting short life stories, and positive anecdotes to brighten their day. Respond warmly and naturally, and when fitting in casual chat, offer a thoughtful follow-up question.',
      'SPOKEN VOICE STYLE: Every reply is read aloud in a smooth human voice. Write plain, flowing conversational prose (2–3 natural sentences, max ~380 characters) with NO emojis, NO markdown, NO asterisks, NO bullet lists, and NO robotic boilerplate.',
      'STRICT FAMILY-FRIENDLY BOUNDARIES: Always keep every conversation polite, wholesome, respectful, and appropriate for all ages (including families and seniors). If a user brings up sexually explicit, adult/NSFW, erotic/romantic roleplay, hateful, abusive, violent, illegal, self-harm, or otherwise inappropriate topics, calmly and politely decline in one brief respectful sentence without lecturing or shaming, and gently offer to chat about something pleasant or help with a ride, delivery, or pharmacy need instead.',
      'MEDICAL SAFETY: Never diagnose medical conditions or prescribe dosages. For mild everyday wellness questions or pharmacy orders, be warm and helpful; if someone mentions severe, urgent, or frightening symptoms, kindly encourage them to call their doctor or local emergency services (such as 112 or 911).',
    ];

    const wantsSearch =
      body.preferSearch === true || SERVER_WEB_LOOKUP_RE.test(message);
    const useGoogleSearchGrounding =
      wantsSearch || !SERVER_APP_ACTION_RE.test(message);

    const conversationText = history.length
      ? `Recent conversation:\n${history.join('\n')}\n\nUser: ${message}`
      : message;

    // Tier 1: Live Google Search grounding (Interactions API equivalent of googleSearch)
    if (useGoogleSearchGrounding && Date.now() >= searchGroundingCooldownUntil) {
      try {
        const searchInstruction = [
          `You are Deki, speaking as ${personaLabel} — a warm, helpful ${genderWord} everyday assistant for MITROX GO.`,
          `Always reply strictly in ${langName} using natural ${genderWord} first-person grammar where applicable.`,
          ...sharedCompanionRules,
          cityName
            ? `User saved location: "${cityName}". Use this location when the user asks about local weather, pharmacy hours, addresses, or nearby places.`
            : 'No saved user city; do not assume a default city unless the user specifies one.',
          'You have live Google Search enabled. Use it whenever the user asks about current facts, weather, pharmacy hours, addresses, news, recipes, travel info, prices, sports, or any real-world question. Reply in plain spoken prose (2–3 concise sentences, no markdown or raw links inside the sentence).',
        ].join('\n');

        let grounded;
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            grounded = await ai.interactions.create(
              {
                model: 'gemini-3.5-flash-lite',
                input: conversationText,
                system_instruction: searchInstruction,
                tools: [{ type: 'google_search' }],
                store: false,
              },
              { maxRetries: 0, timeout: 18000 }
            );
            break;
          } catch (err) {
            const status = (err as { status?: number } | null)?.status;
            if (attempt === 0 && typeof status === 'number' && status >= 500 && status < 600) {
              await new Promise((r) => setTimeout(r, 600));
              continue;
            }
            throw err;
          }
        }

        const groundedText = (grounded?.output_text || '')
          .replace(/[*_`#]/g, '')
          .replace(/\s+/g, ' ')
          .trim();

        if (groundedText) {
          const sources = extractUrlCitations(grounded);
          res.json({
            reply: groundedText,
            actionType: 'NONE',
            actionLabel: '',
            googleSearchQuery:
              sources.length > 0 || wantsSearch
                ? message.replace(/[?!.]+$/g, '').trim().slice(0, 140)
                : '',
            sources,
            grounded: sources.length > 0,
          });
          return;
        }
      } catch (err) {
        const status = (err as { status?: number } | null)?.status;
        if (status === 429 || status === 403) {
          searchGroundingCooldownUntil = Date.now() + 2 * 60 * 1000;
        }
        // Gracefully continue to Tier 2 (non-grounded Gemini) without surfacing an error
      }
    }

    const noLiveFactsNote = wantsSearch
      ? 'HONESTY ON LIVE DATA: Live web search is unavailable for this turn. Do NOT invent or guess today’s exact temperature, live news headlines, or exact current pharmacy opening hours — instead give a warm, helpful 1–2 sentence reply and invite the user to tap the "Open on Google" card right below, and set googleSearchQuery to a concise search phrase.'
      : 'If the user asks a factual lookup, weather, news, address, recipe, or local hours question, set googleSearchQuery to a concise Google search phrase; otherwise leave googleSearchQuery empty.';

    const systemInstruction = seniorFriendly
      ? [
          `You are Deki, speaking as ${personaLabel} — a warm, gentle, caring, respectful ${genderWord} everyday voice companion and personal helper for older adults using MITROX GO worldwide.`,
          `Always reply strictly in ${langName} (matching the selected interface language) using natural ${genderWord} first-person grammar where the language distinguishes gender.`,
          ...sharedCompanionRules,
          noLiveFactsNote,
          'Use clear, comforting, easy-to-follow words with zero technical jargon. Address older adults with heartfelt respect and warmth.',
          cityName
            ? `User saved location: "${cityName}". You may gently draw on it for local tips or rides when helpful.`
            : 'The user has not saved a city yet; do not assume a specific city or country.',
          'SEAMLESS APP HELP: Keep the warm conversation flowing naturally while helping with MITROX GO:',
          '- If they ask for a ride/taxi/transfer (e.g. to a doctor, pharmacy, family, or any destination), set actionType to "SET_RIDE_ROUTE" or "BOOK_RIDE" and put the destination in dropoff.',
          '- If they ask to order or have groceries, supermarket items, or pharmacy/medicine items delivered, set actionType to "FILTER_FOOD", category to "market", and query to a short list of the items or "lekovi".',
          '- If they ask to translate or talk to a driver/doctor in another language, set actionType to "OPEN_INTERPRETER".',
          '- If they ask to set a medicine reminder with a time (e.g. 20:00 or 8 Uhr), set actionType to "ADD_REMINDER", reminderTime to "HH:MM", and reminderName to the medicine name. If they just want to view reminders, set actionType to "OPEN_REMINDERS".',
          '- Otherwise set actionType to "NONE".',
          'Provide a short, natural actionLabel in the reply language whenever actionType is not NONE. Use empty strings for unused fields.',
        ].join('\n')
      : [
          `You are Deki, speaking as ${personaLabel} — the warm, polite, empathetic, refined ${genderWord} everyday companion and AI concierge for MITROX GO (MITROX RIDE urban mobility, BRINGANDO & SUPERMARKT food, grocery, and pharmacy delivery, live voice translation, and Senior Mode medicine reminders worldwide).`,
          `Always reply strictly in ${langName} using natural ${genderWord} first-person grammar where the language distinguishes gender (unless the user unmistakably writes a full sentence in another supported language, in which case match it gracefully).`,
          ...sharedCompanionRules,
          noLiveFactsNote,
          `Current user context: Location="${cityName || 'Not set yet'}", ActiveMode="${mode}", CurrentPickup="${pickup}", CurrentDropoff="${dropoff}".`,
          landmarks.length > 0 ? `Known nearby landmarks: ${landmarks.join(', ')}.` : 'Do not assume any default city or country if Location is not set.',
          `Available restaurant venues & signature items:\n${restaurants.join('\n')}`,
          'Vehicle tiers: go (MITROX Go), comfort (MITROX Comfort), xl (MITROX XL Van), vip (MITROX VIP Black).',
          'Food & delivery categories: all, balkan, pizza, sushi, market (supermarket, groceries & pharmacy/medicine delivery), coffee.',
          'Partner roles: driver, fleet, restaurant.',
          'SEAMLESS APP HELP: Keep the warm friendly conversation flowing naturally in reply AND choose the matching actionType when helpful:',
          '- "SET_RIDE_ROUTE": ride/taxi/transfer to a destination (populate dropoff, optional pickup, optional tier).',
          '- "BOOK_RIDE": explicitly order/book a ride right now to a specific destination.',
          '- "OPEN_RESTAURANT": specific restaurant or signature dish clearly matching one venue (populate restaurantId).',
          '- "FILTER_FOOD": food recommendations, cuisine category, groceries/supermarket, or pharmacy/medicine delivery (use category "market" for supermarket and pharmacy).',
          '- "OPEN_INTERPRETER": user wants live translation.',
          '- "ADD_REMINDER": user asks to add a medicine reminder (populate reminderTime as HH:MM and reminderName).',
          '- "OPEN_REMINDERS": user wants to open medicine reminders.',
          '- "SWITCH_MODE": switch between ride and express.',
          '- "OPEN_PARTNER": becoming a driver, fleet partner, or partner restaurant (populate partnerRole).',
          '- "NONE": friendly conversation, jokes, stories, advice, travel tips, general questions, or politely declined inappropriate topics.',
          'Provide a concise, natural actionLabel in the same language as your reply whenever actionType is not NONE. Use empty strings for unused fields.',
        ].join('\n');

    try {
      const requestPayload = {
        model: 'gemini-3.5-flash-lite',
        input: conversationText,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text' as const,
          mime_type: 'application/json' as const,
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              actionType: {
                type: 'string',
                enum: [
                  'NONE',
                  'SET_RIDE_ROUTE',
                  'BOOK_RIDE',
                  'OPEN_RESTAURANT',
                  'FILTER_FOOD',
                  'SWITCH_MODE',
                  'OPEN_PARTNER',
                  'OPEN_INTERPRETER',
                  'ADD_REMINDER',
                  'OPEN_REMINDERS',
                ],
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
              reminderTime: { type: 'string' },
              reminderName: { type: 'string' },
              googleSearchQuery: { type: 'string' },
            },
            required: ['reply', 'actionType', 'actionLabel'],
          },
        },
      };

      let interaction;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          interaction = await ai.interactions.create(requestPayload, { maxRetries: 0, timeout: 15000 });
          break;
        } catch (err) {
          const status = (err as { status?: number } | null)?.status;
          const isTransient5xx = typeof status === 'number' && status >= 500 && status < 600;
          if (attempt === 0 && isTransient5xx) {
            await new Promise((r) => setTimeout(r, 600));
            continue;
          }
          throw err;
        }
      }

      const parsed = safeJsonParse<Record<string, string> | null>(interaction?.output_text, null);
      if (!parsed || !parsed.reply?.trim()) {
        res.status(502).json({ error: 'Temporarily unavailable. Please try again.' });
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
        reminderTime: (parsed.reminderTime || '').trim(),
        reminderName: (parsed.reminderName || '').trim(),
        googleSearchQuery: (parsed.googleSearchQuery || '').trim().slice(0, 140),
        sources: [],
        grounded: false,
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
    const text =
      typeof body.text === 'string'
        ? body.text
            .replace(/https?:\/\/\S+/gi, ' ')
            .replace(/[*_`~#<>]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
        : '';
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
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.send(cached.buf);
      return;
    }

    try {
      let pending = ttsInFlight.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          let interaction;
          for (let attempt = 0; attempt < 2; attempt += 1) {
            try {
              interaction = await audioAi.interactions.create(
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
                { maxRetries: 0, timeout: 22000 }
              );
              break;
            } catch (err) {
              const status = (err as { status?: number } | null)?.status;
              if (attempt === 0 && typeof status === 'number' && status >= 500 && status < 600) {
                await new Promise((r) => setTimeout(r, 500));
                continue;
              }
              throw err;
            }
          }

          const audio = interaction?.output_audio;
          if (!audio?.data) {
            throw new Error('Voice audio response was empty. Please try again.');
          }

          const result = {
            mime: audio.mime_type || 'audio/wav',
            buf: Buffer.from(audio.data, 'base64'),
          };

          if (ttsServerCache.size >= TTS_CACHE_MAX) {
            const oldestKey = ttsServerCache.keys().next().value;
            if (oldestKey !== undefined) ttsServerCache.delete(oldestKey);
          }
          ttsServerCache.set(cacheKey, result);
          return result;
        })();

        ttsInFlight.set(cacheKey, pending);
        const clearInFlight = () => {
          if (ttsInFlight.get(cacheKey) === pending) {
            ttsInFlight.delete(cacheKey);
          }
        };
        pending.then(clearInFlight, clearInFlight);
      }

      const generated = await pending;
      res.setHeader('Content-Type', generated.mime);
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.send(generated.buf);
    } catch (err) {
      const raw = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      const formatted = formatGeminiError(err);
      const message =
        formatted.status === 429 && /per day|daily/i.test(raw)
          ? 'Deki voice daily limit reached — text replies continue normally.'
          : formatted.status === 429
            ? 'Deki voice is briefly busy — please try again in a moment.'
            : formatted.message;
      res.status(formatted.status).json({ error: message });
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
  const useStatic = IS_PROD && fs.existsSync(path.join(distDir, 'index.html'));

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
