// Generic classmates (background extras). Not principal characters: they reuse the approved kid rig
// but must never carry Mithu's story identifiers (blue pen + tea stain) and must not read as his clones.
import {CharacterDef, HairStyle} from './types';
import {MITHU, SUMON} from './cast';

const strip = (d: CharacterDef): CharacterDef => ({
  ...d,
  outfits: Object.fromEntries(Object.entries(d.outfits).map(([k, o]) => [k, {...o, pen: false, teaStain: false}])),
});

const kid = (base: CharacterDef, id: string, skin: string, hair: HairStyle, heightCm: number, build: number, extra: Partial<CharacterDef> = {}): CharacterDef =>
  strip({...base, id, nameBn: 'সহপাঠী', nameEn: 'Classmate', skin, hair, heightCm, build, tiredEyes: 0, blistersRightHand: false, ...extra});

/** Six distinct classmates: varied skin, hair, hair colour, height, build, one with glasses. */
export const EXTRA_POOL: CharacterDef[] = [
  kid(SUMON, 'kid_a', '#9c6844', 'boyNeat', 138, 0.95, {hairColor: '#241914', heads: 5.2}),
  kid(MITHU, 'kid_b', '#c9946a', 'boyNeat', 147, 1.05, {hairColor: '#2c201a', glasses: true}),
  kid(SUMON, 'kid_c', '#7f5236', 'boyMessy', 143, 1.1, {hairColor: '#120d0b', heads: 5.6}),
  kid(MITHU, 'kid_d', '#b88a62', 'boyNeat', 150, 0.92, {hairColor: '#3a2a20'}),
  kid(SUMON, 'kid_e', '#a8734d', 'boyMessy', 136, 1.0, {hairColor: '#1a1210', heads: 5.0}),
  kid(MITHU, 'kid_f', '#8d5d3d', 'boyNeat', 145, 1.12, {hairColor: '#211814'}),
];
export const noBagDef = (d: CharacterDef): CharacterDef => ({...d, outfits: {...d.outfits, school: {...d.outfits.school, bag: undefined}}});
export const EXTRA_NOBAG = EXTRA_POOL.map(noBagDef);

// ---- Adult tea-stall regulars (background crowd; archetypes from the narration: driver, helper, trader, rickshaw-puller).
import {CUSTOMER_A, CUSTOMER_B, HASHEM} from './cast';
export const TRADER: CharacterDef = {
  ...HASHEM, id: 'trader', nameBn: 'ব্যবসায়ী', nameEn: 'Bazaar trader', shortBn: undefined, heightCm: 166, build: 1.18, skin: '#9a6a48',
  hair: 'manBalding', hairColor: '#2a221d', beard: undefined, ageLines: 0.4, moustache: true,
  outfits: {shop: {...HASHEM.outfits.shop, topColor: '#d9d2bf', bottomColor: '#5a4a3a', bottomPatternColor: '#3a2e24', gamchha: undefined}},
};
export const RICKSHAW_PULLER: CharacterDef = {
  ...CUSTOMER_B, id: 'rickshaw', nameBn: 'রিকশাওয়ালা', nameEn: 'Rickshaw-puller', shortBn: undefined, heightCm: 158, build: 0.82, skin: '#7a4c30',
  hair: 'manSidePart', hairColor: '#1a1412', ageLines: 0.35,
  outfits: {work: {...CUSTOMER_B.outfits.work, top: 'tshirt', topColor: '#d8d4c6', bottom: 'lungi', bottomColor: '#3e6a4a', bottomPattern: 'check', bottomPatternColor: '#244030', gamchha: '#b8433a', footwear: 'barefoot'}},
};
export const DRIVER_2: CharacterDef = {
  ...CUSTOMER_A, id: 'driver2', nameEn: 'Driver (regular)', heightCm: 170, build: 1.2, skin: '#a06c48', hair: 'manWavy', moustache: false, beard: 'stubble',
  outfits: {work: {...CUSTOMER_A.outfits.work, topColor: '#5a6f8a', topPattern: 'none', bottom: 'trousers', bottomColor: '#4a4238'}},
};
export const HELPER_2: CharacterDef = {
  ...CUSTOMER_B, id: 'helper2', nameEn: 'Helper (regular)', heightCm: 156, build: 0.86, skin: '#b07c56',
  outfits: {work: {...CUSTOMER_B.outfits.work, topColor: '#3f6e8c', gamchha: undefined}},
};
export const STALL_CROWD: CharacterDef[] = [CUSTOMER_A, TRADER, CUSTOMER_B, RICKSHAW_PULLER, DRIVER_2, HELPER_2];
