export enum GameState {
  MENU = 'MENU',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  VICTORY = 'VICTORY',
  DEFEAT = 'DEFEAT',
  API_KEY_ERROR = 'API_KEY_ERROR'
}

export enum GameMode {
  STORY = 'STORY', // 闯关模式
  ARENA = 'ARENA'  // 竞技场模式 (PvP)
}

export interface WordChallenge {
  word: string;
  pronunciation: string;
  correctMeaning: string;
  wrongMeanings: string[];
  exampleSentence: string;
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  score: number;
  combo: number;
  maxCombo: number;
  level: number;
  rankTitle: string; // e.g., "四级菜鸟" or "单词王者"
}

export interface Enemy {
  name: string;
  hp: number;
  maxHp: number;
  image: string;
  attackSpeed: number; // Seconds per attack
  difficulty: number; // 0-1 (Chance to hit)
}

export interface DamageNumber {
  id: number;
  value: number | string;
  x: number;
  y: number;
  isCrit: boolean;
  color: string;
}
