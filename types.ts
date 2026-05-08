
export enum GameState {
  MENU = 'MENU',
  DIFFICULTY_SELECT = 'DIFFICULTY_SELECT',
  PLAYING = 'PLAYING',
  SHOP = 'SHOP',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY',
  RANKING = 'RANKING',
  HERO = 'HERO',
  BATTLE_PASS = 'BATTLE_PASS'
}

export type DifficultyLevel = 'easy' | 'normal' | 'hard';

export interface PlayerStats {
  level: number;
  xp: number;
  coins: number;
  gems: number;
  highScore: number;
  skin: string;
  unlockedSkins: string[];
  skills: string[];
  battlePassXP: number;
  battlePassLevel: number;
  hasPremiumPass: boolean;
  unlockedRewards: string[]; 
  isFirstTime: boolean;
}

export type MissionType = 'COINS' | 'GEMS' | 'SCORE' | 'OBSTACLES';

export interface Mission {
  id: string;
  title: string;
  description: string;
  reward: number;
  target: number;
  current: number;
  type: MissionType;
  completed: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  currency: 'coins' | 'gems';
  image: string;
  category: 'skin' | 'boost' | 'skill';
  description?: string;
  color?: string;
  glow?: string;
  icon?: string;
}
