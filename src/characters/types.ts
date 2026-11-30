export type HairStyle =
  | 'boyMessy'
  | 'boyNeat'
  | 'manSidePart'
  | 'manBalding'
  | 'manWavy'
  | 'youngMan'
  | 'oldShort'
  | 'womanBun'
  | 'womanBunLow'
  | 'girlPigtails';

export type TopKind = 'shirt' | 'blouseSari' | 'fotua' | 'frock' | 'tshirt';
export type BottomKind = 'trousers' | 'sari' | 'lungi' | 'frock';
export type Footwear = 'shoes' | 'sandals' | 'rubberSandals' | 'barefoot';

export type Outfit = {
  id: string;
  label: string;
  top: TopKind;
  topColor: string;
  topPattern?: 'check' | 'stripe' | 'dots' | 'none';
  topPatternColor?: string;
  sleeve: 'half' | 'full' | 'rolled' | 'short';
  collar?: boolean;
  pocket?: boolean;
  pen?: boolean; // blue pen in the shirt pocket (Mithu)
  teaStain?: boolean; // small yellow tea stain beside the pocket (Mithu)
  bottom: BottomKind;
  bottomColor: string;
  bottomPattern?: 'check' | 'stripe' | 'none';
  bottomPatternColor?: string;
  sariBorder?: string; // border (পাড়) colour
  anchal?: 'shoulder' | 'tucked' | 'head';
  blouseColor?: string;
  footwear: Footwear;
  footwearColor: string;
  gamchha?: string; // colour of a gamchha over the shoulder
  bag?: string; // school backpack colour
  belt?: string;
};

export type CharacterDef = {
  id: string;
  nameBn: string;
  nameEn: string;
  shortBn?: string;
  heightCm: number;
  heads: number; // head-heights tall
  build: number; // 0.8 thin .. 1.2 sturdy
  sex: 'm' | 'f';
  skin: string;
  hair: HairStyle;
  hairColor: string;
  eyeColor: string;
  browWeight: number;
  glasses?: boolean;
  moustache?: boolean;
  beard?: 'stubble' | 'shortGrey';
  ageLines?: number; // 0..1
  tiredEyes?: number; // 0..1 under-eye shadow
  blistersRightHand?: boolean;
  outfits: Record<string, Outfit>;
  defaultOutfit: string;
  notes: string[];
};
