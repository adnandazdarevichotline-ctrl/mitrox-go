import type { CityConfig, CityId, Landmark, VehicleTier } from '../types/app';
import {
  WORLD_CITIES,
  findWorldCity,
  isInsideDachBounds,
  normalizeWorldQuery,
  parseLatLng,
} from './worldwide';

export const NEUTRAL_CITY: CityConfig = {
  id: 'wuppertal',
  name: '',
  label: '',
  state: '',
  plzPrefix: '',
  country: 'GLOBAL',
  currency: 'EUR',
  currencySymbol: '€',
  rateMultiplier: 1.0,
  platePrefix: 'MX',
  waterLabel: '',
  waterPath: '',
  arteryPaths: [
    'M 160 0 L 260 560',
    'M 500 0 C 512 185, 518 355, 540 560',
    'M 800 0 C 780 190, 770 370, 815 560',
    'M 0 165 C 320 150, 660 175, 1000 135',
    'M 0 410 C 340 392, 680 380, 1000 398',
  ],
  defaultPickupId: '',
  defaultDropoffId: '',
  stationLandmarkId: '',
  landmarks: [],
};

export const GERMAN_STATES = [
  'Baden-Württemberg',
  'Bayern',
  'Berlin',
  'Brandenburg',
  'Bremen',
  'Hamburg',
  'Hessen',
  'Mecklenburg-Vorpommern',
  'Niedersachsen',
  'Nordrhein-Westfalen',
  'Rheinland-Pfalz',
  'Saarland',
  'Sachsen',
  'Sachsen-Anhalt',
  'Schleswig-Holstein',
  'Thüringen',
] as const;

export const CITIES: CityConfig[] = [
  {
    id: 'wuppertal',
    name: 'Wuppertal',
    label: 'Wuppertal / NRW',
    state: 'Nordrhein-Westfalen',
    plzPrefix: '42',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.0,
    platePrefix: 'W',
    waterLabel: 'Wupper',
    waterPath: 'M -20 355 C 140 330, 260 290, 420 278 C 580 266, 720 232, 1020 198',
    secondaryLinePath: 'M -10 348 C 145 322, 265 282, 422 270 C 582 258, 724 224, 1015 190',
    secondaryLineLabel: 'Schwebebahn',
    arteryPaths: [
      'M 120 0 L 245 560',
      'M 490 0 C 505 180, 520 350, 560 560',
      'M 780 0 C 750 200, 740 380, 795 560',
      'M 0 150 C 310 130, 640 165, 1000 112',
      'M 0 435 C 330 415, 670 390, 1000 410',
    ],
    defaultPickupId: 'w-neumarkt',
    defaultDropoffId: 'w-hbf',
    stationLandmarkId: 'w-hbf',
    landmarks: [
      { id: 'w-neumarkt', name: 'Elberfeld Neumarkt', district: 'Elberfeld', lat: 51.2569, lng: 7.1476, x: 472, y: 232 },
      { id: 'w-hbf', name: 'Wuppertal Hbf', district: 'Döppersberg', lat: 51.2544, lng: 7.1496, x: 522, y: 304 },
      { id: 'w-luisen', name: 'Luisenviertel', district: 'Elberfeld-West', lat: 51.2548, lng: 7.1365, x: 382, y: 254 },
      { id: 'w-uni', name: 'Universität Wuppertal', district: 'Grifflenberg', lat: 51.2454, lng: 7.1495, x: 505, y: 422 },
      { id: 'w-zoo', name: 'Zoo Wuppertal', district: 'Elberfeld-West', lat: 51.2392, lng: 7.1105, x: 215, y: 388 },
      { id: 'w-barmen', name: 'Barmen Alter Markt', district: 'Barmen', lat: 51.2699, lng: 7.2008, x: 742, y: 204 },
      { id: 'w-vohwinkel', name: 'Vohwinkel Schwebebahn', district: 'Vohwinkel', lat: 51.2323, lng: 7.0695, x: 112, y: 318 },
      { id: 'w-cronenberg', name: 'Cronenberg Rathaus', district: 'Cronenberg', lat: 51.2044, lng: 7.1333, x: 396, y: 486 },
      { id: 'w-helios', name: 'Helios Universitätsklinikum', district: 'Barmen', lat: 51.2771, lng: 7.2042, x: 765, y: 142 },
    ],
  },
  {
    id: 'duesseldorf',
    name: 'Düsseldorf',
    label: 'Düsseldorf / NRW',
    state: 'Nordrhein-Westfalen',
    plzPrefix: '40',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.15,
    platePrefix: 'D',
    waterLabel: 'Rhein',
    waterPath: 'M 330 -10 C 370 150, 290 280, 395 405 C 455 475, 440 520, 420 570',
    arteryPaths: [
      'M 0 235 C 320 220, 680 245, 1000 220',
      'M 0 365 C 340 355, 650 385, 1000 340',
      'M 575 0 L 610 560',
      'M 785 0 C 760 220, 790 400, 845 560',
    ],
    defaultPickupId: 'd-koe',
    defaultDropoffId: 'd-dus',
    stationLandmarkId: 'd-hbf',
    landmarks: [
      { id: 'd-koe', name: 'Königsallee', district: 'Stadtmitte', lat: 51.2242, lng: 6.7795, x: 512, y: 274 },
      { id: 'd-hbf', name: 'Düsseldorf Hbf', district: 'Stadtmitte', lat: 51.2199, lng: 6.7942, x: 642, y: 312 },
      { id: 'd-medien', name: 'MedienHafen', district: 'Hafen', lat: 51.2162, lng: 6.7575, x: 382, y: 365 },
      { id: 'd-altstadt', name: 'Altstadt Burgplatz', district: 'Altstadt', lat: 51.2277, lng: 6.7712, x: 422, y: 228 },
      { id: 'd-oberkassel', name: 'Oberkassel Luegallee', district: 'Oberkassel', lat: 51.2314, lng: 6.7521, x: 245, y: 236 },
      { id: 'd-dus', name: 'Flughafen Düsseldorf (DUS)', district: 'Lohausen', lat: 51.2895, lng: 6.7668, x: 468, y: 84 },
    ],
  },
  {
    id: 'koeln',
    name: 'Köln',
    label: 'Köln / NRW',
    state: 'Nordrhein-Westfalen',
    plzPrefix: '50',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.12,
    platePrefix: 'K',
    waterLabel: 'Rhein',
    waterPath: 'M 560 -10 C 520 175, 595 340, 515 570',
    arteryPaths: [
      'M 0 265 C 320 255, 680 270, 1000 245',
      'M 0 390 C 310 380, 690 410, 1000 375',
      'M 340 0 C 365 200, 355 380, 405 560',
      'M 760 0 C 735 210, 745 390, 780 560',
    ],
    defaultPickupId: 'k-dom',
    defaultDropoffId: 'k-cgn',
    stationLandmarkId: 'k-hbf',
    landmarks: [
      { id: 'k-dom', name: 'Kölner Dom', district: 'Altstadt-Nord', lat: 50.9413, lng: 6.9583, x: 472, y: 238 },
      { id: 'k-hbf', name: 'Köln Hbf', district: 'Altstadt-Nord', lat: 50.9432, lng: 6.9586, x: 496, y: 204 },
      { id: 'k-belgisch', name: 'Belgisches Viertel', district: 'Neustadt-Nord', lat: 50.9383, lng: 6.9349, x: 318, y: 266 },
      { id: 'k-ehrenfeld', name: 'Ehrenfeld Venloer Str.', district: 'Ehrenfeld', lat: 50.9499, lng: 6.9178, x: 196, y: 176 },
      { id: 'k-deutz', name: 'Köln Messe / Deutz', district: 'Deutz', lat: 50.9408, lng: 6.9749, x: 668, y: 254 },
      { id: 'k-cgn', name: 'Flughafen Köln/Bonn (CGN)', district: 'Grengel', lat: 50.8659, lng: 7.1427, x: 842, y: 454 },
    ],
  },
  {
    id: 'dortmund',
    name: 'Dortmund',
    label: 'Dortmund / NRW',
    state: 'Nordrhein-Westfalen',
    plzPrefix: '44',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.02,
    platePrefix: 'DO',
    waterLabel: 'Emscher & Phoenix-See',
    waterPath: 'M 100 470 C 310 430, 540 420, 770 445 C 860 455, 930 430, 1010 410',
    arteryPaths: [
      'M 0 230 C 340 220, 670 235, 1000 215',
      'M 480 0 L 495 560',
      'M 260 0 L 310 560',
      'M 720 0 L 690 560',
    ],
    defaultPickupId: 'do-westen',
    defaultDropoffId: 'do-hbf',
    stationLandmarkId: 'do-hbf',
    landmarks: [
      { id: 'do-westen', name: 'Westenhellweg / Alter Markt', district: 'Innenstadt', lat: 51.5142, lng: 7.4653, x: 482, y: 238 },
      { id: 'do-hbf', name: 'Dortmund Hbf', district: 'Innenstadt-Nord', lat: 51.5176, lng: 7.4593, x: 456, y: 184 },
      { id: 'do-bvb', name: 'Signal Iduna Park', district: 'Westfalenhalle', lat: 51.4926, lng: 7.4519, x: 405, y: 368 },
      { id: 'do-phoenix', name: 'Phoenix-See', district: 'Hörde', lat: 51.4892, lng: 7.5085, x: 695, y: 428 },
      { id: 'do-klinik', name: 'Klinikum Dortmund Mitte', district: 'Mitte', lat: 51.5105, lng: 7.4508, x: 356, y: 268 },
      { id: 'do-dtm', name: 'Dortmund Airport (DTM)', district: 'Wickede', lat: 51.5183, lng: 7.6122, x: 865, y: 175 },
    ],
  },
  {
    id: 'essen',
    name: 'Essen',
    label: 'Essen / NRW',
    state: 'Nordrhein-Westfalen',
    plzPrefix: '45',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.03,
    platePrefix: 'E',
    waterLabel: 'Ruhr & Baldeneysee',
    waterPath: 'M -10 430 C 220 400, 490 455, 760 420 C 885 405, 955 390, 1015 375',
    arteryPaths: [
      'M 0 215 C 330 205, 670 220, 1000 200',
      'M 490 0 L 470 560',
      'M 290 0 L 330 560',
      'M 710 0 L 745 560',
    ],
    defaultPickupId: 'e-ruett',
    defaultDropoffId: 'e-hbf',
    stationLandmarkId: 'e-hbf',
    landmarks: [
      { id: 'e-hbf', name: 'Essen Hbf', district: 'Stadtkern', lat: 51.4514, lng: 7.0147, x: 492, y: 238 },
      { id: 'e-ruett', name: 'Rüttenscheider Straße', district: 'Rüttenscheid', lat: 51.4375, lng: 7.0074, x: 452, y: 318 },
      { id: 'e-limbeck', name: 'Limbecker Platz', district: 'Westviertel', lat: 51.4581, lng: 7.0051, x: 432, y: 196 },
      { id: 'e-zoll', name: 'Zeche Zollverein', district: 'Stoppenberg', lat: 51.4864, lng: 7.0445, x: 645, y: 98 },
      { id: 'e-uni', name: 'Universitätsklinikum Essen', district: 'Holsterhausen', lat: 51.4366, lng: 6.9879, x: 325, y: 312 },
      { id: 'e-baldeney', name: 'Baldeneysee Seaside', district: 'Bredeney', lat: 51.4027, lng: 7.0155, x: 495, y: 448 },
    ],
  },
  {
    id: 'frankfurt',
    name: 'Frankfurt',
    label: 'Frankfurt am Main',
    state: 'Hessen',
    plzPrefix: '60',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.2,
    platePrefix: 'F',
    waterLabel: 'Main',
    waterPath: 'M -10 355 C 240 315, 510 345, 760 310 C 875 292, 950 280, 1015 270',
    arteryPaths: [
      'M 410 0 L 465 560',
      'M 640 0 L 670 560',
      'M 0 185 C 330 165, 660 205, 1000 175',
      'M 0 465 C 340 445, 680 470, 1000 440',
    ],
    defaultPickupId: 'f-oper',
    defaultDropoffId: 'f-fra',
    stationLandmarkId: 'f-hbf',
    landmarks: [
      { id: 'f-oper', name: 'Alte Oper / Opernplatz', district: 'Innenstadt', lat: 50.1159, lng: 8.6716, x: 486, y: 214 },
      { id: 'f-hbf', name: 'Frankfurt Hbf', district: 'Bahnhofsviertel', lat: 50.1071, lng: 8.6638, x: 422, y: 282 },
      { id: 'f-zeil', name: 'Zeil / MyZeil', district: 'Innenstadt', lat: 50.1142, lng: 8.6815, x: 582, y: 222 },
      { id: 'f-messe', name: 'Messe Frankfurt', district: 'Westend', lat: 50.1116, lng: 8.6475, x: 312, y: 238 },
      { id: 'f-sachsen', name: 'Sachsenhausen', district: 'Sachsenhausen', lat: 50.1011, lng: 8.6798, x: 556, y: 394 },
      { id: 'f-fra', name: 'Frankfurt Airport (FRA)', district: 'Flughafen', lat: 50.0379, lng: 8.5622, x: 146, y: 468 },
    ],
  },
  {
    id: 'muenchen',
    name: 'München',
    label: 'München / Bayern',
    state: 'Bayern',
    plzPrefix: '80',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.25,
    platePrefix: 'M',
    waterLabel: 'Isar',
    waterPath: 'M 445 570 C 495 405, 575 265, 675 -10',
    arteryPaths: [
      'M 0 275 C 330 265, 660 285, 1000 250',
      'M 0 155 C 350 140, 680 175, 1000 135',
      'M 320 0 L 365 560',
      'M 790 0 L 745 560',
    ],
    defaultPickupId: 'm-marien',
    defaultDropoffId: 'm-hbf',
    stationLandmarkId: 'm-hbf',
    landmarks: [
      { id: 'm-marien', name: 'Marienplatz', district: 'Altstadt', lat: 48.1374, lng: 11.5755, x: 472, y: 278 },
      { id: 'm-max', name: 'Maximilianstraße', district: 'Altstadt-Lehel', lat: 48.1389, lng: 11.5841, x: 542, y: 256 },
      { id: 'm-hbf', name: 'München Hbf', district: 'Ludwigsvorstadt', lat: 48.1402, lng: 11.5583, x: 348, y: 272 },
      { id: 'm-schwabing', name: 'Münchner Freiheit', district: 'Schwabing', lat: 48.1617, lng: 11.5861, x: 518, y: 146 },
      { id: 'm-bmw', name: 'BMW Welt / Olympiapark', district: 'Milbertshofen', lat: 48.177, lng: 11.5562, x: 356, y: 98 },
      { id: 'm-muc', name: 'Flughafen München (MUC)', district: 'Erdinger Moos', lat: 48.3537, lng: 11.775, x: 854, y: 84 },
    ],
  },
  {
    id: 'stuttgart',
    name: 'Stuttgart',
    label: 'Stuttgart / BW',
    state: 'Baden-Württemberg',
    plzPrefix: '70',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.18,
    platePrefix: 'S',
    waterLabel: 'Neckar',
    waterPath: 'M 790 570 C 710 410, 680 265, 625 -10',
    arteryPaths: [
      'M 0 275 C 320 260, 660 280, 1000 245',
      'M 420 0 L 455 560',
      'M 210 0 L 270 560',
      'M 0 435 C 320 420, 680 445, 1000 415',
    ],
    defaultPickupId: 's-schloss',
    defaultDropoffId: 's-hbf',
    stationLandmarkId: 's-hbf',
    landmarks: [
      { id: 's-schloss', name: 'Schlossplatz / Königstraße', district: 'Mitte', lat: 48.7784, lng: 9.18, x: 432, y: 274 },
      { id: 's-hbf', name: 'Stuttgart Hbf', district: 'Mitte', lat: 48.784, lng: 9.1829, x: 465, y: 212 },
      { id: 's-west', name: 'Stuttgart-West Feuersee', district: 'West', lat: 48.7726, lng: 9.1645, x: 305, y: 298 },
      { id: 's-cannstatt', name: 'Bad Cannstatt / Wasen', district: 'Bad Cannstatt', lat: 48.8047, lng: 9.2165, x: 668, y: 145 },
      { id: 's-klinik', name: 'Katharinenhospital', district: 'Mitte', lat: 48.7825, lng: 9.173, x: 382, y: 224 },
      { id: 's-str', name: 'Flughafen Stuttgart (STR)', district: 'Echterdingen', lat: 48.6899, lng: 9.222, x: 592, y: 472 },
    ],
  },
  {
    id: 'berlin',
    name: 'Berlin',
    label: 'Berlin',
    state: 'Berlin',
    plzPrefix: '10',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.15,
    platePrefix: 'B',
    waterLabel: 'Spree',
    waterPath: 'M -10 245 C 210 230, 385 280, 560 250 C 715 224, 845 305, 1015 350',
    arteryPaths: [
      'M 0 330 C 310 315, 670 335, 1000 310',
      'M 0 140 C 320 125, 670 155, 1000 130',
      'M 345 0 L 380 560',
      'M 645 0 L 615 560',
    ],
    defaultPickupId: 'b-tor',
    defaultDropoffId: 'b-ber',
    stationLandmarkId: 'b-hbf',
    landmarks: [
      { id: 'b-tor', name: 'Brandenburger Tor', district: 'Mitte', lat: 52.5163, lng: 13.3777, x: 468, y: 264 },
      { id: 'b-hbf', name: 'Berlin Hbf', district: 'Moabit', lat: 52.5251, lng: 13.3694, x: 422, y: 196 },
      { id: 'b-kudamm', name: 'Kurfürstendamm / KaDeWe', district: 'Charlottenburg', lat: 52.5015, lng: 13.3414, x: 256, y: 326 },
      { id: 'b-alex', name: 'Alexanderplatz', district: 'Mitte', lat: 52.5219, lng: 13.4132, x: 642, y: 228 },
      { id: 'b-charite', name: 'Charité Campus Mitte', district: 'Mitte', lat: 52.5256, lng: 13.3777, x: 505, y: 184 },
      { id: 'b-ber', name: 'Flughafen Berlin (BER)', district: 'Schönefeld', lat: 52.3667, lng: 13.5033, x: 856, y: 468 },
    ],
  },
  {
    id: 'hamburg',
    name: 'Hamburg',
    label: 'Hamburg',
    state: 'Hamburg',
    plzPrefix: '20',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.18,
    platePrefix: 'HH',
    waterLabel: 'Elbe & Alster',
    waterPath: 'M -10 385 C 240 360, 490 380, 720 355 C 860 340, 945 360, 1015 390',
    secondaryLinePath: 'M 495 350 C 510 265, 535 170, 565 -10',
    secondaryLineLabel: 'Alster',
    arteryPaths: [
      'M 0 230 C 310 220, 670 235, 1000 205',
      'M 340 0 L 385 560',
      'M 690 0 L 665 560',
    ],
    defaultPickupId: 'hh-jung',
    defaultDropoffId: 'hh-hbf',
    stationLandmarkId: 'hh-hbf',
    landmarks: [
      { id: 'hh-jung', name: 'Jungfernstieg / Binnenalster', district: 'Neustadt', lat: 53.5528, lng: 9.9937, x: 472, y: 268 },
      { id: 'hh-hbf', name: 'Hamburg Hbf', district: 'St. Georg', lat: 53.5529, lng: 10.0067, x: 565, y: 264 },
      { id: 'hh-hafen', name: 'Elbphilharmonie / HafenCity', district: 'HafenCity', lat: 53.5413, lng: 9.9841, x: 445, y: 348 },
      { id: 'hh-altona', name: 'Altona Bahnhof', district: 'Altona', lat: 53.5519, lng: 9.9352, x: 225, y: 292 },
      { id: 'hh-uke', name: 'UKE Eppendorf', district: 'Eppendorf', lat: 53.591, lng: 9.9752, x: 412, y: 128 },
      { id: 'hh-ham', name: 'Hamburg Airport (HAM)', district: 'Fuhlsbüttel', lat: 53.6304, lng: 9.9882, x: 515, y: 74 },
    ],
  },
  {
    id: 'hannover',
    name: 'Hannover',
    label: 'Hannover / NDS',
    state: 'Niedersachsen',
    plzPrefix: '30',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.06,
    platePrefix: 'H',
    waterLabel: 'Leine & Maschsee',
    waterPath: 'M 410 570 C 445 430, 465 300, 385 -10',
    arteryPaths: [
      'M 0 245 C 320 235, 670 250, 1000 225',
      'M 545 0 L 580 560',
      'M 0 410 C 310 400, 680 420, 1000 390',
    ],
    defaultPickupId: 'ha-kroepcke',
    defaultDropoffId: 'ha-hbf',
    stationLandmarkId: 'ha-hbf',
    landmarks: [
      { id: 'ha-kroepcke', name: 'Kröpcke / Opernplatz', district: 'Mitte', lat: 52.3744, lng: 9.7386, x: 492, y: 248 },
      { id: 'ha-hbf', name: 'Hannover Hbf', district: 'Mitte', lat: 52.3768, lng: 9.7417, x: 522, y: 204 },
      { id: 'ha-linden', name: 'Linden-Mitte Limmerstraße', district: 'Linden', lat: 52.3712, lng: 9.7086, x: 285, y: 266 },
      { id: 'ha-masch', name: 'Maschsee Nordufer', district: 'Südstadt', lat: 52.3627, lng: 9.7438, x: 505, y: 342 },
      { id: 'ha-mhh', name: 'Medizinische Hochschule (MHH)', district: 'Groß-Buchholz', lat: 52.3834, lng: 9.8054, x: 785, y: 186 },
      { id: 'ha-haj', name: 'Hannover Airport (HAJ)', district: 'Langenhagen', lat: 52.4611, lng: 9.685, x: 356, y: 74 },
    ],
  },
  {
    id: 'leipzig',
    name: 'Leipzig',
    label: 'Leipzig / Sachsen',
    state: 'Sachsen',
    plzPrefix: '04',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.04,
    platePrefix: 'L',
    waterLabel: 'Weiße Elster',
    waterPath: 'M 320 570 C 345 415, 310 265, 245 -10',
    arteryPaths: [
      'M 0 250 C 330 235, 670 255, 1000 230',
      'M 510 0 L 530 560',
      'M 760 0 L 730 560',
    ],
    defaultPickupId: 'l-august',
    defaultDropoffId: 'l-hbf',
    stationLandmarkId: 'l-hbf',
    landmarks: [
      { id: 'l-august', name: 'Augustusplatz / Markt', district: 'Zentrum', lat: 51.3396, lng: 12.3811, x: 502, y: 262 },
      { id: 'l-hbf', name: 'Leipzig Hbf', district: 'Zentrum', lat: 51.3455, lng: 12.3821, x: 515, y: 198 },
      { id: 'l-plagwitz', name: 'Plagwitz Karl-Heine-Str.', district: 'Plagwitz', lat: 51.3316, lng: 12.3338, x: 256, y: 312 },
      { id: 'l-sued', name: 'Südvorstadt KarLi', district: 'Südvorstadt', lat: 51.3264, lng: 12.3732, x: 482, y: 382 },
      { id: 'l-ukl', name: 'Universitätsklinikum Leipzig', district: 'Zentrum-Südost', lat: 51.3309, lng: 12.3879, x: 565, y: 334 },
      { id: 'l-lej', name: 'Flughafen Leipzig/Halle (LEJ)', district: 'Schkeuditz', lat: 51.4239, lng: 12.2364, x: 165, y: 84 },
    ],
  },
  {
    id: 'bremen',
    name: 'Bremen',
    label: 'Bremen',
    state: 'Bremen',
    plzPrefix: '28',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.04,
    platePrefix: 'HB',
    waterLabel: 'Weser',
    waterPath: 'M -10 190 C 260 275, 510 325, 1015 430',
    arteryPaths: [
      'M 490 0 L 465 560',
      'M 0 215 C 330 205, 670 220, 1000 195',
      'M 720 0 L 750 560',
    ],
    defaultPickupId: 'hb-markt',
    defaultDropoffId: 'hb-hbf',
    stationLandmarkId: 'hb-hbf',
    landmarks: [
      { id: 'hb-markt', name: 'Bremer Marktplatz', district: 'Altstadt', lat: 53.0758, lng: 8.8072, x: 468, y: 268 },
      { id: 'hb-hbf', name: 'Bremen Hbf', district: 'Bahnhofsvorstadt', lat: 53.0831, lng: 8.8138, x: 515, y: 204 },
      { id: 'hb-viertel', name: 'Das Viertel / Ostertor', district: 'Östliche Vorstadt', lat: 53.0736, lng: 8.8235, x: 605, y: 282 },
      { id: 'hb-neu', name: 'Neustadt Pappelstraße', district: 'Neustadt', lat: 53.0652, lng: 8.7955, x: 375, y: 365 },
      { id: 'hb-klinik', name: 'Klinikum Bremen-Mitte', district: 'Mitte', lat: 53.0732, lng: 8.8404, x: 715, y: 274 },
      { id: 'hb-bre', name: 'Flughafen Bremen (BRE)', district: 'Neustadt', lat: 53.0475, lng: 8.7867, x: 325, y: 458 },
    ],
  },
  {
    id: 'nuernberg',
    name: 'Nürnberg',
    label: 'Nürnberg / Bayern',
    state: 'Bayern',
    plzPrefix: '90',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.08,
    platePrefix: 'N',
    waterLabel: 'Pegnitz',
    waterPath: 'M -10 250 C 260 285, 540 270, 1015 240',
    arteryPaths: [
      'M 480 0 L 505 560',
      'M 250 0 L 295 560',
      'M 0 385 C 320 370, 680 390, 1000 365',
    ],
    defaultPickupId: 'n-markt',
    defaultDropoffId: 'n-hbf',
    stationLandmarkId: 'n-hbf',
    landmarks: [
      { id: 'n-markt', name: 'Hauptmarkt / Lorenzkirche', district: 'Altstadt', lat: 49.4539, lng: 11.0775, x: 486, y: 248 },
      { id: 'n-hbf', name: 'Nürnberg Hbf', district: 'Altstadt', lat: 49.4456, lng: 11.0829, x: 522, y: 318 },
      { id: 'n-gosten', name: 'Gostenhof', district: 'Gostenhof', lat: 49.4488, lng: 11.0558, x: 305, y: 298 },
      { id: 'n-messe', name: 'NürnbergMesse', district: 'Langwasser', lat: 49.4163, lng: 11.1157, x: 745, y: 448 },
      { id: 'n-klinik', name: 'Klinikum Nürnberg Nord', district: 'St. Johannis', lat: 49.4628, lng: 11.063, x: 392, y: 184 },
      { id: 'n-nue', name: 'Flughafen Nürnberg (NUE)', district: 'Marienberg', lat: 49.4987, lng: 11.0669, x: 445, y: 78 },
    ],
  },
  {
    id: 'dresden',
    name: 'Dresden',
    label: 'Dresden / Sachsen',
    state: 'Sachsen',
    plzPrefix: '01',
    country: 'DE',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.05,
    platePrefix: 'DD',
    waterLabel: 'Elbe',
    waterPath: 'M -10 215 C 240 315, 480 285, 720 225 C 860 190, 945 225, 1015 265',
    arteryPaths: [
      'M 465 0 L 490 560',
      'M 0 365 C 320 355, 680 375, 1000 350',
      'M 710 0 L 745 560',
    ],
    defaultPickupId: 'dd-alt',
    defaultDropoffId: 'dd-hbf',
    stationLandmarkId: 'dd-hbf',
    landmarks: [
      { id: 'dd-alt', name: 'Frauenkirche / Altmarkt', district: 'Altstadt', lat: 51.0519, lng: 13.7415, x: 486, y: 288 },
      { id: 'dd-hbf', name: 'Dresden Hbf', district: 'Seevorstadt', lat: 51.0406, lng: 13.732, x: 445, y: 368 },
      { id: 'dd-neu', name: 'Neustadt Albertplatz', district: 'Neustadt', lat: 51.0632, lng: 13.7463, x: 525, y: 184 },
      { id: 'dd-ukd', name: 'Uniklinikum Dresden', district: 'Johannstadt', lat: 51.0563, lng: 13.7798, x: 745, y: 248 },
      { id: 'dd-drs', name: 'Flughafen Dresden (DRS)', district: 'Klotzsche', lat: 51.1328, lng: 13.7672, x: 645, y: 74 },
    ],
  },
  {
    id: 'wien',
    name: 'Wien',
    label: 'Wien / AT',
    state: 'Wien',
    plzPrefix: '1010',
    country: 'AT',
    currency: 'EUR',
    currencySymbol: '€',
    rateMultiplier: 1.14,
    platePrefix: 'W',
    waterLabel: 'Donaukanal',
    waterPath: 'M 420 -10 C 510 170, 585 330, 745 570',
    arteryPaths: [
      'M 0 275 C 320 260, 680 285, 1000 250',
      'M 290 0 L 345 560',
      'M 720 0 L 665 560',
      'M 0 420 C 310 405, 670 430, 1000 405',
    ],
    defaultPickupId: 'v-stephan',
    defaultDropoffId: 'v-vie',
    stationLandmarkId: 'v-hbf',
    landmarks: [
      { id: 'v-stephan', name: 'Stephansplatz', district: 'Innere Stadt', lat: 48.2085, lng: 16.3731, x: 486, y: 248 },
      { id: 'v-oper', name: 'Wiener Staatsoper', district: 'Innere Stadt', lat: 48.2032, lng: 16.3691, x: 454, y: 294 },
      { id: 'v-hbf', name: 'Wien Hauptbahnhof', district: 'Favoriten', lat: 48.1852, lng: 16.3765, x: 492, y: 408 },
      { id: 'v-maria', name: 'Mariahilfer Straße', district: 'Neubau', lat: 48.1986, lng: 16.3489, x: 318, y: 314 },
      { id: 'v-vie', name: 'Flughafen Wien (VIE)', district: 'Schwechat', lat: 48.1103, lng: 16.5697, x: 856, y: 468 },
    ],
  },
  {
    id: 'zuerich',
    name: 'Zürich',
    label: 'Zürich / CH',
    state: 'Zürich',
    plzPrefix: '8001',
    country: 'CH',
    currency: 'CHF',
    currencySymbol: 'CHF ',
    rateMultiplier: 1.55,
    platePrefix: 'ZH',
    waterLabel: 'Limmat & See',
    waterPath: 'M 330 -10 C 415 140, 485 260, 560 365 C 635 470, 690 520, 740 570',
    arteryPaths: [
      'M 0 245 C 320 225, 670 255, 1000 220',
      'M 0 385 C 310 365, 660 390, 1000 360',
      'M 275 0 L 315 560',
      'M 695 0 L 650 560',
    ],
    defaultPickupId: 'z-parade',
    defaultDropoffId: 'z-zrh',
    stationLandmarkId: 'z-hb',
    landmarks: [
      { id: 'z-parade', name: 'Paradeplatz / Bahnhofstr.', district: 'Kreis 1', lat: 47.3697, lng: 8.5387, x: 446, y: 282 },
      { id: 'z-hb', name: 'Zürich HB', district: 'Kreis 1', lat: 47.3779, lng: 8.5402, x: 462, y: 204 },
      { id: 'z-bellevue', name: 'Bellevue / Seepromenade', district: 'Kreis 1', lat: 47.3669, lng: 8.5453, x: 528, y: 312 },
      { id: 'z-west', name: 'Zürich-West Prime Tower', district: 'Kreis 5', lat: 47.3863, lng: 8.5172, x: 256, y: 178 },
      { id: 'z-zrh', name: 'Flughafen Zürich (ZRH)', district: 'Kloten', lat: 47.4582, lng: 8.5555, x: 648, y: 66 },
    ],
  },
];

export interface PlzLookupResult {
  plz: string;
  state: string;
  suggestedCityId: CityId;
  regionHint: string;
}

/**
 * Maps any 5-digit German postal code (01001–99998) to its Bundesland
 * and nearest hub city across all 16 Bundesländer.
 */
export function lookupGermanPlz(rawInput: string): PlzLookupResult | null {
  const match = rawInput.match(/\b(\d{5})\b/);
  if (!match) return null;
  const plz = match[1];
  const plzNum = Number(plz);
  if (plzNum < 1001 || plzNum > 99998) return null;
  const p2 = Number(plz.slice(0, 2));

  if (p2 >= 1 && p2 <= 3) {
    if (plz.startsWith('03')) return { plz, state: 'Brandenburg', suggestedCityId: 'berlin', regionHint: 'Cottbus / Lausitz' };
    return { plz, state: 'Sachsen', suggestedCityId: 'dresden', regionHint: 'Dresden / Ostsachsen' };
  }
  if (p2 === 4 || (p2 >= 8 && p2 <= 9)) return { plz, state: 'Sachsen', suggestedCityId: 'leipzig', regionHint: 'Leipzig / Chemnitz' };
  if (p2 === 6) return { plz, state: 'Sachsen-Anhalt', suggestedCityId: 'leipzig', regionHint: 'Halle / Dessau' };
  if (p2 === 7) return { plz, state: 'Thüringen', suggestedCityId: 'leipzig', regionHint: 'Jena / Gera' };
  if (plzNum >= 10000 && plzNum <= 14199) return { plz, state: 'Berlin', suggestedCityId: 'berlin', regionHint: 'Berlin' };
  if ((plzNum >= 14200 && plzNum <= 14999) || (p2 >= 15 && p2 <= 16)) {
    return { plz, state: 'Brandenburg', suggestedCityId: 'berlin', regionHint: plzNum < 15000 ? 'Potsdam / Brandenburg' : 'Brandenburg' };
  }
  if (p2 >= 17 && p2 <= 19) return { plz, state: 'Mecklenburg-Vorpommern', suggestedCityId: 'hamburg', regionHint: 'Rostock / Schwerin' };
  if (p2 >= 20 && p2 <= 22) return { plz, state: 'Hamburg', suggestedCityId: 'hamburg', regionHint: 'Hamburg' };
  if (p2 >= 23 && p2 <= 25) return { plz, state: 'Schleswig-Holstein', suggestedCityId: 'hamburg', regionHint: 'Kiel / Lübeck' };
  if (p2 === 26 || p2 === 27 || p2 === 29) return { plz, state: 'Niedersachsen', suggestedCityId: 'bremen', regionHint: 'Oldenburg / Lüneburg' };
  if (p2 === 28) return { plz, state: 'Bremen', suggestedCityId: 'bremen', regionHint: 'Bremen' };
  if (p2 >= 30 && p2 <= 31) return { plz, state: 'Niedersachsen', suggestedCityId: 'hannover', regionHint: 'Hannover' };
  if (p2 >= 32 && p2 <= 33) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'dortmund', regionHint: 'Bielefeld / Paderborn' };
  if (p2 >= 34 && p2 <= 36) return { plz, state: 'Hessen', suggestedCityId: 'frankfurt', regionHint: 'Kassel / Fulda' };
  if (p2 === 37 || p2 === 38) return { plz, state: 'Niedersachsen', suggestedCityId: 'hannover', regionHint: 'Göttingen / Braunschweig' };
  if (p2 === 39) return { plz, state: 'Sachsen-Anhalt', suggestedCityId: 'hannover', regionHint: 'Magdeburg' };
  if (p2 === 40 || p2 === 41) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'duesseldorf', regionHint: 'Düsseldorf / Neuss' };
  if (p2 === 42) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'wuppertal', regionHint: 'Wuppertal / Bergisches Land' };
  if (p2 === 44) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'dortmund', regionHint: 'Dortmund / Bochum' };
  if (p2 === 45 || p2 === 46 || p2 === 47) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'essen', regionHint: 'Essen / Duisburg' };
  if (p2 === 48) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'dortmund', regionHint: 'Münster' };
  if (p2 === 49) return { plz, state: 'Niedersachsen', suggestedCityId: 'bremen', regionHint: 'Osnabrück' };
  if (p2 >= 50 && p2 <= 53) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'koeln', regionHint: 'Köln / Bonn / Aachen' };
  if (p2 >= 54 && p2 <= 56) return { plz, state: 'Rheinland-Pfalz', suggestedCityId: 'koeln', regionHint: 'Trier / Koblenz / Mainz' };
  if (p2 >= 57 && p2 <= 59) return { plz, state: 'Nordrhein-Westfalen', suggestedCityId: 'dortmund', regionHint: 'Hagen / Siegen' };
  if (p2 >= 60 && p2 <= 65) return { plz, state: 'Hessen', suggestedCityId: 'frankfurt', regionHint: 'Frankfurt / Rhein-Main' };
  if (p2 === 66) return { plz, state: 'Saarland', suggestedCityId: 'frankfurt', regionHint: 'Saarbrücken' };
  if (p2 === 67) return { plz, state: 'Rheinland-Pfalz', suggestedCityId: 'frankfurt', regionHint: 'Ludwigshafen / Kaiserslautern' };
  if (p2 >= 68 && p2 <= 79) return { plz, state: 'Baden-Württemberg', suggestedCityId: 'stuttgart', regionHint: 'Stuttgart / Mannheim / Freiburg' };
  if (p2 >= 80 && p2 <= 87) return { plz, state: 'Bayern', suggestedCityId: 'muenchen', regionHint: 'München / Augsburg' };
  if (p2 === 88 || p2 === 89) return { plz, state: 'Baden-Württemberg', suggestedCityId: 'stuttgart', regionHint: 'Ulm / Bodensee' };
  if (p2 >= 90 && p2 <= 97) return { plz, state: 'Bayern', suggestedCityId: 'nuernberg', regionHint: 'Nürnberg / Würzburg / Regensburg' };
  if (p2 === 98 || p2 === 99) return { plz, state: 'Thüringen', suggestedCityId: 'leipzig', regionHint: 'Erfurt / Weimar' };
  return { plz, state: 'Deutschland', suggestedCityId: 'wuppertal', regionHint: 'Deutschlandweit' };
}

export const VEHICLE_TIERS: VehicleTier[] = [
  {
    id: 'go',
    name: 'MITROX Go',
    seats: 4,
    baseFare: 3.5,
    perKm: 1.45,
    perMin: 0.3,
    minFare: 7.5,
    etaOffset: 0,
    sampleModel: 'VW ID.4 Pro · Obsidian',
    driverName: 'Marko Kovačević',
    driverRating: 4.92,
    driverTrips: 1840,
    plateSuffix: 'MX 214E',
  },
  {
    id: 'comfort',
    name: 'MITROX Comfort',
    seats: 4,
    baseFare: 5.0,
    perKm: 1.85,
    perMin: 0.4,
    minFare: 10.5,
    etaOffset: 1,
    sampleModel: 'Mercedes-Benz E-Class · Black',
    driverName: 'Emir Hadžić',
    driverRating: 4.96,
    driverTrips: 2610,
    plateSuffix: 'MX 508',
  },
  {
    id: 'xl',
    name: 'MITROX XL Van',
    seats: 6,
    baseFare: 7.0,
    perKm: 2.35,
    perMin: 0.48,
    minFare: 14.0,
    etaOffset: 3,
    sampleModel: 'Mercedes-Benz V-Class AMG',
    driverName: 'Kerem Yılmaz',
    driverRating: 4.94,
    driverTrips: 1420,
    plateSuffix: 'MX 612',
  },
  {
    id: 'vip',
    name: 'MITROX VIP Black',
    seats: 3,
    baseFare: 12.0,
    perKm: 3.25,
    perMin: 0.65,
    minFare: 22.0,
    etaOffset: 2,
    sampleModel: 'Mercedes-Benz S 580 Maybach Line',
    driverName: 'Stefan Novak',
    driverRating: 4.99,
    driverTrips: 3190,
    plateSuffix: 'MX 777',
  },
];

export interface GermanCityCoord {
  name: string;
  aliases: string[];
  lat: number;
  lng: number;
  state: string;
  hubId: CityId;
}

export const GERMAN_CITY_COORDS: GermanCityCoord[] = [
  { name: 'Wuppertal', aliases: ['wuppertal'], lat: 51.2562, lng: 7.1508, state: 'Nordrhein-Westfalen', hubId: 'wuppertal' },
  { name: 'Düsseldorf', aliases: ['dusseldorf', 'duesseldorf', 'dus'], lat: 51.2277, lng: 6.7735, state: 'Nordrhein-Westfalen', hubId: 'duesseldorf' },
  { name: 'Köln', aliases: ['koln', 'koeln', 'cologne', 'cgn'], lat: 50.9375, lng: 6.9603, state: 'Nordrhein-Westfalen', hubId: 'koeln' },
  { name: 'Dortmund', aliases: ['dortmund'], lat: 51.5136, lng: 7.4653, state: 'Nordrhein-Westfalen', hubId: 'dortmund' },
  { name: 'Essen', aliases: ['essen'], lat: 51.4556, lng: 7.0116, state: 'Nordrhein-Westfalen', hubId: 'essen' },
  { name: 'Frankfurt', aliases: ['frankfurt', 'frankfurt am main', 'frankfurt main'], lat: 50.1109, lng: 8.6821, state: 'Hessen', hubId: 'frankfurt' },
  { name: 'München', aliases: ['munchen', 'muenchen', 'munich'], lat: 48.1351, lng: 11.582, state: 'Bayern', hubId: 'muenchen' },
  { name: 'Stuttgart', aliases: ['stuttgart'], lat: 48.7758, lng: 9.1829, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Berlin', aliases: ['berlin'], lat: 52.52, lng: 13.405, state: 'Berlin', hubId: 'berlin' },
  { name: 'Hamburg', aliases: ['hamburg'], lat: 53.5511, lng: 9.9937, state: 'Hamburg', hubId: 'hamburg' },
  { name: 'Hannover', aliases: ['hannover', 'hanover'], lat: 52.3759, lng: 9.732, state: 'Niedersachsen', hubId: 'hannover' },
  { name: 'Leipzig', aliases: ['leipzig'], lat: 51.3397, lng: 12.3731, state: 'Sachsen', hubId: 'leipzig' },
  { name: 'Bremen', aliases: ['bremen'], lat: 53.0793, lng: 8.8017, state: 'Bremen', hubId: 'bremen' },
  { name: 'Nürnberg', aliases: ['nurnberg', 'nuernberg', 'nuremberg'], lat: 49.4521, lng: 11.0767, state: 'Bayern', hubId: 'nuernberg' },
  { name: 'Dresden', aliases: ['dresden'], lat: 51.0504, lng: 13.7373, state: 'Sachsen', hubId: 'dresden' },
  { name: 'Aachen', aliases: ['aachen', 'aix-la-chapelle'], lat: 50.7753, lng: 6.0839, state: 'Nordrhein-Westfalen', hubId: 'koeln' },
  { name: 'Augsburg', aliases: ['augsburg'], lat: 48.3705, lng: 10.8978, state: 'Bayern', hubId: 'muenchen' },
  { name: 'Bielefeld', aliases: ['bielefeld'], lat: 52.0302, lng: 8.5325, state: 'Nordrhein-Westfalen', hubId: 'dortmund' },
  { name: 'Bochum', aliases: ['bochum'], lat: 51.4818, lng: 7.2162, state: 'Nordrhein-Westfalen', hubId: 'dortmund' },
  { name: 'Bonn', aliases: ['bonn'], lat: 50.7374, lng: 7.0982, state: 'Nordrhein-Westfalen', hubId: 'koeln' },
  { name: 'Braunschweig', aliases: ['braunschweig', 'brunswick'], lat: 52.2689, lng: 10.5268, state: 'Niedersachsen', hubId: 'hannover' },
  { name: 'Chemnitz', aliases: ['chemnitz'], lat: 50.8278, lng: 12.9214, state: 'Sachsen', hubId: 'leipzig' },
  { name: 'Cottbus', aliases: ['cottbus'], lat: 51.7563, lng: 14.3329, state: 'Brandenburg', hubId: 'berlin' },
  { name: 'Darmstadt', aliases: ['darmstadt'], lat: 49.8728, lng: 8.6512, state: 'Hessen', hubId: 'frankfurt' },
  { name: 'Duisburg', aliases: ['duisburg'], lat: 51.4344, lng: 6.7623, state: 'Nordrhein-Westfalen', hubId: 'essen' },
  { name: 'Erfurt', aliases: ['erfurt'], lat: 50.9848, lng: 11.0299, state: 'Thüringen', hubId: 'leipzig' },
  { name: 'Erlangen', aliases: ['erlangen'], lat: 49.5897, lng: 11.012, state: 'Bayern', hubId: 'nuernberg' },
  { name: 'Flensburg', aliases: ['flensburg'], lat: 54.7937, lng: 9.4469, state: 'Schleswig-Holstein', hubId: 'hamburg' },
  { name: 'Freiburg', aliases: ['freiburg', 'freiburg im breisgau'], lat: 47.999, lng: 7.8421, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Fulda', aliases: ['fulda'], lat: 50.5558, lng: 9.6808, state: 'Hessen', hubId: 'frankfurt' },
  { name: 'Gelsenkirchen', aliases: ['gelsenkirchen'], lat: 51.5177, lng: 7.0857, state: 'Nordrhein-Westfalen', hubId: 'essen' },
  { name: 'Göttingen', aliases: ['gottingen', 'goettingen'], lat: 51.5413, lng: 9.9158, state: 'Niedersachsen', hubId: 'hannover' },
  { name: 'Hagen', aliases: ['hagen'], lat: 51.3671, lng: 7.4633, state: 'Nordrhein-Westfalen', hubId: 'dortmund' },
  { name: 'Halle (Saale)', aliases: ['halle', 'halle saale'], lat: 51.4969, lng: 11.9688, state: 'Sachsen-Anhalt', hubId: 'leipzig' },
  { name: 'Heidelberg', aliases: ['heidelberg'], lat: 49.3988, lng: 8.6724, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Heilbronn', aliases: ['heilbronn'], lat: 49.1427, lng: 9.2109, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Ingolstadt', aliases: ['ingolstadt'], lat: 48.7665, lng: 11.4258, state: 'Bayern', hubId: 'muenchen' },
  { name: 'Jena', aliases: ['jena'], lat: 50.9271, lng: 11.5892, state: 'Thüringen', hubId: 'leipzig' },
  { name: 'Kaiserslautern', aliases: ['kaiserslautern'], lat: 49.4401, lng: 7.7491, state: 'Rheinland-Pfalz', hubId: 'frankfurt' },
  { name: 'Karlsruhe', aliases: ['karlsruhe'], lat: 49.0069, lng: 8.4037, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Kassel', aliases: ['kassel'], lat: 51.3127, lng: 9.4797, state: 'Hessen', hubId: 'frankfurt' },
  { name: 'Kiel', aliases: ['kiel'], lat: 54.3233, lng: 10.1228, state: 'Schleswig-Holstein', hubId: 'hamburg' },
  { name: 'Koblenz', aliases: ['koblenz'], lat: 50.3569, lng: 7.589, state: 'Rheinland-Pfalz', hubId: 'koeln' },
  { name: 'Konstanz', aliases: ['konstanz'], lat: 47.6779, lng: 9.1732, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Krefeld', aliases: ['krefeld'], lat: 51.3388, lng: 6.5853, state: 'Nordrhein-Westfalen', hubId: 'duesseldorf' },
  { name: 'Leverkusen', aliases: ['leverkusen'], lat: 51.0459, lng: 7.0192, state: 'Nordrhein-Westfalen', hubId: 'koeln' },
  { name: 'Lübeck', aliases: ['lubeck', 'luebeck'], lat: 53.8655, lng: 10.6866, state: 'Schleswig-Holstein', hubId: 'hamburg' },
  { name: 'Ludwigshafen', aliases: ['ludwigshafen'], lat: 49.4774, lng: 8.4452, state: 'Rheinland-Pfalz', hubId: 'frankfurt' },
  { name: 'Magdeburg', aliases: ['magdeburg'], lat: 52.1205, lng: 11.6276, state: 'Sachsen-Anhalt', hubId: 'hannover' },
  { name: 'Mainz', aliases: ['mainz'], lat: 49.9929, lng: 8.2473, state: 'Rheinland-Pfalz', hubId: 'frankfurt' },
  { name: 'Mannheim', aliases: ['mannheim'], lat: 49.4875, lng: 8.466, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Mönchengladbach', aliases: ['monchengladbach', 'moenchengladbach'], lat: 51.1805, lng: 6.4428, state: 'Nordrhein-Westfalen', hubId: 'duesseldorf' },
  { name: 'Mülheim an der Ruhr', aliases: ['mulheim', 'muelheim'], lat: 51.4275, lng: 6.8825, state: 'Nordrhein-Westfalen', hubId: 'essen' },
  { name: 'Münster', aliases: ['munster', 'muenster'], lat: 51.9607, lng: 7.6261, state: 'Nordrhein-Westfalen', hubId: 'dortmund' },
  { name: 'Neuss', aliases: ['neuss'], lat: 51.2042, lng: 6.688, state: 'Nordrhein-Westfalen', hubId: 'duesseldorf' },
  { name: 'Oberhausen', aliases: ['oberhausen'], lat: 51.4963, lng: 6.8638, state: 'Nordrhein-Westfalen', hubId: 'essen' },
  { name: 'Offenbach', aliases: ['offenbach'], lat: 50.0956, lng: 8.7761, state: 'Hessen', hubId: 'frankfurt' },
  { name: 'Oldenburg', aliases: ['oldenburg'], lat: 53.1435, lng: 8.2146, state: 'Niedersachsen', hubId: 'bremen' },
  { name: 'Osnabrück', aliases: ['osnabruck', 'osnabrueck'], lat: 52.2799, lng: 8.0472, state: 'Niedersachsen', hubId: 'bremen' },
  { name: 'Paderborn', aliases: ['paderborn'], lat: 51.7189, lng: 8.7575, state: 'Nordrhein-Westfalen', hubId: 'dortmund' },
  { name: 'Passau', aliases: ['passau'], lat: 48.5667, lng: 13.4319, state: 'Bayern', hubId: 'muenchen' },
  { name: 'Pforzheim', aliases: ['pforzheim'], lat: 48.8922, lng: 8.6946, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Potsdam', aliases: ['potsdam'], lat: 52.3906, lng: 13.0645, state: 'Brandenburg', hubId: 'berlin' },
  { name: 'Regensburg', aliases: ['regensburg'], lat: 49.0134, lng: 12.1016, state: 'Bayern', hubId: 'nuernberg' },
  { name: 'Remscheid', aliases: ['remscheid'], lat: 51.1787, lng: 7.1897, state: 'Nordrhein-Westfalen', hubId: 'wuppertal' },
  { name: 'Reutlingen', aliases: ['reutlingen'], lat: 48.4914, lng: 9.2043, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Rostock', aliases: ['rostock'], lat: 54.0924, lng: 12.0991, state: 'Mecklenburg-Vorpommern', hubId: 'hamburg' },
  { name: 'Saarbrücken', aliases: ['saarbrucken', 'saarbruecken'], lat: 49.2402, lng: 6.9969, state: 'Saarland', hubId: 'frankfurt' },
  { name: 'Schwerin', aliases: ['schwerin'], lat: 53.6355, lng: 11.4012, state: 'Mecklenburg-Vorpommern', hubId: 'hamburg' },
  { name: 'Siegen', aliases: ['siegen'], lat: 50.8748, lng: 8.0243, state: 'Nordrhein-Westfalen', hubId: 'dortmund' },
  { name: 'Solingen', aliases: ['solingen'], lat: 51.1652, lng: 7.0671, state: 'Nordrhein-Westfalen', hubId: 'wuppertal' },
  { name: 'Trier', aliases: ['trier'], lat: 49.7499, lng: 6.6371, state: 'Rheinland-Pfalz', hubId: 'koeln' },
  { name: 'Ulm', aliases: ['ulm'], lat: 48.4011, lng: 9.9876, state: 'Baden-Württemberg', hubId: 'stuttgart' },
  { name: 'Weimar', aliases: ['weimar'], lat: 50.9795, lng: 11.3235, state: 'Thüringen', hubId: 'leipzig' },
  { name: 'Wiesbaden', aliases: ['wiesbaden'], lat: 50.0782, lng: 8.2398, state: 'Hessen', hubId: 'frankfurt' },
  { name: 'Wolfsburg', aliases: ['wolfsburg'], lat: 52.4227, lng: 10.7865, state: 'Niedersachsen', hubId: 'hannover' },
  { name: 'Würzburg', aliases: ['wurzburg', 'wuerzburg'], lat: 49.7913, lng: 9.9534, state: 'Bayern', hubId: 'nuernberg' },
  { name: 'Wien', aliases: ['wien', 'vienna'], lat: 48.2082, lng: 16.3738, state: 'Wien', hubId: 'wien' },
  { name: 'Zürich', aliases: ['zurich', 'zuerich'], lat: 47.3769, lng: 8.5417, state: 'Zürich', hubId: 'zuerich' },
];

export const PLZ_PREFIX_CENTROIDS: Record<string, [number, number]> = {
  '01': [51.05, 13.74], '02': [51.16, 14.43], '03': [51.76, 14.33], '04': [51.34, 12.38],
  '06': [51.48, 11.97], '07': [50.93, 11.59], '08': [50.72, 12.5], '09': [50.83, 12.92],
  '10': [52.52, 13.4], '12': [52.44, 13.42], '13': [52.58, 13.38], '14': [52.4, 13.06],
  '15': [52.34, 14.2], '16': [52.75, 13.24], '17': [53.56, 13.26], '18': [54.09, 12.1],
  '19': [53.63, 11.41], '20': [53.55, 10.0], '21': [53.46, 10.02], '22': [53.6, 10.03],
  '23': [53.87, 10.69], '24': [54.32, 10.12], '25': [53.92, 9.52], '26': [53.14, 8.21],
  '27': [53.4, 8.7], '28': [53.08, 8.81], '29': [52.62, 10.08], '30': [52.37, 9.74],
  '31': [52.15, 9.95], '32': [52.22, 8.67], '33': [52.03, 8.53], '34': [51.31, 9.5],
  '35': [50.58, 8.68], '36': [50.55, 9.68], '37': [51.54, 9.93], '38': [52.27, 10.52],
  '39': [52.13, 11.63], '40': [51.23, 6.78], '41': [51.19, 6.44], '42': [51.26, 7.15],
  '44': [51.51, 7.47], '45': [51.45, 7.01], '46': [51.5, 6.85], '47': [51.43, 6.76],
  '48': [51.96, 7.63], '49': [52.28, 8.05], '50': [50.94, 6.96], '51': [51.0, 7.08],
  '52': [50.78, 6.08], '53': [50.74, 7.1], '54': [49.75, 6.64], '55': [50.0, 8.27],
  '56': [50.36, 7.59], '57': [50.87, 8.02], '58': [51.36, 7.46], '59': [51.68, 7.82],
  '60': [50.11, 8.68], '61': [50.23, 8.61], '63': [50.1, 8.84], '64': [49.87, 8.65],
  '65': [50.08, 8.24], '66': [49.24, 7.0], '67': [49.47, 8.15], '68': [49.49, 8.47],
  '69': [49.4, 8.69], '70': [48.78, 9.18], '71': [48.88, 9.18], '72': [48.5, 9.15],
  '73': [48.71, 9.55], '74': [49.14, 9.22], '75': [48.89, 8.7], '76': [49.01, 8.4],
  '77': [48.47, 7.94], '78': [47.9, 8.75], '79': [47.99, 7.84], '80': [48.14, 11.58],
  '81': [48.12, 11.61], '82': [48.08, 11.35], '83': [47.86, 12.13], '84': [48.54, 12.15],
  '85': [48.62, 11.55], '86': [48.37, 10.9], '87': [47.73, 10.31], '88': [47.7, 9.55],
  '89': [48.4, 9.99], '90': [49.45, 11.08], '91': [49.55, 10.98], '92': [49.44, 11.86],
  '93': [49.01, 12.1], '94': [48.57, 13.43], '95': [49.95, 11.58], '96': [49.89, 10.89],
  '97': [49.79, 9.95], '98': [50.61, 10.69], '99': [50.98, 11.03],
};

export const GERMANY_BORDER_LATLNG: [number, number][] = [
  [54.91, 8.42], [54.83, 9.45], [54.45, 10.18], [54.45, 11.18], [54.02, 10.82],
  [54.18, 12.02], [54.68, 13.42], [53.92, 14.22], [53.26, 14.42], [52.58, 14.62],
  [52.08, 14.72], [51.5, 14.98], [50.87, 14.82], [50.88, 14.12], [50.45, 13.0],
  [50.32, 12.12], [49.82, 12.52], [49.28, 13.12], [48.77, 13.84], [48.28, 13.12],
  [47.72, 12.98], [47.48, 12.88], [47.62, 11.98], [47.4, 10.98], [47.27, 10.18],
  [47.55, 9.68], [47.68, 8.85], [47.56, 7.59], [48.55, 7.78], [48.98, 8.23],
  [49.17, 7.55], [49.2, 6.7], [49.47, 6.37], [49.85, 6.18], [50.32, 6.14],
  [50.76, 6.02], [51.2, 6.12], [51.84, 5.95], [52.26, 7.05], [52.62, 6.7],
  [53.24, 7.2], [53.58, 6.85], [53.72, 8.05], [53.89, 8.68], [54.32, 8.85],
];

export const GERMANY_HIGHWAYS: { code: string; points: [number, number][] }[] = [
  { code: 'A1', points: [[54.45, 11.12], [53.87, 10.69], [53.55, 10.0], [53.08, 8.81], [52.28, 8.05], [51.96, 7.63], [51.51, 7.47], [51.26, 7.15], [50.94, 6.96], [49.75, 6.64], [49.24, 7.0]] },
  { code: 'A2', points: [[51.49, 6.86], [51.51, 7.47], [52.03, 8.53], [52.37, 9.74], [52.27, 10.52], [52.12, 11.63], [52.39, 13.06], [52.52, 13.4]] },
  { code: 'A3', points: [[51.84, 6.18], [51.23, 6.78], [50.94, 6.96], [50.08, 8.24], [50.11, 8.68], [49.79, 9.95], [49.45, 11.08], [49.01, 12.1], [48.57, 13.43]] },
  { code: 'A5', points: [[50.83, 9.55], [50.11, 8.68], [49.87, 8.65], [49.4, 8.69], [49.01, 8.4], [47.99, 7.84], [47.56, 7.6]] },
  { code: 'A7', points: [[54.82, 9.38], [53.55, 10.0], [52.37, 9.74], [51.31, 9.5], [50.55, 9.68], [49.79, 9.95], [48.4, 9.99], [47.56, 10.7]] },
  { code: 'A8', points: [[49.01, 8.4], [48.78, 9.18], [48.4, 9.99], [48.37, 10.9], [48.14, 11.58], [47.86, 12.13], [47.76, 12.92]] },
  { code: 'A9', points: [[52.39, 13.06], [51.34, 12.38], [49.95, 11.58], [49.45, 11.08], [48.77, 11.43], [48.14, 11.58]] },
];

export function projectGermanyLatLng(
  lat: number,
  lng: number,
  extended = false
): { x: number; y: number } {
  const minLat = extended ? 46.9 : 47.05;
  const maxLat = extended ? 55.25 : 55.15;
  const minLng = extended ? 5.2 : 5.5;
  const maxLng = extended ? 17.0 : 15.35;
  const cosLat = Math.cos((51.1 * Math.PI) / 180);

  const worldW = (maxLng - minLng) * cosLat;
  const worldH = maxLat - minLat;
  const padX = 48;
  const padY = 34;
  const boxW = 1000 - padX * 2;
  const boxH = 560 - padY * 2;
  const scale = Math.min(boxW / worldW, boxH / worldH);
  const offsetX = (1000 - worldW * scale) / 2;
  const offsetY = (560 - worldH * scale) / 2;

  return {
    x: Number((offsetX + (lng - minLng) * cosLat * scale).toFixed(1)),
    y: Number((offsetY + (maxLat - lat) * scale).toFixed(1)),
  };
}

export function getCityById(id: CityId): CityConfig {
  return CITIES.find((c) => c.id === id) ?? CITIES[0];
}

export function formatMoney(amount: number, symbol: string): string {
  return `${symbol}${amount.toFixed(2)}`;
}

export function formatDuration(minutes: number): string {
  const rounded = Math.max(1, Math.round(minutes));
  if (rounded < 60) return `${rounded} min`;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

function normalizePlace(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function findGermanCityCoord(query: string): GermanCityCoord | null {
  const norm = normalizePlace(query);
  if (norm.length < 3) return null;
  let best: GermanCityCoord | null = null;
  let bestLen = 0;

  for (const entry of GERMAN_CITY_COORDS) {
    for (const alias of entry.aliases) {
      if (alias.length < 3) continue;
      if (norm === alias) return entry;
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?:^|[\\s,;/()-])${escaped}(?=$|[\\s,;/()-])`, 'i');
      if (re.test(norm) && alias.length > bestLen) {
        best = entry;
        bestLen = alias.length;
      }
    }
  }
  return best;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function detectHubCityId(address: string, activeCity?: CityConfig | null): CityId | null {
  const raw = address.trim();
  if (!raw) return null;

  // Check worldwide cities FIRST so 5-digit non-German postal codes (e.g. "75001 Paris", "11000 Beograd") never map to Germany.
  const worldHit = findWorldCity(raw);
  if (worldHit) {
    return worldHit.hubId ?? null;
  }

  const deCity = findGermanCityCoord(raw);
  if (deCity) return deCity.hubId;

  // Check exact landmark matches in hub cities
  const norm = normalizePlace(raw);
  for (const c of CITIES) {
    if (c.landmarks.some((l) => normalizePlace(l.name) === norm)) {
      return c.id;
    }
  }

  // Only interpret bare 5-digit postal code as German when not tied to a non-German world city
  if (!activeCity || activeCity.country === 'DE' || activeCity.country === 'GLOBAL') {
    const plz = lookupGermanPlz(raw);
    if (plz) return plz.suggestedCityId;
  }

  return null;
}

export interface ResolvedPoint {
  label: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
  matched: boolean;
  resolvedCityId: CityId | null;
  resolvedCityName: string;
  state?: string;
  plz?: string;
}

export function resolveLandmarkOrCoords(
  city: CityConfig,
  query: string,
  fallbackId: string,
  anchorLatLng?: { lat: number; lng: number } | null
): ResolvedPoint {
  const raw = query.trim();
  const norm = normalizePlace(raw);
  const isNeutral = city.country === 'GLOBAL' || city.landmarks.length === 0;

  if (raw) {
    // 0. Explicit GPS lat, lng coordinates
    const parsedCoords = parseLatLng(raw);
    if (parsedCoords) {
      return {
        label: raw,
        lat: parsedCoords.lat,
        lng: parsedCoords.lng,
        x: 340,
        y: 300,
        matched: true,
        resolvedCityId: isNeutral ? null : city.id,
        resolvedCityName: isNeutral ? '' : city.name,
      };
    }

    // 1. Exact active city landmark
    const exactLocal = city.landmarks.find((l) => normalizePlace(l.name) === norm);
    if (exactLocal) {
      return {
        label: exactLocal.name,
        lat: exactLocal.lat,
        lng: exactLocal.lng,
        x: exactLocal.x,
        y: exactLocal.y,
        matched: true,
        resolvedCityId: city.id,
        resolvedCityName: city.name,
        state: city.state,
      };
    }

    // 2. Exact landmark in any hub city
    for (const c of CITIES) {
      const hit = c.landmarks.find((l) => normalizePlace(l.name) === norm);
      if (hit) {
        return {
          label: hit.name,
          lat: hit.lat,
          lng: hit.lng,
          x: hit.x,
          y: hit.y,
          matched: true,
          resolvedCityId: c.id,
          resolvedCityName: c.name,
          state: c.state,
        };
      }
    }

    // 2b. Worldwide city check BEFORE German 5-digit PLZ lookup (prevents "75001 Paris" / "11000 Beograd" collisions)
    const worldHit = findWorldCity(raw);
    if (worldHit && worldHit.countryCode !== 'DE') {
      const h = hashString(`world:${worldHit.name}:${norm}`);
      const isExact =
        normalizeWorldQuery(raw) === normalizeWorldQuery(worldHit.name) ||
        worldHit.aliases.some((a) => normalizeWorldQuery(a) === normalizeWorldQuery(raw));
      const dx = isExact ? 0 : ((h % 100) / 100 - 0.5) * 0.035;
      const dy = isExact ? 0 : (((h >> 6) % 100) / 100 - 0.5) * 0.025;
      return {
        label: isExact ? worldHit.name : raw,
        lat: Number((worldHit.lat + dy).toFixed(5)),
        lng: Number((worldHit.lng + dx).toFixed(5)),
        x: Math.round(240 + (h % 520)),
        y: Math.round(140 + ((h >> 5) % 280)),
        matched: true,
        resolvedCityId: worldHit.hubId ?? null,
        resolvedCityName: worldHit.name,
        state: worldHit.country,
      };
    }

    // 3. 5-digit German postal code (01001–99998) — only reached when no non-German world city matched
    const plzInfo =
      worldHit?.countryCode === 'DE' || isNeutral || city.country === 'DE'
        ? lookupGermanPlz(raw)
        : null;
    const cityHit = findGermanCityCoord(raw) ?? (worldHit?.hubId ? findGermanCityCoord(getCityById(worldHit.hubId).name) : null);
    if (plzInfo) {
      const hub = getCityById(plzInfo.suggestedCityId);
      const p2 = plzInfo.plz.slice(0, 2);
      const centroid = PLZ_PREFIX_CENTROIDS[p2];
      const baseLat = cityHit ? cityHit.lat : centroid ? centroid[0] : hub.landmarks[0].lat;
      const baseLng = cityHit ? cityHit.lng : centroid ? centroid[1] : hub.landmarks[0].lng;
      const h = hashString(`${plzInfo.plz}:${norm}`);
      const subHash = Number(plzInfo.plz.slice(2)) || h % 997;
      const dx = (((subHash * 37) % 100) / 100 - 0.5) * 0.06;
      const dy = (((subHash * 73) % 100) / 100 - 0.5) * 0.04;
      const x = Math.round(140 + ((h % 720) || 180));
      const y = Math.round(110 + (((h >> 5) % 340) || 160));
      return {
        label: raw,
        lat: Number((baseLat + dy).toFixed(5)),
        lng: Number((baseLng + dx).toFixed(5)),
        x,
        y,
        matched: true,
        resolvedCityId: cityHit?.hubId ?? hub.id,
        resolvedCityName: cityHit?.name ?? plzInfo.regionHint.split(' / ')[0],
        state: plzInfo.state,
        plz: plzInfo.plz,
      };
    }

    // 4. Nationwide German (or Wien/Zürich) city name
    if (cityHit) {
      const hub = getCityById(cityHit.hubId);
      const anchor = hub.landmarks[0];
      const h = hashString(`city:${cityHit.name}:${norm}`);
      const isExactCity = cityHit.aliases.includes(norm) || normalizePlace(cityHit.name) === norm;
      const dx = isExactCity ? 0 : ((h % 100) / 100 - 0.5) * 0.035;
      const dy = isExactCity ? 0 : (((h >> 6) % 100) / 100 - 0.5) * 0.025;
      return {
        label: isExactCity ? cityHit.name : raw,
        lat: Number((cityHit.lat + dy).toFixed(5)),
        lng: Number((cityHit.lng + dx).toFixed(5)),
        x: !isNeutral && cityHit.hubId === city.id ? anchor.x : Math.round(240 + (h % 520)),
        y: !isNeutral && cityHit.hubId === city.id ? anchor.y : Math.round(140 + ((h >> 5) % 280)),
        matched: true,
        resolvedCityId: cityHit.hubId,
        resolvedCityName: cityHit.name,
        state: cityHit.state,
      };
    }

    // 5. Partial active city landmark
    const partialLocal = city.landmarks.find((l) => {
      const ln = normalizePlace(l.name);
      const dn = normalizePlace(l.district);
      const firstWord = ln.split(' ')[0];
      return (
        ln.includes(norm) ||
        dn.includes(norm) ||
        (firstWord.length >= 4 && norm.includes(firstWord))
      );
    });
    if (partialLocal && norm.length >= 3) {
      return {
        label: raw,
        lat: partialLocal.lat,
        lng: partialLocal.lng,
        x: partialLocal.x,
        y: partialLocal.y,
        matched: true,
        resolvedCityId: city.id,
        resolvedCityName: city.name,
        state: city.state,
      };
    }

    // 6. Partial landmark in another city (specific names >= 5 chars)
    if (norm.length >= 5) {
      for (const c of CITIES) {
        const hit = c.landmarks.find((l) => normalizePlace(l.name).includes(norm));
        if (hit) {
          return {
            label: hit.name,
            lat: hit.lat,
            lng: hit.lng,
            x: hit.x,
            y: hit.y,
            matched: true,
            resolvedCityId: c.id,
            resolvedCityName: c.name,
            state: c.state,
          };
        }
      }
    }

    // 7. Free-text street / address anchored near active city or supplied anchor (never silent Wuppertal when neutral!)
    const base = city.landmarks[0] ?? anchorLatLng ?? { lat: 0, lng: 0 };
    const h = hashString(`${isNeutral ? 'global' : city.id}:${norm || raw}`);
    const dx = ((h % 100) / 100 - 0.5) * 0.08;
    const dy = (((h >> 7) % 100) / 100 - 0.5) * 0.055;
    const x = Math.round(140 + ((h % 720) || 180));
    const y = Math.round(110 + (((h >> 5) % 340) || 160));
    return {
      label: raw,
      lat: Number((base.lat + dy).toFixed(5)),
      lng: Number((base.lng + dx).toFixed(5)),
      x,
      y,
      matched: false,
      resolvedCityId: isNeutral ? null : city.id,
      resolvedCityName: isNeutral ? '' : city.name,
      state: isNeutral ? undefined : city.state,
    };
  }

  const fb: Landmark | undefined =
    city.landmarks.find((l) => l.id === fallbackId) ?? city.landmarks[0];
  if (!fb) {
    return {
      label: '',
      lat: anchorLatLng?.lat ?? 0,
      lng: anchorLatLng?.lng ?? 0,
      x: 280,
      y: 280,
      matched: false,
      resolvedCityId: null,
      resolvedCityName: '',
    };
  }
  return {
    label: fb.name,
    lat: fb.lat,
    lng: fb.lng,
    x: fb.x,
    y: fb.y,
    matched: true,
    resolvedCityId: city.id,
    resolvedCityName: city.name,
    state: city.state,
  };
}
export interface RouteEstimate {
  from: ResolvedPoint;
  to: ResolvedPoint;
  distanceKm: number;
  durationMin: number;
  isIntercity: boolean;
  mapCityId: CityId;
}

export function computeRouteEstimate(
  city: CityConfig,
  pickupText: string,
  dropoffText: string
): RouteEstimate {
  const from = resolveLandmarkOrCoords(city, pickupText, city.defaultPickupId);
  const to = resolveLandmarkOrCoords(city, dropoffText, city.defaultDropoffId);

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const straightKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const samePoint = normalizePlace(from.label) === normalizePlace(to.label);
  const roadFactor = straightKm > 80 ? 1.2 : 1.24;
  const distanceKm = samePoint ? 1.2 : Math.max(1.4, Number((straightKm * roadFactor).toFixed(1)));

  const isIntercity =
    !samePoint &&
    (straightKm >= 18 || (from.resolvedCityId !== to.resolvedCityId && straightKm >= 12));

  const avgSpeedKmh =
    distanceKm > 120
      ? 108
      : distanceKm > 45
        ? 88
        : distanceKm > 25
          ? 64
          : distanceKm > 15
            ? 50
            : distanceKm > 6
              ? 32
              : 26;
  const durationMin = Math.max(5, Math.round((distanceKm / avgSpeedKmh) * 60 + 2));
  const mapCityId = !isIntercity && from.resolvedCityId ? from.resolvedCityId : city.id;

  return { from, to, distanceKm, durationMin, isIntercity, mapCityId };
}

export interface WorldwideRouteEstimate {
  ready: boolean;
  from: ResolvedPoint;
  to: ResolvedPoint;
  distanceKm: number;
  durationMin: number;
  isIntercity: boolean;
  mapMode: 'neutral' | 'local' | 'germany' | 'world';
  mapCityId: CityId | null;
}

export function computeWorldwideRouteEstimate(
  city: CityConfig | null,
  pickupText: string,
  dropoffText: string,
  overrides?: {
    pickupLatLng?: { lat: number; lng: number };
    dropoffLatLng?: { lat: number; lng: number };
    anchorLatLng?: { lat: number; lng: number } | null;
  }
): WorldwideRouteEstimate {
  const rawPickup = pickupText.trim();
  const rawDropoff = dropoffText.trim();
  const baseCity = city ?? NEUTRAL_CITY;

  if (!rawPickup || !rawDropoff) {
    const emptyPoint: ResolvedPoint = {
      label: rawPickup,
      lat: overrides?.anchorLatLng?.lat ?? 0,
      lng: overrides?.anchorLatLng?.lng ?? 0,
      x: 280,
      y: 280,
      matched: false,
      resolvedCityId: null,
      resolvedCityName: '',
    };
    return {
      ready: false,
      from: emptyPoint,
      to: { ...emptyPoint, label: rawDropoff, x: 700, y: 240 },
      distanceKm: 0,
      durationMin: 0,
      isIntercity: false,
      mapMode: 'neutral',
      mapCityId: null,
    };
  }

  let from = resolveLandmarkOrCoords(baseCity, rawPickup, '', overrides?.anchorLatLng);
  let to = resolveLandmarkOrCoords(
    baseCity,
    rawDropoff,
    '',
    from.matched ? { lat: from.lat, lng: from.lng } : overrides?.anchorLatLng
  );

  // If pickup was arbitrary free-text and dropoff matched a real city, anchor pickup near dropoff (not 0,0)
  if (!from.matched && to.matched && !overrides?.pickupLatLng && !overrides?.anchorLatLng) {
    from = resolveLandmarkOrCoords(NEUTRAL_CITY, rawPickup, '', { lat: to.lat, lng: to.lng });
  }

  if (overrides?.pickupLatLng) {
    from = {
      ...from,
      lat: overrides.pickupLatLng.lat,
      lng: overrides.pickupLatLng.lng,
      matched: true,
    };
  }
  if (overrides?.dropoffLatLng) {
    to = {
      ...to,
      lat: overrides.dropoffLatLng.lat,
      lng: overrides.dropoffLatLng.lng,
      matched: true,
    };
  }

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const straightKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const samePoint = normalizePlace(from.label) === normalizePlace(to.label);
  const roadFactor = straightKm > 800 ? 1.15 : straightKm > 80 ? 1.2 : 1.24;
  const distanceKm = samePoint ? 1.2 : Math.max(1.4, Number((straightKm * roadFactor).toFixed(1)));

  const isIntercity =
    !samePoint &&
    (straightKm >= 18 ||
      (from.resolvedCityId !== to.resolvedCityId && straightKm >= 12) ||
      (Boolean(from.resolvedCityName) &&
        Boolean(to.resolvedCityName) &&
        normalizePlace(from.resolvedCityName) !== normalizePlace(to.resolvedCityName) &&
        straightKm >= 10));

  const avgSpeedKmh =
    distanceKm > 120
      ? 108
      : distanceKm > 45
        ? 88
        : distanceKm > 25
          ? 64
          : distanceKm > 15
            ? 50
            : distanceKm > 6
              ? 32
              : 26;
  const durationMin = Math.max(5, Math.round((distanceKm / avgSpeedKmh) * 60 + 2));

  let mapMode: 'local' | 'germany' | 'world' = 'local';
  if (isIntercity) {
    const bothDach =
      isInsideDachBounds(from.lat, from.lng) && isInsideDachBounds(to.lat, to.lng);
    mapMode = bothDach ? 'germany' : 'world';
  }

  const mapCityId: CityId | null =
    mapMode === 'local'
      ? from.resolvedCityId ?? to.resolvedCityId ?? (city ? city.id : null)
      : null;

  return {
    ready: true,
    from,
    to,
    distanceKm,
    durationMin,
    isIntercity,
    mapMode,
    mapCityId,
  };
}

export function computeTierFare(
  city: CityConfig,
  tier: VehicleTier,
  distanceKm: number,
  durationMin: number
): number {
  const baseKm = Math.min(distanceKm, 80);
  const extraKm = Math.max(0, distanceKm - 80);
  const distCost = baseKm * tier.perKm + extraKm * tier.perKm * 0.85;
  const raw = (tier.baseFare + distCost + durationMin * tier.perMin) * city.rateMultiplier;
  return Number(Math.max(tier.minFare * city.rateMultiplier, raw).toFixed(2));
}

export interface NationwideSuggestion {
  id: string;
  label: string;
  subtitle: string;
  kind: 'landmark' | 'city' | 'plz';
}

export function searchNationwideSuggestions(
  activeCity: CityConfig,
  query: string
): NationwideSuggestion[] {
  const raw = query.trim();
  const norm = normalizePlace(raw);
  const out: NationwideSuggestion[] = [];
  const seen = new Set<string>();

  const push = (item: NationwideSuggestion) => {
    const key = normalizePlace(item.label);
    if (seen.has(key) || out.length >= 6) return;
    seen.add(key);
    out.push(item);
  };

  if (!norm) {
    activeCity.landmarks.slice(0, 4).forEach((lm) =>
      push({ id: lm.id, label: lm.name, subtitle: lm.district, kind: 'landmark' })
    );
    CITIES.filter((c) => c.country === 'DE' && c.id !== activeCity.id)
      .slice(0, 2)
      .forEach((c) =>
        push({ id: `hub-${c.id}`, label: c.name, subtitle: `${c.state} · PLZ ${c.plzPrefix}xxx`, kind: 'city' })
      );
    return out;
  }

  const plz = lookupGermanPlz(raw);
  if (plz) {
    push({
      id: `plz-${plz.plz}`,
      label: raw,
      subtitle: `${plz.regionHint} · ${plz.state}`,
      kind: 'plz',
    });
  }

  // Active city landmarks
  activeCity.landmarks
    .filter((l) => normalizePlace(l.name).includes(norm) || normalizePlace(l.district).includes(norm))
    .forEach((l) => push({ id: l.id, label: l.name, subtitle: `${l.district} · ${activeCity.name}`, kind: 'landmark' }));

  // Nationwide German cities (prefix first, then substring)
  GERMAN_CITY_COORDS.filter(
    (g) => normalizePlace(g.name).startsWith(norm) || g.aliases.some((a) => a.startsWith(norm))
  ).forEach((g) => push({ id: `city-${g.name}`, label: g.name, subtitle: g.state, kind: 'city' }));

  GERMAN_CITY_COORDS.filter(
    (g) => normalizePlace(g.name).includes(norm) || g.aliases.some((a) => a.includes(norm))
  ).forEach((g) => push({ id: `city-s-${g.name}`, label: g.name, subtitle: g.state, kind: 'city' }));

  // Landmarks in other cities
  for (const c of CITIES) {
    if (c.id === activeCity.id) continue;
    for (const l of c.landmarks) {
      if (normalizePlace(l.name).includes(norm)) {
        push({ id: l.id, label: l.name, subtitle: `${c.name} · ${c.state}`, kind: 'landmark' });
      }
    }
  }

  return out;
}

export function searchWorldwideSuggestions(
  activeCity: CityConfig | null,
  query: string
): NationwideSuggestion[] {
  const raw = query.trim();
  const normWorld = normalizeWorldQuery(raw);
  const norm = normalizePlace(raw);
  const out: NationwideSuggestion[] = [];
  const seen = new Set<string>();

  const push = (item: NationwideSuggestion) => {
    const key = normalizeWorldQuery(item.label) || item.label.toLowerCase();
    if (seen.has(key) || out.length >= 6) return;
    seen.add(key);
    out.push(item);
  };

  // Strictly neutral startup: return nothing when query is empty and no city is saved/selected
  if (!normWorld && !norm) {
    if (!activeCity || activeCity.landmarks.length === 0) return [];
    activeCity.landmarks.slice(0, 5).forEach((lm) =>
      push({ id: lm.id, label: lm.name, subtitle: lm.district, kind: 'landmark' })
    );
    return out;
  }

  // Worldwide cities first (prefix then substring)
  const worldHit = findWorldCity(raw);
  WORLD_CITIES.filter(
    (wc) =>
      normalizeWorldQuery(wc.name).startsWith(normWorld) ||
      wc.aliases.some((a) => normalizeWorldQuery(a).startsWith(normWorld))
  ).forEach((wc) =>
    push({ id: `wc-${wc.name}`, label: `${wc.name}, ${wc.country}`, subtitle: wc.country, kind: 'city' })
  );

  WORLD_CITIES.filter(
    (wc) =>
      normalizeWorldQuery(wc.name).includes(normWorld) ||
      wc.aliases.some((a) => normalizeWorldQuery(a).includes(normWorld))
  ).forEach((wc) =>
    push({ id: `wcs-${wc.name}`, label: `${wc.name}, ${wc.country}`, subtitle: wc.country, kind: 'city' })
  );

  // Active city landmarks
  if (activeCity && norm) {
    activeCity.landmarks
      .filter((l) => normalizePlace(l.name).includes(norm) || normalizePlace(l.district).includes(norm))
      .forEach((l) => push({ id: l.id, label: l.name, subtitle: `${l.district} · ${activeCity.name}`, kind: 'landmark' }));
  }

  // German PLZ only if query didn't match a non-German world city
  if (!worldHit || worldHit.countryCode === 'DE') {
    const plz = lookupGermanPlz(raw);
    if (plz) {
      push({
        id: `plz-${plz.plz}`,
        label: raw,
        subtitle: `${plz.regionHint} · ${plz.state}`,
        kind: 'plz',
      });
    }
  }

  // Regional hub cities
  if (norm) {
    GERMAN_CITY_COORDS.filter(
      (g) => normalizePlace(g.name).startsWith(norm) || g.aliases.some((a) => a.startsWith(norm))
    ).forEach((g) => push({ id: `city-${g.name}`, label: g.name, subtitle: g.state, kind: 'city' }));
  }

  return out;
}

export const HERO_SEDAN_IMAGE = '/src/assets/images/hero_vip_black_sedan_1797576665340.jpg';
