import { BuildingType, Building, ResourceType, ClanState, Achievement } from './types';

export const INITIAL_RESOURCES = {
  [ResourceType.Gold]: 200,
  [ResourceType.Blessing]: 10, // Initial premium currency
  [ResourceType.Wood]: 200,
  [ResourceType.Food]: 200,
  [ResourceType.Iron]: 100,
  [ResourceType.Fish]: 0,
  [ResourceType.Population]: 5,
};

export const RESOURCE_CAP = 20000;
export const STARTING_SERIAL_NUMBER = 102; 

// Fishing Constants
export const GLOBAL_FISH_MAX = 300;
export const FISH_JACKPOT_REWARD = 55; // Blessing
export const FISH_TO_FOOD_RATIO = 5; // 1 Fish = 5 Food

// Shipyard Constants
export const SHIP_COST = {
  [ResourceType.Wood]: 300,
  [ResourceType.Iron]: 50,
  [ResourceType.Gold]: 50
};

export const EXPEDITION_COST = {
    [ResourceType.Food]: 9000,
    [ResourceType.Population]: 10
};

export const EXPEDITION_DURATION_MS = 30000; 

export const INITIAL_CLAN_STATE: ClanState = {
  name: "Волки Одина",
  level: 1,
  bank: {
    [ResourceType.Gold]: 100,
    [ResourceType.Blessing]: 0,
    [ResourceType.Wood]: 500,
    [ResourceType.Food]: 500,
    [ResourceType.Iron]: 100,
    [ResourceType.Fish]: 0,
    [ResourceType.Population]: 0
  },
  members: 12,
  power: 1500,
  inWar: false
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_victory',
    name: 'Первая Победа',
    description: 'Одержите победу в любой битве.',
    isUnlocked: false,
    icon: 'Sword'
  },
  {
    id: 'master_builder',
    name: 'Мастер Строитель',
    description: 'Улучшите любое здание до 5 уровня.',
    isUnlocked: false,
    icon: 'Hammer'
  },
  {
    id: 'resource_hoarder',
    name: 'Скряга',
    description: 'Накопите 5000 единиц любого ресурса.',
    isUnlocked: false,
    icon: 'Coins'
  },
  {
    id: 'navigator',
    name: 'Великий Мореплаватель',
    description: 'Постройте свой первый Драккар.',
    isUnlocked: false,
    icon: 'Ship' 
  }
];

export const INITIAL_BUILDINGS: { [key in BuildingType]: Building } = {
  [BuildingType.Longhall]: {
    id: BuildingType.Longhall,
    name: "Длинный Дом",
    level: 1,
    description: "Центр управления деревней. Генерирует небольшое количество золота.",
    costMultiplier: 1.5,
    baseCost: { [ResourceType.Wood]: 200, [ResourceType.Iron]: 50 },
    productionRate: 5, 
    resourceProduced: ResourceType.Gold,
    powerBonus: 10
  },
  [BuildingType.Farm]: {
    id: BuildingType.Farm,
    name: "Ферма",
    level: 1,
    description: "Поля пшеницы и овощей. Производит Еду.",
    costMultiplier: 1.4,
    baseCost: { [ResourceType.Wood]: 50, [ResourceType.Gold]: 20 },
    productionRate: 15,
    resourceProduced: ResourceType.Food,
    powerBonus: 2
  },
  [BuildingType.LumberMill]: {
    id: BuildingType.LumberMill,
    name: "Лесопилка",
    level: 1,
    description: "Хижина дровосека. Производит Древесину.",
    costMultiplier: 1.4,
    baseCost: { [ResourceType.Gold]: 50, [ResourceType.Food]: 20 },
    productionRate: 15,
    resourceProduced: ResourceType.Wood,
    powerBonus: 2
  },
  [BuildingType.Mine]: {
    id: BuildingType.Mine,
    name: "Шахта",
    level: 1,
    description: "Глубокие туннели. Производит Железо.",
    costMultiplier: 1.6,
    baseCost: { [ResourceType.Wood]: 100, [ResourceType.Food]: 100 },
    productionRate: 8,
    resourceProduced: ResourceType.Iron,
    powerBonus: 5
  },
  [BuildingType.Forge]: {
    id: BuildingType.Forge,
    name: "Кузница",
    level: 0,
    description: "Здесь куют лучшее оружие. Дает значительный прирост к Силе.",
    costMultiplier: 1.8,
    baseCost: { [ResourceType.Wood]: 300, [ResourceType.Iron]: 200, [ResourceType.Gold]: 100 },
    productionRate: 0,
    powerBonus: 50
  },
  [BuildingType.Barracks]: {
    id: BuildingType.Barracks,
    name: "Казарма",
    level: 0,
    description: "Место тренировок воинов. Увеличивает военную мощь.",
    costMultiplier: 1.7,
    baseCost: { [ResourceType.Wood]: 400, [ResourceType.Food]: 300, [ResourceType.Iron]: 50 },
    productionRate: 0,
    powerBonus: 40
  },
  [BuildingType.Wall]: {
    id: BuildingType.Wall,
    name: "Стена",
    level: 0,
    description: "Защита от набегов. Увеличивает выживаемость.",
    costMultiplier: 2.0,
    baseCost: { [ResourceType.Wood]: 1000, [ResourceType.Iron]: 100 },
    productionRate: 0,
    powerBonus: 30
  },
  [BuildingType.Shipyard]: {
    id: BuildingType.Shipyard,
    name: "Верфь",
    level: 0,
    description: "Строительство драккаров для дальних походов.",
    costMultiplier: 1.9,
    baseCost: { [ResourceType.Wood]: 800, [ResourceType.Gold]: 500, [ResourceType.Iron]: 100 },
    productionRate: 0,
    powerBonus: 60
  }
};

export const LEVEL_XP_BASE = 100;
export const XP_MULTIPLIER = 1.2;