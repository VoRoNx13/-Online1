
export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other'
}

export enum ResourceType {
  Gold = 'Gold',
  Blessing = 'Blessing', // New Premium Currency
  Wood = 'Wood',
  Food = 'Food',
  Iron = 'Iron',
  Fish = 'Fish', // New Resource
  Population = 'Population'
}

export enum BuildingType {
  Longhall = 'Longhall',
  Mine = 'Mine',
  Farm = 'Farm',
  LumberMill = 'LumberMill',
  Forge = 'Forge',
  Barracks = 'Barracks',
  Wall = 'Wall',
  Shipyard = 'Shipyard'
}

export enum EnemyType {
  Berserker = 'Berserker',
  Guardian = 'Guardian',
  Trickster = 'Trickster'
}

export interface Building {
  id: BuildingType;
  name: string;
  level: number;
  description: string;
  costMultiplier: number;
  baseCost: { [key in ResourceType]?: number };
  productionRate: number; // Per minute
  resourceProduced?: ResourceType;
  powerBonus?: number;
}

export interface PlayerStats {
  strength: number;
  agility: number;
  intelligence: number;
}

export interface Player {
  name: string;
  gender: Gender;
  level: number;
  xp: number;
  avatarUrl?: string; // Base64 data url
  avatarBg?: string; // CSS background value
  stats: PlayerStats;
  availableStatPoints: number; // Points available to spend
  power: number;
  // New Identity Fields
  telegramId?: string;
  serialNumber?: number;
}

export interface CombatTurn {
  round: number;
  attacker: string;
  action: string;
  damage: number;
  isCrit: boolean;
  isAbility: boolean;
  details?: string;
}

export interface BattleLog {
  enemyName: string;
  enemyType: EnemyType;
  result: 'VICTORY' | 'DEFEAT';
  narrative: string;
  rounds: CombatTurn[];
  loot?: { [key in ResourceType]?: number };
  timestamp: number;
}

// --- New Features Types ---

export interface GameNotification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  timestamp: number;
}

export interface ClanState {
  name: string;
  level: number;
  bank: { [key in ResourceType]: number };
  members: number;
  power: number;
  inWar: boolean;
  warOpponent?: string;
  warEndsAt?: number;
}

export interface MarketListing {
  id: string;
  sellerName: string;
  sellResource: ResourceType;
  sellAmount: number;
  costResource: ResourceType;
  costAmount: number;
  isPlayerListing: boolean;
}

export interface GameSettings {
  musicVolume: number; // 0.0 to 1.0
  sfxVolume: number;   // 0.0 to 1.0
  language: 'ru' | 'en';
  isMusicMuted: boolean;
  isSfxMuted: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  isUnlocked: boolean;
  icon: string; // Lucide icon name or simple string identifier
}

export interface Expedition {
  id: string;
  startTime: number;
  duration: number; // ms
  riskLevel: 'Normal'; 
  potentialLoot: string; // Description
}

export interface Fleet {
  totalShips: number;
  activeExpeditions: Expedition[];
}

export type SoundEffectType = 'click' | 'collect' | 'upgrade' | 'battle_hit' | 'battle_win' | 'battle_lose' | 'fanfare';

export interface GameState {
  isRegistered: boolean;
  player: Player;
  resources: { [key in ResourceType]: number };
  buildings: { [key in BuildingType]: Building };
  lastCollected: number;
  clan: ClanState;
  marketListings: MarketListing[];
  notifications: GameNotification[];
  settings: GameSettings;
  achievements: Achievement[];
  fleet: Fleet;
  globalFishCount: number; // New global state
}