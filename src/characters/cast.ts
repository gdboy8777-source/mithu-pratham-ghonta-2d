import {CharacterDef} from './types';
import {PALETTE} from '../design/tokens';

// Locked character designs. Changing any value here after approval requires renewed approval.

export const MITHU: CharacterDef = {
  id: 'mithu',
  nameBn: 'মিঠু',
  nameEn: 'Mithu',
  heightCm: 142,
  heads: 5.4,
  build: 0.86,
  sex: 'm',
  skin: '#b07a52',
  hair: 'boyMessy',
  hairColor: '#1c1412',
  eyeColor: '#3a2416',
  browWeight: 1,
  tiredEyes: 0.35,
  blistersRightHand: false,
  defaultOutfit: 'school',
  outfits: {
    school: {
      id: 'school', label: 'School uniform', top: 'shirt', topColor: PALETTE.schoolWhite, sleeve: 'half',
      collar: true, pocket: true, pen: true, teaStain: true,
      bottom: 'trousers', bottomColor: PALETTE.navy, footwear: 'shoes', footwearColor: '#22201f', bag: '#3c5a73', belt: '#2a2220',
    },
    shop: {
      id: 'shop', label: 'Stall / home clothes', top: 'shirt', topColor: '#b9a36a', topPattern: 'check', topPatternColor: '#8f7a45',
      sleeve: 'half', collar: true, pocket: true, pen: true, teaStain: false,
      bottom: 'trousers', bottomColor: '#5b4a3a', footwear: 'rubberSandals', footwearColor: '#3b5f8a',
    },
    clean: {
      id: 'clean', label: 'Clean white shirt (return to school)', top: 'shirt', topColor: '#fbfaf6', sleeve: 'half',
      collar: true, pocket: true, pen: true, teaStain: false,
      bottom: 'trousers', bottomColor: PALETTE.navy, footwear: 'shoes', footwearColor: '#22201f', bag: '#3c5a73', belt: '#2a2220',
    },
  },
  notes: [
    'Class Six, around 11–12. Thin and small; shoulders slightly forward from work.',
    'Blue pen always in the left chest pocket; small yellow tea stain beside the pocket (school shirt).',
    'Blisters on the index and middle fingers of the RIGHT hand (rain sequence onward; then a faint scar).',
    'Same old black shoes all film. In the finale the laces are properly tied.',
  ],
};

export const REHANA: CharacterDef = {
  id: 'rehana', shortBn: 'রেহানা', nameBn: 'রেহানা খালা', nameEn: 'Rehana Khala (mother)', heightCm: 152, heads: 6.3, build: 0.95, sex: 'f',
  skin: '#a8714a', hair: 'womanBunLow', hairColor: '#1a1311', eyeColor: '#2e1d12', browWeight: 0.8, tiredEyes: 0.45, ageLines: 0.12,
  defaultOutfit: 'work',
  outfits: {
    work: {
      id: 'work', label: 'Work sari, anchal tucked', top: 'blouseSari', topColor: '#7f97a8', topPattern: 'check', topPatternColor: '#6a8192',
      sleeve: 'short', bottom: 'sari', bottomColor: '#7f97a8', bottomPattern: 'check', bottomPatternColor: '#6a8192', sariBorder: '#7b2430',
      anchal: 'tucked', blouseColor: '#7b2430', footwear: 'sandals', footwearColor: '#5a3b2a',
    },
    meeting: {
      id: 'meeting', label: 'Same sari, anchal over shoulder (parent meeting)', top: 'blouseSari', topColor: '#7f97a8', topPattern: 'check',
      topPatternColor: '#6a8192', sleeve: 'short', bottom: 'sari', bottomColor: '#7f97a8', bottomPattern: 'check',
      bottomPatternColor: '#6a8192', sariBorder: '#7b2430', anchal: 'shoulder', blouseColor: '#7b2430', footwear: 'sandals',
      footwearColor: '#5a3b2a',
    },
  },
  notes: [
    '35–45. Gentle face, tiredness under the eyes; dignified, never a caricature of helplessness.',
    'Faded blue-grey cotton check sari with a thin maroon border and a maroon blouse. Anchal tucked at the waist while working.',
    'Old leather sandals (replaced by a NEW pair at the end).',
  ],
};

export const MOU: CharacterDef = {
  id: 'mou', nameBn: 'মৌ', nameEn: 'Mou (sister)', heightCm: 112, heads: 4.4, build: 0.9, sex: 'f', skin: '#b9845c',
  hair: 'girlPigtails', hairColor: '#1d1512', eyeColor: '#3a2416', browWeight: 0.7, defaultOutfit: 'home',
  outfits: {
    home: {
      id: 'home', label: 'Home frock', top: 'frock', topColor: '#e3b23c', topPattern: 'dots', topPatternColor: '#c4572e', sleeve: 'short',
      bottom: 'frock', bottomColor: '#e3b23c', footwear: 'barefoot', footwearColor: '#000',
    },
  },
  notes: ['5–7 years old. Yellow cotton frock with small rust dots; two small pigtails with red bands.', 'Fever scenes: under a kantha quilt, half-open eyes; no exaggerated shivering.'],
};

export const CLASS_SIR: CharacterDef = {
  id: 'class_sir', nameBn: 'স্যার', nameEn: 'Class teacher (Sir)', heightCm: 168, heads: 6.5, build: 1.0, sex: 'm', skin: '#9c6844',
  hair: 'manSidePart', hairColor: '#191311', eyeColor: '#2a1a10', browWeight: 1.25, moustache: true, ageLines: 0.3, defaultOutfit: 'formal',
  outfits: {
    formal: {
      id: 'formal', label: 'Formal shirt', top: 'shirt', topColor: '#9fb6cf', sleeve: 'full', collar: true, pocket: true,
      bottom: 'trousers', bottomColor: '#3a3633', footwear: 'shoes', footwearColor: '#4a2e1f', belt: '#2a1d16',
    },
  },
  notes: ['35–50. Light-blue full-sleeve shirt, dark grey trousers, brown shoes, neat moustache.', 'Strict but not a villain: controlled frown; softens after the tea-stall visit. Holds register, chalk, red/black pens.'],
};

export const HEAD_SIR: CharacterDef = {
  id: 'head_sir', nameBn: 'হেডস্যার', nameEn: 'Head teacher', heightCm: 166, heads: 6.4, build: 1.08, sex: 'm', skin: '#a77653',
  hair: 'manBalding', hairColor: '#8d8a86', eyeColor: '#2a1a10', browWeight: 1.0, glasses: true, moustache: true, ageLines: 0.7,
  defaultOutfit: 'formal',
  outfits: {
    formal: {
      id: 'formal', label: 'Cream full-sleeve shirt', top: 'shirt', topColor: '#ece3cf', sleeve: 'full', collar: true, pocket: true,
      bottom: 'trousers', bottomColor: '#2f2c2a', footwear: 'shoes', footwearColor: '#2b1d16', belt: '#1f1714',
    },
  },
  notes: ['Older and greyer than the class teacher; balding with grey sides; rectangular spectacles (removed and placed on the table in the meeting).'],
};

export const TEACHER2: CharacterDef = {
  id: 'teacher2', shortBn: '২য় শিক্ষক', nameBn: 'দ্বিতীয় শিক্ষক', nameEn: 'Second teacher', heightCm: 170, heads: 6.6, build: 0.95, sex: 'm', skin: '#8f5f3f',
  hair: 'manWavy', hairColor: '#17110f', eyeColor: '#2a1a10', browWeight: 1.1, defaultOutfit: 'formal',
  outfits: {
    formal: {
      id: 'formal', label: 'Olive half-sleeve shirt', top: 'shirt', topColor: '#a4a27a', topPattern: 'stripe', topPatternColor: '#8e8c64',
      sleeve: 'half', collar: true, pocket: true, bottom: 'trousers', bottomColor: '#4a4036', footwear: 'sandals', footwearColor: '#3b2a1e',
    },
  },
  notes: ['30–45, clean-shaven, wavy hair; olive pinstripe half-sleeve shirt; holds papers. Clearly different face/hair from the class teacher.'],
};

export const NAIM: CharacterDef = {
  id: 'naim', nameBn: 'নাঈম', nameEn: 'Naim', heightCm: 165, heads: 6.5, build: 0.92, sex: 'm', skin: '#a06a45', hair: 'youngMan',
  hairColor: '#15100e', eyeColor: '#2a1a10', browWeight: 1.0, beard: 'stubble', defaultOutfit: 'work',
  outfits: {
    work: {
      id: 'work', label: 'Muted work clothes', top: 'tshirt', topColor: '#6f8a6a', sleeve: 'half', bottom: 'trousers',
      bottomColor: '#55585c', footwear: 'rubberSandals', footwearColor: '#2f2f2f', gamchha: '#b8433a',
    },
  },
  notes: ['20–25. Muted green tee, grey trousers, red check gamchha on the shoulder. A wage-earning worker, careful with the kettle at first.'],
};

export const HASHEM: CharacterDef = {
  id: 'hashem', shortBn: 'হাসেম চাচা', nameBn: 'হাসেম চাচা', nameEn: 'Hashem Chacha (grocer)', heightCm: 163, heads: 6.3, build: 1.12, sex: 'm', skin: '#93613f',
  hair: 'oldShort', hairColor: '#b9b5ae', eyeColor: '#2a1a10', browWeight: 1.0, beard: 'shortGrey', ageLines: 0.8, defaultOutfit: 'shop',
  outfits: {
    shop: {
      id: 'shop', label: 'Fotua + check lungi', top: 'fotua', topColor: '#e8dcc0', sleeve: 'half', bottom: 'lungi', bottomColor: '#3e5c7a',
      bottomPattern: 'check', bottomPatternColor: '#22374d', footwear: 'sandals', footwearColor: '#4a3020', gamchha: '#4e7d5b',
    },
  },
  notes: ['55–65. Cream fotua, blue check lungi, green gamchha, short grey beard. Palm-open gestures when he explains the work arrangement.'],
};

export const SUMON: CharacterDef = {
  id: 'sumon', nameBn: 'সুমন', nameEn: 'Sumon', heightCm: 140, heads: 5.4, build: 0.82, sex: 'm', skin: '#b58058', hair: 'boyNeat',
  hairColor: '#1a1311', eyeColor: '#3a2416', browWeight: 0.9, defaultOutfit: 'school',
  outfits: {
    school: {
      id: 'school', label: 'School uniform (slightly oversized)', top: 'shirt', topColor: '#f1eee6', sleeve: 'half', collar: true,
      pocket: true, bottom: 'trousers', bottomColor: PALETTE.navy, footwear: 'sandals', footwearColor: '#3a2a20', bag: '#7a3b32',
    },
  },
  notes: ['New Class Seven boy. Neatly combed hair, oversized shirt, maroon bag; grips the strap, eyes down. No invented backstory.'],
};

export const NARRATOR_MOTHER: CharacterDef = {
  id: 'narrator_mother', shortBn: 'আম্মা', nameBn: 'আম্মা (বর্ণনাকারীর মা)', nameEn: "Narrator's mother", heightCm: 155, heads: 6.3, build: 1.0, sex: 'f',
  skin: '#b07c56', hair: 'womanBun', hairColor: '#1b1412', eyeColor: '#2e1d12', browWeight: 0.8, ageLines: 0.05, defaultOutfit: 'home',
  outfits: {
    home: {
      id: 'home', label: 'Printed cotton sari', top: 'blouseSari', topColor: '#2f7c7a', topPattern: 'dots', topPatternColor: '#e6d6a8',
      sleeve: 'short', bottom: 'sari', bottomColor: '#2f7c7a', bottomPattern: 'none', sariBorder: '#c8962e', anchal: 'shoulder',
      blouseColor: '#c8962e', footwear: 'sandals', footwearColor: '#6a4a33',
    },
  },
  notes: ['Teal printed cotton sari with a mustard border. Warm, slightly more settled than Rehana. Seen only in Shot 15.'],
};

export const CUSTOMER_A: CharacterDef = {
  id: 'customer_a', shortBn: 'ড্রাইভার', nameBn: 'ড্রাইভার (খদ্দের)', nameEn: 'Customer A — bus driver', heightCm: 167, heads: 6.4, build: 1.1, sex: 'm',
  skin: '#8a5a3a', hair: 'manSidePart', hairColor: '#16110f', eyeColor: '#2a1a10', browWeight: 1.2, moustache: true, defaultOutfit: 'work',
  outfits: {
    work: {
      id: 'work', label: 'Striped shirt + lungi', top: 'shirt', topColor: '#c9c3b3', topPattern: 'stripe', topPatternColor: '#7d6f5a',
      sleeve: 'rolled', collar: true, pocket: true, bottom: 'lungi', bottomColor: '#5a3f5e', bottomPattern: 'check', bottomPatternColor: '#3c2a40',
      footwear: 'rubberSandals', footwearColor: '#333',
    },
  },
  notes: ['Orders "এক কাপ লাল চা".'],
};

export const CUSTOMER_B: CharacterDef = {
  id: 'customer_b', shortBn: 'হেলপার', nameBn: 'হেলপার (খদ্দের)', nameEn: 'Customer B — bus helper', heightCm: 160, heads: 6.4, build: 0.88, sex: 'm',
  skin: '#a36d47', hair: 'youngMan', hairColor: '#15100e', eyeColor: '#2a1a10', browWeight: 1.0, defaultOutfit: 'work',
  outfits: {
    work: {
      id: 'work', label: 'Tee + trousers + head gamchha', top: 'tshirt', topColor: '#c0583f', sleeve: 'half', bottom: 'trousers',
      bottomColor: '#3d4652', footwear: 'rubberSandals', footwearColor: '#2a2a2a', gamchha: '#d9c25a',
    },
  },
  notes: ['Wants his tea "চিনি ছাড়া".'],
};

export const CAST: Record<string, CharacterDef> = {
  mithu: MITHU, rehana: REHANA, mou: MOU, class_sir: CLASS_SIR, head_sir: HEAD_SIR, teacher2: TEACHER2, naim: NAIM, hashem: HASHEM,
  sumon: SUMON, narrator_mother: NARRATOR_MOTHER, customer_a: CUSTOMER_A, customer_b: CUSTOMER_B,
};
