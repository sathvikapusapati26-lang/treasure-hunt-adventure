export type LevelId = 1 | 2 | 3 | 4 | 5;

export type Biome = 'ocean' | 'forest' | 'cave' | 'temple' | 'vault';

export type PuzzleType =
  | 'map_drag'
  | 'riddle'
  | 'forest_symbols'
  | 'cave_numbers'
  | 'temple_cipher'
  | 'vault_chest';

export type ItemIconId =
  | 'compass'
  | 'map_a'
  | 'map_b'
  | 'key'
  | 'emerald'
  | 'gate_key'
  | 'diary'
  | 'crystal'
  | 'coin'
  | 'ring'
  | 'sundial'
  | 'star_stone'
  | 'starlight_relic'
  | 'letter';

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  journalNote: string;
  icon: ItemIconId;
  rarity: 'relic' | 'coin' | 'clue' | 'crafted';
  levelFound: LevelId;
}

export interface CombineRecipe {
  id: string;
  itemA: string;
  itemB: string;
  resultId: string;
  message: string;
}

export interface LevelHotspot {
  id: string;
  label: string;
  x: number; // % 0..100
  y: number; // % 0..100
  kind: 'item' | 'puzzle' | 'note';
  itemId?: string;
  puzzleId?: PuzzleType;
  requiresItem?: string;
  requiresPuzzle?: PuzzleType;
  noteTitle?: string;
  noteText?: string;
}

export interface AdventureLevel {
  id: LevelId;
  title: string;
  subtitle: string;
  biome: Biome;
  image: string;
  mapX: number; // position on interactive treasure map %
  mapY: number;
  storyIntro: string;
  hint: string;
  objectiveSummary: string;
  requiredPuzzle: PuzzleType;
  hotspots: LevelHotspot[];
}

export interface AdventureAudioSettings {
  muted: boolean;
  ambienceVolume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface AdventureSave {
  started: boolean;
  currentLevel: LevelId;
  unlockedLevel: LevelId;
  inventory: string[];
  collectedCoins: number;
  solvedPuzzles: PuzzleType[];
  examinedSpots: string[];
  usedRecipes: string[];
  hintsUsed: number;
  treasureOpened: boolean;
  playerX: number;
  playerY: number;
  updatedAt: number;
}
