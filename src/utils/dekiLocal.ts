import { RESTAURANTS } from '../data/restaurants';
import type { DekiAction, FoodCategory, LangCode, VehicleTierId } from '../types/app';
import { getLangMeta, parseMedicationVoice } from './speech';

export interface LocalDekiResult {
  reply: string;
  action?: DekiAction;
  googleSearchQuery?: string;
}

export interface LocalDekiContext {
  lang: LangCode;
  cityName: string;
  seniorFriendly?: boolean;
}

interface LangPack {
  greetings: string[];
  thanks: string[];
  goodbyes: string[];
  jokes: string[];
  stories: string[];
  advice: string[];
  family: string[];
  empathy: string[];
  travel: string[];
  general: string[];
  boundary: string;
  timeReply: (time: string, date: string) => string;
  webReply: (query: string) => string;
  rideReply: (dest: string) => string;
  rideLabel: (dest: string) => string;
  rideAskReply: string;
  rideOpenLabel: string;
  foodReply: string;
  foodLabel: string;
  restaurantReply: (name: string) => string;
  restaurantLabel: (name: string) => string;
  marketReply: string;
  marketLabel: string;
  pharmacyReply: string;
  pharmacyLabel: string;
  interpreterReply: string;
  interpreterLabel: string;
  reminderAddedReply: (time: string, name: string) => string;
  reminderAddedLabel: string;
  reminderOpenReply: string;
  reminderOpenLabel: string;
  reminderDefaultName: string;
  partnerReply: string;
  partnerLabel: string;
}

const PACKS: Record<LangCode, LangPack> = {
  BHS: {
    greetings: [
      'Zdravo! Baš mi je drago što se javljaš. Kako ti prolazi dan? Možemo ćaskati o svemu, ispričati vic, ili srediti vožnju i dostavu.',
      'Dobro došli! Tu sam, slušam te pažljivo. O čemu bi voleo ili volela da pričamo danas — o porodici, uspomenama, putovanjima ili nečemu vedrom?',
      'Hej, divno je čuti te! Nadam se da ti je danas lep i miran dan. Slobodno pričaj sa mnom ili reci ako ti treba vožnja, apoteka ili dostava.',
    ],
    thanks: [
      'Uvek i od srca! Ako ti još nešto zatreba ili samo poželiš društvo za razgovor, ja sam uvek tu.',
      'Nema na čemu, zadovoljstvo je moje! Reci slobodno kad god poželiš novu priču, šalu ili pomoć.',
    ],
    goodbyes: [
      'Čuvaj se i želim ti divan, miran nastavak dana! Javi se kad god poželiš da proćaskamo.',
      'Doviđenja i sve najlepše! Ovde sam kad god ti zatreba topao razgovor ili vožnja.',
    ],
    jokes: [
      'Evo jednog vedrog! Pita učiteljica Pericu: Zašto sat u učionici uvek ide napred? A Perica kaže: Pa zato što ni on ne voli da se vraća na jučerašnju lekciju!',
      'Evo jedne lagane šale! Zašto kafa uvek ima puno prijatelja ujutru? Zato što je prva koja ti kaže dobro jutro i nikad te ne pita zašto si još u papučama!',
      'Jedan lep za osmeh! Razgovaraju dve jabuke na drvetu. Jedna pita: Šta misliš o ovom vetru? Druga odgovara: Super je, drži nas u dobroj formi!',
    ],
    stories: [
      'Evo jedne lepe priče. U malom gradu jedan pekar je svakog jutra ostavljao dva topla hleba na klupi ispred radnje za svakoga kome zatreba. Godinama kasnije, ceo komšiluk je počeo da ostavlja voće, cveće i lepe poruke pored te klupe. Jedna mala dobrota zaista ume da probudi čitavu ulicu.',
      'Evo jedne tople anegdote. Jedan stariji gospodin putovao je vozom i uvek nosio termos sa čajem i dve šolje. Kad god bi neko seo preko puta njega, ponudio bi šolju toplog čaja. Govorio je da je tako na svakom putovanju stigao kući sa bar jednim novim prijateljem.',
    ],
    advice: [
      'Moj mali savet za danas: uspori na pet minuta, popij čašu vode ili topli čaj i seti se jedne lepe stvari koja ti se dogodila ove nedelje. Male pauze vraćaju mir i snagu.',
      'Kad je dan težak, ne moraš rešiti sve odjednom. Uradi samo jedan mali, lagani korak koji te raduje — i budi blag prema sebi, jer daješ sve od sebe.',
    ],
    family: [
      'Porodica i lepe uspomene su najveće blago koje nosimo u srcu. Miris domaće kuhinje i smeh najmilijih uvek greju dušu. Koja ti je najdraža uspomena iz tog vremena?',
      'Tako je lepo kad se setimo ljudi koje volimo. Te tople priče ostaju sa nama zauvek. Slobodno mi ispričaj još nešto o njima, rado slušam.',
    ],
    empathy: [
      'Razumem te potpuno i drago mi je što si to podelio ili podelila sa mnom. Nisi sam u ovome — ako želiš, možemo još malo da pričamo ili da te razvedrim nekom lepom pričom.',
      'Žao mi je ako ti je danas malo teže. Sasvim je u redu da se ponekad tako osećamo. Udahni polako, tu sam uz tebe koliko god želiš da razgovaramo.',
    ],
    travel: [
      'Putovanja su najlepša kad ne žuriš — izaberi jednu mirnu šetnju, lokalnu pijacu i malu kafanu gde sede meštani. Imaš li već neki grad na umu koji želiš da istražiš?',
      'Sjajan savet za put: uvek ponesi udobnu obuću, malo vode i radoznalost. Ako želiš najnovije preporuke za neki grad, otvorio sam ti i brzu Google pretragu.',
    ],
    general: [
      'Hvala ti što pričaš sa mnom! Baš volim ovako opuštene razgovore. Reci mi malo više o tome, ili izaberi da li želiš šalu, priču, vožnju ili dostavu.',
      'To zvuči baš zanimljivo! Rado slušam šta misliš o tome. Kad god zatreba, mogu ti pomoći i oko vožnje, hrane, apoteke, prevoda ili podsetnika za lekove.',
      'Divno je što imamo priliku da proćaskamo. Nastavi slobodno, tu sam da te saslušam i pomognem u svemu što ti danas treba.',
    ],
    boundary:
      'Žao mi je, o takvim temama ne mogu da razgovaram jer želim da naš razgovor uvek ostane pristojan i prijatan za sve. Rado ću popričati o nečemu lepom ili pomoći oko vožnje, dostave ili apoteke.',
    timeReply: (time, date) => `Trenutno je ${time}, a danas je ${date}. Nadam se da ti je lep i prijatan dan!`,
    webReply: (q) => `Pripremio sam ti direktnu Google pretragu za "${q}" odmah ispod. Samo dodirni karticu da vidiš najnovije i najtačnije informacije.`,
    rideReply: (dest) => `Rado! Pripremio sam ti rutu do ${dest}. Dodirni dugme ispod kad god želiš da proveriš i potvrdiš vožnju.`,
    rideLabel: (dest) => `Vožnja do: ${dest}`,
    rideAskReply: 'Naravno, rado ću ti pomoći oko vožnje! Otvori ekran za vožnju i reci gde želiš da ideš.',
    rideOpenLabel: 'Otvori MITROX RIDE',
    foodReply: 'Naravno, rado ću pomoći da pronađeš nešto ukusno! Pripremio sam ti pregled restorana odmah ispod.',
    foodLabel: 'Otvori restorane',
    restaurantReply: (name) => `Odličan izbor! Pripremio sam ti jelovnik za ${name} odmah ispod.`,
    restaurantLabel: (name) => `Otvori ${name}`,
    marketReply: 'Rado! Otvorio sam ti naš supermarket sa svežim namirnicama i brzom dostavom odmah ispod.',
    marketLabel: 'Otvori supermarket',
    pharmacyReply: 'Naravno, tu sam da pomognem oko apoteke. Pripremio sam ti sekciju sa apotekom i osnovnim lekovima — a kod jačih tegoba uvek se posavetuj sa lekarom.',
    pharmacyLabel: 'Otvori apoteku i lekove',
    interpreterReply: 'Odlična ideja! Otvori našeg prevodioca uživo ispod i prevodiću ti svaku rečenicu glasno u oba smera.',
    interpreterLabel: 'Otvori prevodioca uživo',
    reminderAddedReply: (time, name) => `Sačuvao sam ti podsetnik za lekove: ${name} u ${time}. Podsetiću te nežnim zvonom i glasom na vreme!`,
    reminderAddedLabel: 'Otvori podsetnike za lekove',
    reminderOpenReply: 'Rado! Ovde možeš lako dodati ili pregledati sve svoje podsetnike za lekove.',
    reminderOpenLabel: 'Otvori podsetnike za lekove',
    reminderDefaultName: 'Lek / tableta',
    partnerReply: 'Drago mi je što te zanima saradnja! Otvori prijavu za vozače i partnere jednim dodirom ispod.',
    partnerLabel: 'Otvori partnersku prijavu',
  },
  DE: {
    greetings: [
      'Hallo! Wie schön, von dir zu hören. Wie verläuft dein Tag heute? Wir können einfach plaudern, einen Witz erzählen oder eine Fahrt und Lieferung planen.',
      'Herzlich willkommen! Ich bin ganz Ohr. Worüber möchtest du heute sprechen — über den Alltag, Familie, schöne Erinnerungen oder ein kleines Reiseziel?',
      'Guten Tag, schön dass du da bist! Ich hoffe, es geht dir richtig gut. Rede gern frei mit mir oder sag Bescheid, wenn du eine Fahrt oder die Apotheke brauchst.',
    ],
    thanks: [
      'Sehr gerne, von Herzen! Wenn du noch etwas brauchst oder einfach weiterplaudern möchtest, bin ich immer für dich da.',
      'Immer gern geschehen! Sag einfach Bescheid, wann immer du Lust auf eine Geschichte, einen Witz oder Hilfe hast.',
    ],
    goodbyes: [
      'Pass gut auf dich auf und hab noch einen wunderbaren, ruhigen Tag! Melde dich jederzeit wieder.',
      'Auf Wiedersehen und alles Liebe! Ich bin immer hier für ein nettes Gespräch oder eine bequeme Fahrt.',
    ],
    jokes: [
      'Hier ist ein kleiner zum Schmunzeln! Warum nehmen Bienen eigentlich nie ein Taxi? Weil sie ihren eigenen Flug-Service mit eingebauter Musik haben!',
      'Noch ein freundlicher Witz! Was sagt die eine Kaffeetasse morgens zur anderen? Komm, wir machen jemandem heute wieder gute Laune!',
      'Ein kleiner für ein Lächeln! Warum ist die Uhr im Wohnzimmer immer so beliebt? Weil sie sich wirklich für jeden Zeit nimmt!',
    ],
    stories: [
      'Hier ist eine schöne kurze Geschichte. In einem kleinen Ort legte ein Bäcker jeden Morgen zwei warme Brötchen auf eine Bank vor seinem Laden für jeden, der sie brauchte. Schon bald stellten Nachbarn Blumen, Äpfel und nette Zettel dazu. Eine einzige kleine Geste hat die ganze Straße wärmer gemacht.',
      'Eine kleine positive Anekdote: Ein älterer Herr nahm auf jeder Zugfahrt immer eine Thermoskanne Tee und zwei Tassen mit. Sobald jemand gegenüber saß, lud er freundlich auf eine Tasse ein. Er sagte immer, so komme er von jeder Reise mit einem neuen Freund zurück.',
    ],
    advice: [
      'Ein kleiner Tipp für heute: Gönn dir fünf ruhige Minuten, trink ein Glas Wasser oder eine Tasse Tee und denk an eine schöne Kleinigkeit aus dieser Woche. Das gibt sofort neue Kraft.',
      'Wenn ein Tag sich schwer anfühlt, muss nicht alles sofort erledigt sein. Ein einziger kleiner, angenehmer Schritt reicht oft schon, um das Herz leichter zu machen.',
    ],
    family: [
      'Familie und gemeinsame Erinnerungen sind das Wertvollste, was wir im Herzen tragen. Der Duft von Sonntagsessen und gemeinsames Lachen bleiben für immer. Welche Erinnerung liegt dir besonders am Herzen?',
      'Es ist so schön, an liebe Menschen zu denken. Solche warmen Geschichten begleiten uns ein Leben lang. Erzähl mir gern noch ein bisschen mehr davon.',
    ],
    empathy: [
      'Ich verstehe dich sehr gut und danke dir für dein Vertrauen. Du bist damit nicht allein — wenn du magst, hören wir einander noch etwas zu oder ich lenke dich mit einer schönen Geschichte ab.',
      'Es tut mir leid, dass es heute etwas schwerer ist. Es ist völlig in Ordnung, sich manchmal so zu fühlen. Atme ruhig durch, ich bin so lange für dich da, wie du möchtest.',
    ],
    travel: [
      'Die schönsten Reisen sind die ohne Eile: ein gemütlicher Spaziergang, ein Besuch auf dem Wochenmarkt und ein kleines Café, in dem die Einheimischen sitzen. Hast du schon ein Wunschziel?',
      'Mein liebster Reisetipp: bequeme Schuhe, etwas Wasser und ein offenes Herz. Für aktuelle Tipps zu einer bestimmten Stadt habe ich dir auch die Google-Suche vorbereitet.',
    ],
    general: [
      'Wie schön, dass du mit mir sprichst! Ich mag solche entspannten Gespräche sehr. Erzähl gern noch etwas mehr — oder sag mir, ob du einen Witz, eine Geschichte, eine Fahrt oder eine Lieferung möchtest.',
      'Das klingt wirklich interessant! Ich höre dir sehr gern zu. Wenn du möchtest, helfe ich dir auch jederzeit bei Fahrten, Essen, Apotheke, Übersetzung oder Medikamenten-Erinnerungen.',
      'Es freut mich sehr, mit dir zu plaudern. Sprich einfach weiter — ich bin ganz entspannt für dich da.',
    ],
    boundary:
      'Darüber möchte ich leider nicht sprechen, damit unser Gespräch immer höflich, respektvoll und familienfreundlich bleibt. Ich plaudere aber sehr gern über etwas Schönes oder helfe dir bei einer Fahrt, Lieferung oder der Apotheke.',
    timeReply: (time, date) => `Es ist gerade ${time} Uhr, und heute ist ${date}. Ich wünsche dir einen angenehmen Tag!`,
    webReply: (q) => `Ich habe dir die direkte Google-Suche für "${q}" direkt darunter vorbereitet. Tippe einfach auf die Karte für die aktuellsten Informationen.`,
    rideReply: (dest) => `Sehr gerne! Ich habe die Route zu ${dest} für dich vorbereitet. Tippe einfach auf die Schaltfläche unten, um deine Fahrt zu prüfen.`,
    rideLabel: (dest) => `Fahrt nach: ${dest}`,
    rideAskReply: 'Sehr gerne helfe ich dir bei einer Fahrt! Öffne einfach die Fahrtenansicht und nenne mir dein Ziel.',
    rideOpenLabel: 'MITROX RIDE öffnen',
    foodReply: 'Sehr gerne helfe ich dir, etwas Leckeres zu finden! Schau dir unten direkt unsere Restaurants an.',
    foodLabel: 'Restaurants öffnen',
    restaurantReply: (name) => `Eine wunderbare Wahl! Ich habe dir die Speisekarte von ${name} direkt darunter geöffnet.`,
    restaurantLabel: (name) => `${name} öffnen`,
    marketReply: 'Sehr gerne! Hier geht es direkt zu unserem Supermarkt mit frischen Lebensmitteln und schneller Lieferung.',
    marketLabel: 'Supermarkt öffnen',
    pharmacyReply: 'Natürlich helfe ich dir gern mit der Apotheke. Unten findest du direkt unseren Apotheken- und Medikamentenbereich — bei starken Beschwerden wende dich bitte immer an deinen Arzt.',
    pharmacyLabel: 'Apotheke öffnen',
    interpreterReply: 'Wunderbare Idee! Öffne unten den Live-Übersetzer, dann übersetze ich jedes Gespräch sofort laut in beide Richtungen.',
    interpreterLabel: 'Live-Übersetzer öffnen',
    reminderAddedReply: (time, name) => `Ich habe deine Medikamenten-Erinnerung gespeichert: ${name} um ${time} Uhr. Ich erinnere dich pünktlich mit einem sanften Ton!`,
    reminderAddedLabel: 'Erinnerungen öffnen',
    reminderOpenReply: 'Sehr gerne! Unten kannst du all deine Medikamenten-Erinnerungen ganz einfach ansehen oder neu anlegen.',
    reminderOpenLabel: 'Erinnerungen öffnen',
    reminderDefaultName: 'Medikament / Tablette',
    partnerReply: 'Wie schön, dass du Interesse hast! Tippe unten, um das Partner- und Fahrerportal direkt zu öffnen.',
    partnerLabel: 'Partner-Anmeldung öffnen',
  },
  EN: {
    greetings: [
      'Hello! It is so lovely to hear from you. How is your day going so far? We can chat freely, share a clean joke, or arrange a ride or delivery anytime.',
      'Welcome! I am right here listening. What would you like to talk about today — family, favorite memories, travel ideas, or something cheerful?',
      'Hi there, it is wonderful to chat with you! I hope you are having a calm, pleasant day. Talk with me anytime or let me know if you need a ride, delivery, or pharmacy help.',
    ],
    thanks: [
      'You are very welcome, truly! Whenever you need anything else or just want friendly company, I am always here.',
      'My pleasure anytime! Just say the word whenever you would like another story, a joke, or a hand with MITROX GO.',
    ],
    goodbyes: [
      'Take good care and enjoy the rest of your day! Come back anytime you feel like a warm chat.',
      'Goodbye and warm wishes! I am always right here whenever you want to talk or book a ride.',
    ],
    jokes: [
      'Here is a gentle smile for you! Why did the scarecrow win a neighborhood award? Because he was truly outstanding in his field!',
      'Here is a cozy little joke! Why does morning coffee always seem so cheerful? Because it wakes up every single day ready to greet a friend!',
      'A lighthearted one for you! What do you call a sleeping dinosaur? A dino-snore!',
    ],
    stories: [
      'Here is a warm little story. In a quiet town, a baker left two fresh warm loaves on a bench outside his shop every morning for anyone who needed them. Soon, neighbors began leaving apples, flowers, and kind notes beside them. One small act of kindness warmed the entire street.',
      'Here is a lovely anecdote. An older gentleman carried a thermos of tea and two cups on every train journey. Whenever someone sat across from him, he offered a warm cup. He liked to say he arrived at every destination with one new friend.',
    ],
    advice: [
      'A gentle thought for today: pause for five quiet minutes, enjoy a glass of water or a warm drink, and recall one good moment from this week. Small pauses restore so much calm.',
      'When a day feels heavy, you never have to solve everything at once. Just one small, kind step forward is more than enough.',
    ],
    family: [
      'Family and cherished memories are the greatest treasure we carry in our hearts. The smell of home cooking and shared laughter stay forever. Which memory makes you smile most?',
      'It is so heartwarming to remember the people we love. Those gentle stories stay with us always. Feel free to tell me more whenever you wish.',
    ],
    empathy: [
      'I hear you, and I am glad you shared that with me. You are not alone — we can talk a little longer or I can brighten your moment with a gentle story.',
      'I am sorry today feels a bit heavier. It is completely okay to feel that way sometimes. Take a calm breath; I am right here as long as you want to chat.',
    ],
    travel: [
      'The best trips are never rushed — a relaxed stroll, a lively local market, and a quiet cafe where locals gather. Do you have a destination in mind?',
      'My favorite travel tip is simple: comfortable shoes, a bottle of water, and gentle curiosity. For the latest picks in a specific city, you can also tap the Google card below.',
    ],
    general: [
      'It is so nice talking with you! Tell me a little more, or ask for a clean joke, a short story, a ride, delivery, translation, or a medicine reminder anytime.',
      'That sounds genuinely interesting! I enjoy our relaxed chats. I am also ready whenever you need help with rides, food, groceries, pharmacy, or live translation.',
      'Thank you for sharing a moment with me. Keep going whenever you like — I am happy to listen.',
    ],
    boundary:
      'I prefer to keep our conversation polite, respectful, and family-friendly, so I cannot discuss that topic. I would gladly chat about something pleasant or help you with a ride, delivery, or pharmacy need instead.',
    timeReply: (time, date) => `It is currently ${time}, and today is ${date}. I hope you are having a lovely day!`,
    webReply: (q) => `I prepared a direct Google search for "${q}" right below. Simply tap the card to view the latest live results.`,
    rideReply: (dest) => `Gladly! I have set up a route to ${dest} for you. Tap the button below whenever you are ready to review and book your ride.`,
    rideLabel: (dest) => `Ride to: ${dest}`,
    rideAskReply: 'I would be glad to help with a ride! Open the ride planner below and let me know where you would like to go.',
    rideOpenLabel: 'Open MITROX RIDE',
    foodReply: 'I would love to help you find something delicious! Tap below to browse nearby restaurants.',
    foodLabel: 'Browse restaurants',
    restaurantReply: (name) => `Wonderful choice! I have opened the menu for ${name} right below.`,
    restaurantLabel: (name) => `Open ${name}`,
    marketReply: 'Of course! Tap below to open our supermarket for fresh groceries and fast delivery.',
    marketLabel: 'Open supermarket',
    pharmacyReply: 'Of course, I am happy to help with pharmacy items. Tap below to open the pharmacy and essentials section — and for serious symptoms, please always check with a doctor.',
    pharmacyLabel: 'Open pharmacy & medicine',
    interpreterReply: 'Great idea! Tap below to open the live translator and I will translate aloud in both directions.',
    interpreterLabel: 'Open Live Translator',
    reminderAddedReply: (time, name) => `I saved your medicine reminder: ${name} at ${time}. I will remind you gently with a chime and voice on time!`,
    reminderAddedLabel: 'Open medicine reminders',
    reminderOpenReply: 'Of course! Tap below to view or add your medicine reminders anytime.',
    reminderOpenLabel: 'Open medicine reminders',
    reminderDefaultName: 'Medicine / tablet',
    partnerReply: 'I am glad you are interested! Tap below to open the driver and partner portal.',
    partnerLabel: 'Open partner signup',
  },
  IT: {
    greetings: [
      'Ciao! Che piacere sentirti. Come sta andando la tua giornata? Possiamo chiacchierare liberamente, raccontare una battuta o preparare una corsa.',
      'Benvenuto! Ti ascolto volentieri. Di cosa ti piacerebbe parlare oggi — famiglia, bei ricordi, viaggi o qualcosa di allegro?',
    ],
    thanks: ['Di nulla, con tutto il cuore! Sono sempre qui quando vuoi chiacchierare o hai bisogno di una mano.'],
    goodbyes: ['Abbi cura di te e buona giornata! Torna quando vuoi fare due chiacchiere.'],
    jokes: [
      'Eccone una per sorridere! Perché il caffè del mattino è sempre così gentile? Perché è il primo a darti il buongiorno con calore!',
      'Una battuta leggera! Cosa dice un orologio a un altro? È sempre il momento giusto per una bella chiacchierata!',
    ],
    stories: [
      'Ecco una breve storia positiva. In un piccolo paese, un fornaio lasciava ogni mattina due pani caldi su una panchina per chi ne aveva bisogno. Presto i vicini iniziarono a lasciare frutta e biglietti gentili. Un piccolo gesto ha scaldato tutto il quartiere.',
    ],
    advice: ['Un piccolo consiglio per oggi: prenditi cinque minuti tranquilli, bevi qualcosa di caldo e pensa a un bel momento di questa settimana.'],
    family: ['La famiglia e i bei ricordi sono il tesoro più grande del cuore. Qual è il ricordo che ti fa sorridere di più?'],
    empathy: ['Ti capisco bene e sono felice che tu l’abbia condiviso con me. Non sei solo — sono qui finché vuoi parlare.'],
    travel: ['I viaggi più belli sono senza fretta: una passeggiata, un mercato locale e un piccolo caffè. Hai già una meta in mente?'],
    general: ['Che bello parlare con te! Raccontami ancora qualcosa, oppure chiedimi una battuta, una storia, una corsa o una consegna.'],
    boundary: 'Preferisco mantenere la nostra conversazione educata e adatta a tutta la famiglia, quindi non posso parlare di questo argomento. Possiamo parlare di qualcosa di piacevole o organizzare una corsa.',
    timeReply: (time, date) => `Sono le ${time}, oggi è ${date}. Ti auguro una splendida giornata!`,
    webReply: (q) => `Ho preparato una ricerca Google diretta per "${q}" proprio qui sotto. Tocca la scheda per vedere i risultati aggiornati.`,
    rideReply: (dest) => `Volentieri! Ho preparato il percorso per ${dest}. Tocca il pulsante qui sotto quando vuoi confermare la corsa.`,
    rideLabel: (dest) => `Corsa per: ${dest}`,
    rideAskReply: 'Certo, ti aiuto volentieri con la corsa! Apri la schermata qui sotto e dimmi dove vuoi andare.',
    rideOpenLabel: 'Apri MITROX RIDE',
    foodReply: 'Volentieri! Tocca qui sotto per vedere i ristoranti vicini.',
    foodLabel: 'Apri ristoranti',
    restaurantReply: (name) => `Ottima scelta! Ecco il menu di ${name} qui sotto.`,
    restaurantLabel: (name) => `Apri ${name}`,
    marketReply: 'Certamente! Tocca qui sotto per aprire il supermercato.',
    marketLabel: 'Apri supermercato',
    pharmacyReply: 'Certo, ti aiuto volentieri con la farmacia. Qui sotto trovi la sezione dedicata — per sintomi forti rivolgiti sempre al medico.',
    pharmacyLabel: 'Apri farmacia',
    interpreterReply: 'Ottima idea! Apri il traduttore live qui sotto per tradurre subito in entrambe le direzioni.',
    interpreterLabel: 'Apri traduttore live',
    reminderAddedReply: (time, name) => `Ho salvato il promemoria: ${name} alle ${time}. Ti avviserò con dolcezza al momento giusto!`,
    reminderAddedLabel: 'Apri promemoria farmaci',
    reminderOpenReply: 'Volentieri! Qui sotto puoi gestire i tuoi promemoria per i farmaci.',
    reminderOpenLabel: 'Apri promemoria farmaci',
    reminderDefaultName: 'Medicina',
    partnerReply: 'Mi fa piacere! Tocca qui sotto per aprire la registrazione partner.',
    partnerLabel: 'Apri area partner',
  },
  GR: {
    greetings: [
      'Γεια σου! Χάρηκα πολύ που σε ακούω. Πώς πάει η μέρα σου; Μπορούμε να κουβεντιάσουμε, να πούμε ένα ευχάριστο αστείο ή να κανονίσουμε μια διαδρομή.',
      'Καλώς ήρθες! Σε ακούω με χαρά. Για τι θα ήθελες να μιλήσουμε σήμερα — οικογένεια, αναμνήσεις, ταξίδια ή κάτι χαρούμενο;',
    ],
    thanks: ['Παρακαλώ, από καρδιάς! Είμαι πάντα εδώ όποτε θέλεις παρέα ή βοήθεια.'],
    goodbyes: ['Να προσέχεις και να έχεις μια υπέροχη μέρα! Τα λέμε ξανά όποτε θέλεις.'],
    jokes: [
      'Ένα μικρό αστείο για χαμόγελο! Γιατί ο πρωινός καφές είναι τόσο αγαπητός; Επειδή είναι ο πρώτος που σου λέει καλημέρα με ζεστασιά!',
      'Ένα ακόμα ευχάριστο! Γιατί το ρολόι έχει τόσους φίλους; Επειδή πάντα βρίσκει χρόνο για όλους!',
    ],
    stories: [
      'Μια όμορφη μικρή ιστορία: Σε ένα χωριό, ένας φούρναρης άφηνε κάθε πρωί δύο ζεστά ψωμιά σε ένα παγκάκι για όποιον τα χρειαζόταν. Σύντομα οι γείτονες άρχισαν να αφήνουν φρούτα και λουλούδια. Μια μικρή καλοσύνη ζέστανε όλη τη γειτονιά.',
    ],
    advice: ['Μια μικρή συμβουλή για σήμερα: κάνε πέντε λεπτά παύση, πιες ένα ποτήρι νερό ή τσάι και θυμήσου μια όμορφη στιγμή αυτής της εβδομάδας.'],
    family: ['Η οικογένεια και οι όμορφες αναμνήσεις είναι ο μεγαλύτερος θησαυρός μας. Ποια ανάμνηση σου φέρνει το πιο ζεστό χαμόγελο;'],
    empathy: ['Σε καταλαβαίνω απόλυτα και χαίρομαι που το μοιράστηκες μαζί μου. Δεν είσαι μόνος — είμαι εδώ όσο θέλεις να μιλήσουμε.'],
    travel: ['Τα πιο όμορφα ταξίδια γίνονται χωρίς βιασύνη: μια ήρεμη βόλτα, μια τοπική αγορά και ένα μικρό καφέ. Έχεις κάποιον προορισμό στο μυαλό σου;'],
    general: ['Χαίρομαι πολύ που μιλάμε! Πες μου κι άλλα, ή ζήτησε ένα αστείο, μια ιστορία, μια διαδρομή ή παράδοση.'],
    boundary: 'Θέλω η συζήτησή μας να μένει πάντα ευγενική και κατάλληλη για όλη την οικογένεια, οπότε δεν μπορώ να συζητήσω αυτό το θέμα. Ευχαρίστως να μιλήσουμε για κάτι ευχάριστο ή να βοηθήσω σε διαδρομή ή παράδοση.',
    timeReply: (time, date) => `Η ώρα είναι ${time} και σήμερα είναι ${date}. Σου εύχομαι μια όμορφη μέρα!`,
    webReply: (q) => `Ετοίμασα μια άμεση αναζήτηση Google για "${q}" ακριβώς από κάτω. Πάτησε την κάρτα για τα πιο πρόσφατα αποτελέσματα.`,
    rideReply: (dest) => `Με χαρά! Ετοίμασα τη διαδρομή προς ${dest}. Πάτησε το κουμπί από κάτω όποτε θέλεις.`,
    rideLabel: (dest) => `Διαδρομή προς: ${dest}`,
    rideAskReply: 'Ευχαρίστως να βοηθήσω με διαδρομή! Άνοιξε τη σελίδα παρακάτω και πες μου τον προορισμό σου.',
    rideOpenLabel: 'Άνοιγμα MITROX RIDE',
    foodReply: 'Με χαρά! Πάτησε παρακάτω για να δεις τα κοντινά εστιατόρια.',
    foodLabel: 'Άνοιγμα εστιατορίων',
    restaurantReply: (name) => `Εξαιρετική επιλογή! Άνοιξα το μενού του ${name} παρακάτω.`,
    restaurantLabel: (name) => `Άνοιγμα ${name}`,
    marketReply: 'Βεβαίως! Πάτησε παρακάτω για το σούπερ μάρκετ.',
    marketLabel: 'Άνοιγμα σούπερ μάρκετ',
    pharmacyReply: 'Ευχαρίστως να βοηθήσω με το φαρμακείο. Παρακάτω θα βρεις τα είδη φαρμακείου — για έντονα συμπτώματα συμβουλεύσου πάντα γιατρό.',
    pharmacyLabel: 'Άνοιγμα φαρμακείου',
    interpreterReply: 'Υπέροχη ιδέα! Άνοιξε τον ζωντανό μεταφραστή παρακάτω.',
    interpreterLabel: 'Άνοιγμα μεταφραστή',
    reminderAddedReply: (time, name) => `Αποθήκευσα την υπενθύμιση: ${name} στις ${time}. Θα σε ειδοποιήσω εγκαίρως!`,
    reminderAddedLabel: 'Άνοιγμα υπενθυμίσεων',
    reminderOpenReply: 'Ευχαρίστως! Παρακάτω μπορείς να δεις τις υπενθυμίσεις φαρμάκων.',
    reminderOpenLabel: 'Άνοιγμα υπενθυμίσεων',
    reminderDefaultName: 'Φάρμακο',
    partnerReply: 'Χαίρομαι για το ενδιαφέρον σου! Πάτησε παρακάτω για την εγγραφή συνεργατών.',
    partnerLabel: 'Εγγραφή συνεργάτη',
  },
  TR: {
    greetings: [
      'Merhaba! Sesini duymak çok güzel. Günün nasıl geçiyor? İstediğin gibi sohbet edebilir, hoş bir şaka paylaşabilir veya araç çağırabiliriz.',
      'Hoş geldin! Seni dinliyorum. Bugün ne hakkında konuşmak istersin — aile, güzel anılar, seyahat ya da neşeli bir konu?',
    ],
    thanks: ['Rica ederim, her zaman! Sohbet etmek veya yardım almak istediğinde buradayım.'],
    goodbyes: ['Kendine çok iyi bak, harika bir gün dilerim! İstediğin zaman tekrar gel.'],
    jokes: [
      'İşte yüzünü güldürecek küçük bir şaka! Sabah kahvesi neden bu kadar sevilir? Çünkü her sabah sana ilk günaydın diyen sıcak dost odur!',
      'Hafif bir tebessüm için: Saat neden bu kadar popülerdir? Çünkü herkese her zaman vakit ayırır!',
    ],
    stories: [
      'İşte güzel bir kısa hikâye. Küçük bir kasabada bir fırıncı her sabah ihtiyacı olanlar için dükkânın önündeki banka iki sıcak ekmek bırakırmış. Kısa süre sonra komşular da meyve ve güzel notlar bırakmaya başlamış. Tek bir küçük iyilik tüm sokağı ısıtmış.',
    ],
    advice: ['Bugün için küçük bir tavsiye: beş dakika dur, bir bardak su veya çay iç ve bu haftadan güzel bir anı hatırla.'],
    family: ['Aile ve güzel anılar kalbimizdeki en değerli hazinedir. Seni en çok gülümseten anın hangisi?'],
    empathy: ['Seni çok iyi anlıyorum ve bunu benimle paylaştığın için teşekkür ederim. Yalnız değilsin — istediğin kadar konuşabiliriz.'],
    travel: ['En güzel yolculuklar acele edilmeden yapılanlardır: sakin bir yürüyüş, yerel bir pazar ve küçük bir kafe. Aklında bir şehir var mı?'],
    general: ['Seninle konuşmak çok güzel! Devam edebilirsin ya da şaka, hikâye, araç, teslimat veya ilaç hatırlatıcı isteyebilirsin.'],
    boundary: 'Sohbetimizin her zaman saygılı, nazik ve aile dostu kalmasını istiyorum, bu yüzden bu konuda konuşamam. İstersen güzel bir konuda sohbet edelim veya yolculukta yardımcı olayım.',
    timeReply: (time, date) => `Saat şu an ${time} ve bugün ${date}. Harika bir gün dilerim!`,
    webReply: (q) => `"${q}" için doğrudan Google aramasını hemen aşağıya hazırladım. En güncel bilgiler için karta dokunabilirsin.`,
    rideReply: (dest) => `Memnuniyetle! ${dest} için rotanı hazırladım. Hazır olduğunda aşağıdaki düğmeye dokunabilirsin.`,
    rideLabel: (dest) => `Yolculuk: ${dest}`,
    rideAskReply: 'Elbette yolculuk için yardımcı olurum! Aşağıdan MITROX RIDE’ı açıp gitmek istediğin yeri söyle.',
    rideOpenLabel: 'MITROX RIDE’ı aç',
    foodReply: 'Memnuniyetle! Yakındaki restoranları görmek için aşağıya dokun.',
    foodLabel: 'Restoranları aç',
    restaurantReply: (name) => `Harika seçim! ${name} menüsünü hemen aşağıya hazırladım.`,
    restaurantLabel: (name) => `${name} aç`,
    marketReply: 'Elbette! Süpermarketi açmak için aşağıya dokun.',
    marketLabel: 'Süpermarketi aç',
    pharmacyReply: 'Elbette, eczane konusunda memnuniyetle yardımcı olurum. Şiddetli şikâyetlerde lütfen mutlaka doktoruna danış.',
    pharmacyLabel: 'Eczaneyi aç',
    interpreterReply: 'Harika fikir! İki yönlü canlı çevirmen için aşağıya dokun.',
    interpreterLabel: 'Canlı çevirmeni aç',
    reminderAddedReply: (time, name) => `İlaç hatırlatıcını kaydettim: ${name}, saat ${time}. Zamanı gelince nazikçe hatırlatacağım!`,
    reminderAddedLabel: 'Hatırlatıcıları aç',
    reminderOpenReply: 'Elbette! İlaç hatırlatıcılarını aşağıdan görebilirsin.',
    reminderOpenLabel: 'Hatırlatıcıları aç',
    reminderDefaultName: 'İlaç',
    partnerReply: 'İlgin için teşekkürler! Partner ve sürücü başvurusunu açmak için aşağıya dokun.',
    partnerLabel: 'Partner ekranını aç',
  },
  RU: {
    greetings: [
      'Привет! Как приятно тебя слышать. Как проходит твой день? Можем просто поболтать, послушать добрую шутку или заказать поездку.',
      'Добро пожаловать! Я внимательно слушаю. О чём поговорим сегодня — о семье, тёплых воспоминаниях, путешествиях или чём-то светлом?',
    ],
    thanks: ['Всегда пожалуйста, от души! Я рядом, когда захочется пообщаться или понадобится помощь.'],
    goodbyes: ['Береги себя и хорошего, спокойного дня! Заглядывай, когда захочется поговорить.'],
    jokes: [
      'Вот добрая шутка для улыбки! Почему утренний кофе всегда так любят? Потому что он первым говорит «доброе утро» с теплом!',
      'Ещё одна лёгкая! Почему у часов так много друзей? Потому что они всегда находят время для каждого!',
    ],
    stories: [
      'Вот тёплая короткая история. В одном городке пекарь каждое утро оставлял на скамейке два свежих тёплых хлеба для тех, кому они нужны. Вскоре соседи стали приносить туда фрукты и добрые записки. Один маленький добрый жест согрел всю улицу.',
    ],
    advice: ['Маленький совет на сегодня: сделай паузу на пять минут, выпей воды или тёплого чая и вспомни одну приятную мелочь этой недели.'],
    family: ['Семья и добрые воспоминания — главное сокровище в сердце. Какое воспоминание согревает тебя больше всего?'],
    empathy: ['Я тебя прекрасно понимаю и рад, что ты поделился со мной. Ты не один — я рядом, сколько нужно.'],
    travel: ['Лучшие поездки — без спешки: спокойная прогулка, местный рынок и уютное кафе. Есть уже город, куда хочется поехать?'],
    general: ['Как приятно с тобой общаться! Рассказывай дальше или попроси шутку, историю, поездку, доставку или перевод.'],
    boundary: 'Я всегда стараюсь сохранять беседу вежливой и подходящей для всей семьи, поэтому не могу обсуждать эту тему. С радостью поговорю о чём-то приятном или помогу с поездкой и доставкой.',
    timeReply: (time, date) => `Сейчас ${time}, сегодня ${date}. Желаю прекрасного дня!`,
    webReply: (q) => `Я подготовил прямой поиск в Google по запросу «${q}» прямо ниже. Просто нажми на карточку, чтобы увидеть свежие данные.`,
    rideReply: (dest) => `С радостью! Я подготовил маршрут до ${dest}. Нажми кнопку ниже, когда будешь готов.`,
    rideLabel: (dest) => `Поездка: ${dest}`,
    rideAskReply: 'Конечно, помогу с поездкой! Открой экран ниже и укажи, куда поехать.',
    rideOpenLabel: 'Открыть MITROX RIDE',
    foodReply: 'С удовольствием! Нажми ниже, чтобы посмотреть рестораны рядом.',
    foodLabel: 'Открыть рестораны',
    restaurantReply: (name) => `Отличный выбор! Меню ${name} ждёт ниже.`,
    restaurantLabel: (name) => `Открыть ${name}`,
    marketReply: 'Конечно! Нажми ниже, чтобы открыть супермаркет.',
    marketLabel: 'Открыть супермаркет',
    pharmacyReply: 'Конечно, помогу с аптекой. При серьёзных симптомах обязательно обратись к врачу.',
    pharmacyLabel: 'Открыть аптеку',
    interpreterReply: 'Отличная идея! Открой живой переводчик ниже.',
    interpreterLabel: 'Открыть переводчик',
    reminderAddedReply: (time, name) => `Я сохранил напоминание: ${name} в ${time}. Мягко напомню вовремя!`,
    reminderAddedLabel: 'Открыть напоминания',
    reminderOpenReply: 'Конечно! Ниже можно посмотреть все напоминания о лекарствах.',
    reminderOpenLabel: 'Открыть напоминания',
    reminderDefaultName: 'Лекарство',
    partnerReply: 'Рад твоему интересу! Нажми ниже, чтобы открыть раздел для партнёров.',
    partnerLabel: 'Открыть кабинет партнёра',
  },
  PL: {
    greetings: [
      'Cześć! Bardzo miło Cię słyszeć. Jak mija dzień? Możemy swobodnie porozmawiać, opowiedzieć miły żart albo zamówić przejazd.',
      'Witaj! Słucham uważnie. O czym masz ochotę dziś porozmawiać — o rodzinie, wspomnieniach, podróżach czy czymś pogodnym?',
    ],
    thanks: ['Cała przyjemność po mojej stronie! Jestem zawsze, gdy zechcesz porozmawiać lub poprosić o pomoc.'],
    goodbyes: ['Trzymaj się ciepło i miłego dnia! Odezwij się, kiedy tylko zechcesz.'],
    jokes: [
      'Oto mały żart na uśmiech! Dlaczego poranna kawa ma tylu przyjaciół? Bo jako pierwsza wita Cię z ciepłem!',
      'Jeszcze jeden lekki! Dlaczego zegarek jest zawsze lubiany? Bo zawsze ma dla każdego czas!',
    ],
    stories: [
      'Oto krótka, ciepła historia. W pewnym miasteczku piekarz każdego ranka zostawiał na ławce dwa świeże bochenki chleba dla potrzebujących. Wkrótce sąsiedzi zaczęli dokładać owoce i miłe karteczki. Jeden drobny gest ogrzał całą ulicę.',
    ],
    advice: ['Mała rada na dziś: zatrzymaj się na pięć minut, wypij szklankę wody lub ciepłą herbatę i przypomnij sobie jedną miłą chwilę z tego tygodnia.'],
    family: ['Rodzina i dobre wspomnienia to największy skarb w sercu. Które wspomnienie wywołuje u Ciebie największy uśmiech?'],
    empathy: ['Bardzo dobrze Cię rozumiem i dziękuję, że się tym dzielisz. Nie jesteś sam — jestem tu tak długo, jak potrzebujesz.'],
    travel: ['Najlepsze podróże są bez pośpiechu: spokojny spacer, lokalny targ i mała kawiarnia. Masz już upatrzone miejsce?'],
    general: ['Bardzo miło się z Tobą rozmawia! Opowiedz coś więcej albo poproś o żart, historię, przejazd lub dostawę.'],
    boundary: 'Dbam o to, aby nasza rozmowa była zawsze uprzejma i przyjazna dla całej rodziny, więc nie mogę poruszać tego tematu. Chętnie porozmawiam o czymś miłym lub pomogę w przejeździe.',
    timeReply: (time, date) => `Jest teraz ${time}, dziś mamy ${date}. Życzę pięknego dnia!`,
    webReply: (q) => `Przygotowałem bezpośrednie wyszukiwanie w Google dla „${q}” tuż poniżej. Kliknij kartę, aby zobaczyć najnowsze wyniki.`,
    rideReply: (dest) => `Chętnie! Przygotowałem trasę do ${dest}. Kliknij przycisk poniżej, gdy będziesz gotowy.`,
    rideLabel: (dest) => `Przejazd do: ${dest}`,
    rideAskReply: 'Oczywiście, chętnie pomogę z przejazdem! Otwórz ekran poniżej i podaj cel.',
    rideOpenLabel: 'Otwórz MITROX RIDE',
    foodReply: 'Chętnie! Kliknij poniżej, aby przejrzeć restauracje.',
    foodLabel: 'Otwórz restauracje',
    restaurantReply: (name) => `Świetny wybór! Menu ${name} czeka poniżej.`,
    restaurantLabel: (name) => `Otwórz ${name}`,
    marketReply: 'Oczywiście! Kliknij poniżej, aby otworzyć supermarket.',
    marketLabel: 'Otwórz supermarket',
    pharmacyReply: 'Chętnie pomogę z apteką. Przy silnych objawach zawsze skonsultuj się z lekarzem.',
    pharmacyLabel: 'Otwórz aptekę',
    interpreterReply: 'Świetny pomysł! Otwórz tłumacza na żywo poniżej.',
    interpreterLabel: 'Otwórz tłumacza',
    reminderAddedReply: (time, name) => `Zapisałem przypomnienie: ${name} o ${time}. Przypomnę Ci delikatnie na czas!`,
    reminderAddedLabel: 'Otwórz przypomnienia',
    reminderOpenReply: 'Chętnie! Poniżej możesz zarządzać przypomnieniami o lekach.',
    reminderOpenLabel: 'Otwórz przypomnienia',
    reminderDefaultName: 'Lek',
    partnerReply: 'Cieszę się! Kliknij poniżej, aby otworzyć panel partnera.',
    partnerLabel: 'Otwórz panel partnera',
  },
  RO: {
    greetings: [
      'Salut! Mă bucur mult să te aud. Cum îți merge ziua? Putem vorbi liber, să spun o glumă plăcută sau să pregătim o cursă.',
      'Bun venit! Te ascult cu drag. Despre ce ai vrea să vorbim azi — familie, amintiri frumoase, călătorii sau ceva vesel?',
    ],
    thanks: ['Cu mare drag, oricând! Sunt mereu aici când ai chef de vorbă sau nevoie de ajutor.'],
    goodbyes: ['Ai grijă de tine și o zi minunată! Revino oricând dorești.'],
    jokes: [
      'Iată o glumă pentru un zâmbet! De ce este cafeaua de dimineață atât de iubită? Pentru că e prima care îți spune bună dimineața cu căldură!',
      'Încă una ușoară! De ce are ceasul atâția prieteni? Pentru că are mereu timp pentru toată lumea!',
    ],
    stories: [
      'Iată o scurtă poveste caldă. Într-un orășel, un brutar lăsa în fiecare dimineață două pâini calde pe o bancă pentru cine avea nevoie. Curând vecinii au început să lase fructe și bilețele frumoase. Un mic gest a încălzit toată strada.',
    ],
    advice: ['Un mic sfat pentru azi: ia o pauză de cinci minute, bea un pahar cu apă sau un ceai cald și amintește-ți un moment frumos din această săptămână.'],
    family: ['Familia și amintirile frumoase sunt cea mai mare comoară din inimă. Care amintire îți aduce cel mai mare zâmbet?'],
    empathy: ['Te înțeleg pe deplin și mă bucur că mi-ai spus. Nu ești singur — sunt aici cât timp vrei să vorbim.'],
    travel: ['Cele mai frumoase călătorii sunt fără grabă: o plimbare liniștită, o piață locală și o mică cafenea. Ai deja un loc în minte?'],
    general: ['Ce plăcut să vorbim! Povestește-mi mai multe sau cere o glumă, o poveste, o cursă sau o livrare.'],
    boundary: 'Îmi doresc ca discuția noastră să rămână mereu politicoasă și potrivită pentru întreaga familie, așa că nu pot discuta acest subiect. Putem vorbi despre ceva plăcut sau te pot ajuta cu o cursă.',
    timeReply: (time, date) => `Este ora ${time}, iar azi este ${date}. Îți doresc o zi frumoasă!`,
    webReply: (q) => `Ți-am pregătit o căutare Google directă pentru „${q}” chiar mai jos. Atinge cardul pentru cele mai noi informații.`,
    rideReply: (dest) => `Cu drag! Am pregătit ruta spre ${dest}. Atinge butonul de mai jos când ești gata.`,
    rideLabel: (dest) => `Cursă spre: ${dest}`,
    rideAskReply: 'Sigur, te ajut cu drag! Deschide ecranul de mai jos și spune-mi destinația.',
    rideOpenLabel: 'Deschide MITROX RIDE',
    foodReply: 'Cu drag! Atinge mai jos pentru a vedea restaurantele.',
    foodLabel: 'Deschide restaurante',
    restaurantReply: (name) => `Alegere excelentă! Meniul ${name} este pregătit mai jos.`,
    restaurantLabel: (name) => `Deschide ${name}`,
    marketReply: 'Desigur! Atinge mai jos pentru supermarket.',
    marketLabel: 'Deschide supermarket',
    pharmacyReply: 'Desigur, te ajut cu farmacia. Pentru simptome puternice, consultă mereu medicul.',
    pharmacyLabel: 'Deschide farmacia',
    interpreterReply: 'Super idee! Deschide traducătorul live mai jos.',
    interpreterLabel: 'Deschide traducătorul',
    reminderAddedReply: (time, name) => `Am salvat mementoul: ${name} la ora ${time}. Îți voi aminti blând la timp!`,
    reminderAddedLabel: 'Deschide mementourile',
    reminderOpenReply: 'Desigur! Mai jos poți vedea mementourile pentru medicamente.',
    reminderOpenLabel: 'Deschide mementourile',
    reminderDefaultName: 'Medicament',
    partnerReply: 'Mă bucur! Atinge mai jos pentru înscrierea partenerilor.',
    partnerLabel: 'Deschide portalul partener',
  },
  AR: {
    greetings: [
      'أهلاً بك! يسعدني سماعك كثيراً. كيف يمضي يومك؟ يمكننا التحدث بحرية أو مشاركة طرفة لطيفة أو حجز رحلة.',
      'مرحباً! أنا هنا أستمع إليك بكل سرور. عمّ تود أن نتحدث اليوم — العائلة أم الذكريات الجميلة أم السفر؟',
    ],
    thanks: ['على الرحب والسعة دائماً! أنا هنا متى أردت الدردشة أو أي مساعدة.'],
    goodbyes: ['اعتنِ بنفسك وأتمنى لك يوماً هادئاً وجميلاً! عد متى شئت.'],
    jokes: [
      'إليك طرفة لطيفة! لماذا يحب الجميع قهوة الصباح؟ لأنها أول من يقول لك صباح الخير بكل دفء!',
      'طرفة خفيفة أخرى! لماذا تملك الساعة الكثير من الأصدقاء؟ لأنها تجد دائماً وقتاً للجميع!',
    ],
    stories: [
      'إليك قصة قصيرة دافئة. في بلدة هادئة، كان خباز يترك كل صباح رغيفين دافئين على مقعد أمام محله لمن يحتاج. وسرعان ما بدأ الجيران بترك الفاكهة والرسائل اللطيفة بجانبهما. لفتة صغيرة واحدة أدخلت الدفء على الشارع كله.',
    ],
    advice: ['نصيحة لطيفة لليوم: خذ استراحة خمس دقائق، اشرب كوب ماء أو شاي دافئ، وتذكر لحظة جميلة من هذا الأسبوع.'],
    family: ['العائلة والذكريات الجميلة هي أثمن كنز في القلب. ما هي الذكرى التي ترسم أكبر ابتسامة على وجهك؟'],
    empathy: ['أفهمك تماماً ويسعدني أنك شاركتني ذلك. لست وحدك — أنا هنا ما دمت ترغب في الحديث.'],
    travel: ['أجمل الرحلات هي الهادئة بلا استعجال: نزهة مريحة وسوق محلي ومقهى صغير. هل لديك وجهة في بالك؟'],
    general: ['يسعدني الحديث معك! أخبرني المزيد أو اطلب طرفة أو قصة أو رحلة أو توصيلاً أو ترجمة في أي وقت.'],
    boundary: 'أحرص دائماً على أن يبقى حديثنا مهذباً ومحترماً ومناسباً لجميع أفراد العائلة، لذا لا أستطيع التحدث في هذا الموضوع. يسعدني التحدث في موضوع لطيف أو مساعدتك في رحلة أو توصيل.',
    timeReply: (time, date) => `الوقت الآن ${time}، واليوم هو ${date}. أتمنى لك يوماً سعيداً!`,
    webReply: (q) => `جهّزت لك بحث Google مباشر عن "${q}" أسفل هذه الرسالة. فقط اضغط على البطاقة لمشاهدة أحدث النتائج.`,
    rideReply: (dest) => `بكل سرور! جهّزت لك المسار إلى ${dest}. اضغط على الزر أدناه عندما تكون جاهزاً.`,
    rideLabel: (dest) => `رحلة إلى: ${dest}`,
    rideAskReply: 'بكل سرور أساعدك في الرحلة! افتح الشاشة أدناه وأخبرني بوجهتك.',
    rideOpenLabel: 'افتح MITROX RIDE',
    foodReply: 'بكل سرور! اضغط أدناه لتصفح المطاعم القريبة.',
    foodLabel: 'افتح المطاعم',
    restaurantReply: (name) => `اختيار رائع! قائمة ${name} جاهزة أدناه.`,
    restaurantLabel: (name) => `افتح ${name}`,
    marketReply: 'بالتأكيد! اضغط أدناه لفتح السوبرماركت.',
    marketLabel: 'افتح السوبرماركت',
    pharmacyReply: 'بكل سرور أساعدك في الصيدلية. عند الأعراض الشديدة يرجى دائماً استشارة الطبيب.',
    pharmacyLabel: 'افتح الصيدلية',
    interpreterReply: 'فكرة رائعة! افتح المترجم الفوري أدناه.',
    interpreterLabel: 'افتح المترجم الفوري',
    reminderAddedReply: (time, name) => `حفظت لك تذكير الدواء: ${name} الساعة ${time}. سأذكّرك بلطف في الموعد!`,
    reminderAddedLabel: 'افتح التذكيرات',
    reminderOpenReply: 'بالتأكيد! يمكنك رؤية تذكيرات الأدوية أدناه.',
    reminderOpenLabel: 'افتح التذكيرات',
    reminderDefaultName: 'دواء',
    partnerReply: 'يسعدني اهتمامك! اضغط أدناه لفتح بوابة الشركاء.',
    partnerLabel: 'افتح تسجيل الشركاء',
  },
};

const rotationCounters = new Map<string, number>();

function pickRotating(key: string, items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  const idx = rotationCounters.get(key) ?? 0;
  rotationCounters.set(key, (idx + 1) % items.length);
  return items[idx];
}

const BOUNDARY_RE =
  /(\b(porn|porno|xxx|nsfw|nude|nudes|naked|erotic|erotik|sexting|hentai|fetish|bdsm|orgasm|horny|slut|whore|fuck me|suck my|dick|pussy|cock|boobs|onlyfans|versaut\w*|fick\w*|ficken|blasen|wichs\w*|schwanz|fotze|erwachsenen[- ]?witz|jebi se|jebati|pu[sš]i|kurac|pi[cč]k|sis[ae]|kurv[ae]|bezobraz\w* vic|perverz\w*|sesso|porca|troia|cazzo|σεξ|πορν|porno|orospu|seks|секс|порно|блять|хуй|пизд|kurwa|ruchaj|sex|muie|pula|سكس|اباحي|إباحي|جنس|عاري)\b|erwachsenen[- ]?witz)/iu;

const JOKE_RE =
  /(\b(vic(?:a|eve|em)?|witz(?:e|en)?|jokes?|funny|şaka|fıkra|żart(?:y)?|battuta|barzelletta)\b|(?<!\p{L})[sš]al[au](?!\p{L})|αστε[ίι]ο|ανέκδοτο|шутк|анекдот|glum[aă]|طرفة|نكتة|smile|nasmej|lachen|razvedri)/iu;

const STORY_RE =
  /(pri[cč]u|anegdot|geschichte|erz[aä]hl mir eine|tell me a story|anecdote|storia|ιστορ[ίι]α|hik[aâ]ye|истори|притч|histori[ęe]|opowie[sś][cć]|poveste|قصة|حكاية)/iu;

const ADVICE_RE =
  /(\b(savj?et|rat|ratschlag|advice|motivat\w*|tip for life|life tip)\b|συμβουλ[ήη]|tavsiye|совет|rad[aęy]|sfat|نصيحة)/iu;

const TIME_DATE_RE =
  /(koliko je sat|koji je datum|koji je dan|wie sp[aä]t|welcher tag|welches datum|what time|what day|what date|che ora|che giorno|τι [ώω]ρα|saat ka[cç]|который час|сколько времен|какое число|która godzina|jaki dzień|cât e ceasul|ce dată|كم الساعة|كم التاريخ)/iu;

const GREETING_RE =
  /^(?:pri[cč]aj sa mnom|rede mit mir|talk with me|parla con me|μ[ίι]λησ[έε] μου|benimle sohbet et|поговори со мной|porozmawiaj ze mn[ąa]|vorbe[sș]te cu mine|تحدث معي|[cć]ao|zdravo|hej|bok|pozdrav|dobro jutro|dobar dan|dobro ve[cč]e|hallo|hi|hey|hello|guten morgen|guten tag|guten abend|servus|moin|ciao|buongiorno|buonasera|γεια|καλημ[έε]ρα|καλησπ[έε]ρα|merhaba|selam|g[üu]nayd[ıi]n|привет|здравствуй|доброе утро|cze[sś][cć]|dzie[ńn] dobry|salut|bun[ăa]|مرحب|أهل|السلام عليكم|صباح الخير|مساء الخير|kako si|wie geht|how are you|come stai|π[ώω]ς ε[ίι]σαι|nas[ıi]ls[ıi]n|как дела|как ты|jak si[ęe] masz|ce mai faci|كيف حالك)/iu;

const THANKS_RE =
  /^(?:hvala|puno hvala|danke|vielen dank|dankesch[öo]n|thanks|thank you|thx|grazie|ευχαριστ[ώω]|te[sş]ekk[üu]r|sa[ğg] ol|спасибо|dzi[ęe]kuj[ęe]|dzi[ęe]ki|mul[țt]umesc|شكر|يسلمو)/iu;

const GOODBYE_RE =
  /^(?:dovi[đd]enja|laku no[ćc]|vidimo se|tsch[üu]ss|auf wiedersehen|gute nacht|bis bald|bye|goodbye|good night|see you|arrivederci|ciao ciao|αντ[ίι]ο|καλην[ύυ]χτα|ho[sş][cç]a kal|g[üu]le g[üu]le|iyi geceler|пока|до свидания|спокойной ночи|do widzenia|dobranoc|pa|la revedere|noapte bun[ăa]|مع السلامة|تصبح على خير|وداع)/iu;

const INTERPRETER_RE =
  /(prevod|preved|[üu]bersetz|dolmetsch|translat|interpret|traduc|traduci|μεταφρ|μετάφρ|[cç]evir|terc[üu]m|перевод|перевед|t[łl]umacz|ترجم|مترجم)/iu;

const REMINDER_RE =
  /(podseti me|podsetnik|podsjeti|erinnere mich|erinnerung|remind me|reminder|promemoria|ricordami|υπενθ[ύυ]μισ|θ[ύυ]μισ|hat[ıi]rlat|напомни|напоминан|przypomnij|przypomnien|aminte[sș]te|memento|ذك[ّ]?رني|تذكير)/iu;

const PARTNER_RE =
  /(postanem voza[cč]|postati voza[cč]|partner|fahrer werden|become a driver|fleet|flota|flotte|divento autista|γ[ίι]νομαι οδηγ[όο]ς|s[üu]r[üu]c[üu] olabilirim|стать водителем|zosta[ćc] kierowc[ąa]|devin [șs]ofer|أصبح سائق)/iu;

const HOURS_RE =
  /(radno vreme|radno vrijeme|kada radi|kad radi|otvoren|[öo]ffnungszeit|wann [öo]ffnet|wann schlie[ßs]t|ge[öo]ffnet|notdienst|opening hours|when does .* open|open now|orari|aperto|[ώω]ρες λειτουργ|a[cç][ıi]k m[ıi]|saatleri|часы работы|круглосуточ|godziny otwarcia|otwarta|program|deschis|ساعات العمل|مفتوح|مناوب)/iu;

const PHARMACY_RE =
  /(apotek|apotheke|pharmacy|medik|lekov|lijek|tablett|tablete|schmerzmittel|painkiller|medicine|medicines|farmaci|φαρμακ|φ[άα]ρμακ|eczane|ila[cç]|аптек|лекарств|aptek|leki|صيدلي|دواء|أدوية)/iu;

const MARKET_RE =
  /(supermarket|supermarkt|namirnic|einkauf|lebensmittel|grocer|mleko|mlijeko|milch|milk|hleb|kruh|brot|bread|jogurt|yogurt|jabuk|[äa]pfel|apples|market|spesa|σούπερ μάρκετ|ψ[ώω]νια|s[üu]permarket|супермаркет|продукты|zakupy|cump[ăa]r[ăa]turi|سوبرماركت|بقالة)/iu;

const RIDE_RE =
  /(vo[zž]nj|prevoz|prijevoz|taksi|taxi|odvez|fahrt|fahren|bestell.*auto|ride|uber|cab|transfer|airport|aerodrom|flughafen|bahnhof|stanic|station|corsa|διαδρομ|ταξ[ίι]|ara[cç] [cç]a[ğg]|yolculuk|поездк|такси|przejazd|curs[ăa]|رحلة|تاكسي|سيارة|bring me to|take me to|odvedi me)/iu;

const FOOD_RE =
  /(jesti|pojedem|klop|hrana|restoran|essen|hunger|restaurant|eat|food|dinner|lunch|breakfast|pizza|sushi|[cć]evap|cevap|burek|kafa|kaffee|coffee|dessert|kola[cč]|mangiare|cibo|φαγητ|εστιατ[όο]ρι|yemek|yenir|еда|поесть|jedzen|zjem|m[âa]ncat|m[âa]ncare|طعام|مطعم|أكل)/iu;

const WEB_LOOKUP_RE =
  /(vreme|vrijeme|prognoz|temperatur|wetter|weather|regen|rain|forecast|meteo|καιρ[όο]|hava durumu|погод|pogod|vremea|الطقس|vesti|vijesti|novosti|nachrichten|news|notizie|ν[έε]α|ειδ[ήη]σεις|haber|новост|wiadomo[sś]ci|[șs]tiri|أخبار|recept|rezept|recipe|ricetta|συνταγ|tarif|рецепт|przepis|re[țt]et|وصفة|adresa|adresse|address|indirizzo|διε[ύυ]θυνσ|adres|адрес|adres[ăa]|عنوان|google|gugl|pretra[zž]|suche|search|look up|cerca|ψ[άα]ξε|ara[sş]t[ıi]r|найди|поиск|szukaj|caut[ăa]|ابحث|letovi|flug|flight|voz|zug|train|kurs|exchange rate|euro|dollar|score|rezultat|ergebnis|who won|ko je pobedio|wer hat gewonnen|koliko ko[sš]ta|wie teuer|how much|šta je|was ist|what is|who is|ko je|wer ist|gdje je|gde je|wo ist|where is|distance|udaljenost|entfernung)/iu;

const LOCAL_ENRICH_RE =
  /(vreme|vrijeme|wetter|weather|prognoz|forecast|apotek|apotheke|pharmacy|notdienst|restoran|restaurant|doctor|lekar|doktor|arzt|hospital|bolnic|krankenhaus|blizin|n[äa]he|nearby|near me|open now|otvoren|ge[öo]ffnet|radno vreme|[öo]ffnungszeit)/iu;

const FAMILY_RE =
  /(bak[aeu]|ded[aeu]|majk|mam[aeu]|otac|tat[aeu]|porodic|obitelj|sin[au]?|k[cć]er|unuk|brat|sestr|suprug|mu[zž]|[zž]en[au]|uspomen|se[cć]am|sje[cć]am|detinjstv|familie|oma|opa|mutter|mama|vater|papa|kinder|enkel|erinnerung|family|grandma|grandpa|mother|mom|father|dad|children|memories|childhood|famiglia|nonna|nonno|οικογ[έε]νει|γιαγι[άα]|aile|anne|baba|семь|бабушк|дедушк|rodzin|babci|famili|bunic|عائل|جدتي|جدي|أمي|أبي|ذكريات)/iu;

const EMPATHY_RE =
  /(tu[zž]an|tu[zž]na|usamljen|sama sam|sam sam|umor|te[sš]ko mi|nedostaj|brinem|strah|boli me|lo[sš]e sam|traurig|einsam|m[üu]de|schwer|vermiss|sorge|angst|tut weh|kopfschmerz|sad|lonely|tired|miss|worried|anxious|hurt|headache|alone|triste|solo|stan[ca]|λυπημ|μ[όο]νος|[üu]zg[üu]n|yaln[ıi]z|yorgun|грустн|одинок|устал|smutn|samotn|zm[ęe]czon|singur|obosit|حزين|وحيد|متعب|أشتاق)/iu;

const TRAVEL_RE =
  /(putovanj|odmor|izlet|more|planin|preporuk|savet za put|reise|urlaub|ausflug|reisetipp|travel|vacation|holiday|trip|recommend|viaggio|vacanza|ταξ[ίι]δ|διακοπ|seyahat|tatil|путешеств|отпуск|podr[óo][żz]|wakacje|c[ăa]l[ăa]tor|vacan[țt]|سفر|رحلة|عطلة)/iu;

export function detectWebLookupQuery(rawText: string, cityName: string): string | null {
  const text = rawText.trim();
  if (!text || text.length < 3) return null;
  const isLookup = WEB_LOOKUP_RE.test(text) || HOURS_RE.test(text);
  if (!isLookup) return null;

  let query = text
    .replace(
      /^(?:deki[,:\s]+|hej[,:\s]+|hey[,:\s]+|hallo[,:\s]+|google[,:\s]+|guglaj[,:\s]+|pretra[zž]i[,:\s]+|suche nach\s+|suche\s+|search for\s+|search\s+|look up\s+|find\s+)/i,
      ''
    )
    .replace(/[?!.]+$/g, '')
    .trim();

  if (!query) query = text;

  const cleanCity = cityName.split(',')[0]?.trim() || '';
  if (
    cleanCity &&
    LOCAL_ENRICH_RE.test(query) &&
    !query.toLowerCase().includes(cleanCity.toLowerCase())
  ) {
    query = `${query} ${cleanCity}`;
  }

  return query.slice(0, 140);
}

function extractDestination(text: string): string {
  const match = text.match(
    /(?:do|na|u|zum|zur|nach|to|a|per|για|προς|için|до|в|na|do|la|spre|إلى)\s+([^,.!?]{2,55})/iu
  );
  if (!match) return '';
  return match[1]
    .replace(/\b(please|molim|bitte|now|sad|sada|odmah|jetzt|sofort|soon|uskoro|per favore|lütfen)\b/gi, '')
    .trim();
}

function detectFoodCategory(text: string): FoodCategory {
  if (/(pizza|pizzeri|pasta|italij|italien)/i.test(text)) return 'pizza';
  if (/(sushi|ramen|su[sš]i|azijsk|asian)/i.test(text)) return 'sushi';
  if (/([cć]evap|cevap|burek|pljeskavic|balkan|ro[sš]tilj|sarma|pita|baklav)/i.test(text)) return 'balkan';
  if (/(kafa|kaffee|coffee|espresso|kapu[cč]ino|kola[cč]|torta|kuchen|cake|dessert|slatko)/i.test(text)) return 'coffee';
  return 'all';
}

function detectTier(text: string): VehicleTierId | undefined {
  if (/\b(vip|black|luksuz|luxury|chauffeur|limousin)\b/i.test(text)) return 'vip';
  if (/\b(xl|van|kombi|6\s*pers|grupa|group|familie)\b/i.test(text)) return 'xl';
  if (/\b(comfort|komfor|business|executive)\b/i.test(text)) return 'comfort';
  if (/\b(go|jeftin|cheap|standard|g[üu]nstig)\b/i.test(text)) return 'go';
  return undefined;
}

function findMatchingRestaurant(text: string) {
  const lower = text.toLowerCase();
  return RESTAURANTS.find(
    (r) =>
      lower.includes(r.name.toLowerCase()) ||
      r.items.some((item) => item.name.length >= 4 && lower.includes(item.name.toLowerCase()))
  );
}

/**
 * Instant, zero-quota local engine for boundaries, jokes, stories, greetings,
 * time/date, and direct app actions (rides, delivery, pharmacy, interpreter, reminders).
 * Returns null for open-ended questions, nuanced memories/advice, or live web lookups
 * so live Gemini + Google Search grounding can handle them first.
 */
export function runLocalDekiInstant(rawText: string, ctx: LocalDekiContext): LocalDekiResult | null {
  const text = rawText.trim();
  if (!text) return null;
  const pack = PACKS[ctx.lang] ?? PACKS.EN;
  const keyPrefix = `${ctx.lang}:`;

  // 1. Strict family-friendly boundary
  if (BOUNDARY_RE.test(text)) {
    return { reply: pack.boundary };
  }

  // 2. Clean rotating jokes (check before travel so "joke or travel tip" delivers an immediate smile)
  if (JOKE_RE.test(text)) {
    return { reply: pickRotating(`${keyPrefix}joke`, pack.jokes) };
  }

  // 3. Uplifting short life stories & anecdotes
  if (STORY_RE.test(text)) {
    return { reply: pickRotating(`${keyPrefix}story`, pack.stories) };
  }

  // 4. Current local time / date
  if (TIME_DATE_RE.test(text)) {
    const now = new Date();
    const bcp47 = getLangMeta(ctx.lang).bcp47;
    const timeStr = now.toLocaleTimeString(bcp47, { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString(bcp47, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return { reply: pack.timeReply(timeStr, dateStr) };
  }

  // 5. Medicine reminders (parse time + name cleanly)
  if (REMINDER_RE.test(text)) {
    const parsed = parseMedicationVoice(text);
    const cleanedName = parsed.name
      .replace(
        /^(?:deki[,:\s]+|molim te\s+|bitte\s+|please\s+|podseti me da popijem\s+|podseti me da uzmem\s+|podseti me za\s+|podseti me\s+|erinnere mich an\s+|erinnere mich\s+|remind me to take\s+|remind me about\s+|remind me\s+|da popijem\s+|da uzmem\s+|mein[e]?\s+|my\s+|moj[e]?\s+)/gi,
        ''
      )
      .replace(/[?!.]+$/g, '')
      .trim();
    if (parsed.time) {
      const medName = cleanedName || pack.reminderDefaultName;
      return {
        reply: pack.reminderAddedReply(parsed.time, medName),
        action: {
          type: 'ADD_REMINDER',
          label: pack.reminderAddedLabel,
          reminderTime: parsed.time,
          reminderName: medName,
        },
      };
    }
    return {
      reply: pack.reminderOpenReply,
      action: { type: 'OPEN_REMINDERS', label: pack.reminderOpenLabel },
    };
  }

  // 6. Live translator request
  if (INTERPRETER_RE.test(text)) {
    return {
      reply: pack.interpreterReply,
      action: { type: 'OPEN_INTERPRETER', label: pack.interpreterLabel },
    };
  }

  // 7. Partner / driver signup
  if (PARTNER_RE.test(text)) {
    return {
      reply: pack.partnerReply,
      action: { type: 'OPEN_PARTNER', label: pack.partnerLabel, partnerRole: 'driver' },
    };
  }

  // 8. Live web lookups (weather, pharmacy hours, news, addresses, recipes) -> let Gemini + Search handle first
  if (HOURS_RE.test(text) || WEB_LOOKUP_RE.test(text)) {
    return null;
  }

  // 9. Explicit ride booking (short/direct)
  if (RIDE_RE.test(text) && !FAMILY_RE.test(text) && !TRAVEL_RE.test(text)) {
    const dest = extractDestination(text);
    const tier = detectTier(text);
    if (dest) {
      return {
        reply: pack.rideReply(dest),
        action: {
          type: 'SET_RIDE_ROUTE',
          label: pack.rideLabel(dest),
          dropoff: dest,
          tier,
        },
      };
    }
    return {
      reply: pack.rideAskReply,
      action: { type: 'SWITCH_MODE', label: pack.rideOpenLabel, mode: 'ride' },
    };
  }

  // 10. Explicit pharmacy order (when not asking opening hours)
  if (PHARMACY_RE.test(text)) {
    return {
      reply: pack.pharmacyReply,
      action: {
        type: 'FILTER_FOOD',
        label: pack.pharmacyLabel,
        category: 'market',
        query: 'lekovi',
      },
    };
  }

  // 11. Explicit supermarket / grocery order
  if (MARKET_RE.test(text) && !FAMILY_RE.test(text)) {
    return {
      reply: pack.marketReply,
      action: {
        type: 'FILTER_FOOD',
        label: pack.marketLabel,
        category: 'market',
        query: text.slice(0, 100),
      },
    };
  }

  // 12. Explicit restaurant / food lookup
  const matchedRestaurant = findMatchingRestaurant(text);
  if (matchedRestaurant && !FAMILY_RE.test(text)) {
    return {
      reply: pack.restaurantReply(matchedRestaurant.name),
      action: {
        type: 'OPEN_RESTAURANT',
        label: pack.restaurantLabel(matchedRestaurant.name),
        restaurantId: matchedRestaurant.id,
      },
    };
  }
  if (FOOD_RE.test(text) && !FAMILY_RE.test(text) && text.length <= 90) {
    const category = detectFoodCategory(text);
    return {
      reply: pack.foodReply,
      action: {
        type: 'FILTER_FOOD',
        label: pack.foodLabel,
        category,
      },
    };
  }

  // 13. Short greetings, thanks, goodbyes
  const wordCount = text.split(/\s+/).length;
  if (THANKS_RE.test(text) && wordCount <= 8) {
    return { reply: pickRotating(`${keyPrefix}thanks`, pack.thanks) };
  }
  if (GOODBYE_RE.test(text) && wordCount <= 8) {
    return { reply: pickRotating(`${keyPrefix}bye`, pack.goodbyes) };
  }
  if (GREETING_RE.test(text) && wordCount <= 10 && !FAMILY_RE.test(text) && !EMPATHY_RE.test(text)) {
    return { reply: pickRotating(`${keyPrefix}greet`, pack.greetings) };
  }

  return null;
}

/**
 * Guaranteed warm fallback when live Gemini / Google Search is unavailable.
 * Never returns an error or quota banner; attaches an "Open on Google" query
 * for any web lookup, address, news, weather, or factual question.
 */
export function runLocalDekiFallback(rawText: string, ctx: LocalDekiContext): LocalDekiResult {
  const instant = runLocalDekiInstant(rawText, ctx);
  if (instant) return instant;

  const text = rawText.trim();
  const pack = PACKS[ctx.lang] ?? PACKS.EN;
  const keyPrefix = `${ctx.lang}:`;

  const lookupQuery = detectWebLookupQuery(text, ctx.cityName);
  if (lookupQuery) {
    const alsoPharmacy = PHARMACY_RE.test(text) && !HOURS_RE.test(text);
    return {
      reply: pack.webReply(lookupQuery),
      googleSearchQuery: lookupQuery,
      action: alsoPharmacy
        ? { type: 'FILTER_FOOD', label: pack.pharmacyLabel, category: 'market', query: 'lekovi' }
        : undefined,
    };
  }

  if (FAMILY_RE.test(text)) {
    return { reply: pickRotating(`${keyPrefix}family`, pack.family) };
  }

  if (EMPATHY_RE.test(text)) {
    return { reply: pickRotating(`${keyPrefix}empathy`, pack.empathy) };
  }

  if (ADVICE_RE.test(text)) {
    return { reply: pickRotating(`${keyPrefix}advice`, pack.advice) };
  }

  if (TRAVEL_RE.test(text)) {
    const query = text.replace(/[?!.]+$/g, '').trim().slice(0, 120);
    return {
      reply: pickRotating(`${keyPrefix}travel`, pack.travel),
      googleSearchQuery: query.length >= 6 ? query : undefined,
    };
  }

  const looksLikeQuestion = text.includes('?') || text.includes('؟') || text.includes(';');
  const wordCount = text.split(/\s+/).length;
  if (looksLikeQuestion && wordCount >= 3) {
    const cleanQ = text.replace(/[?!.؟;]+$/g, '').trim().slice(0, 140);
    return {
      reply: pack.webReply(cleanQ),
      googleSearchQuery: cleanQ,
    };
  }

  return { reply: pickRotating(`${keyPrefix}gen`, pack.general) };
}
