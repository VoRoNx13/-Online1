import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Player, Gender, BuildingType, ResourceType, Building, PlayerStats, GameNotification, MarketListing, GameSettings, SoundEffectType, Achievement } from '../types';
import { INITIAL_BUILDINGS, INITIAL_RESOURCES, INITIAL_CLAN_STATE, RESOURCE_CAP, INITIAL_ACHIEVEMENTS, STARTING_SERIAL_NUMBER, SHIP_COST, EXPEDITION_DURATION_MS, EXPEDITION_COST, GLOBAL_FISH_MAX, FISH_JACKPOT_REWARD, FISH_TO_FOOD_RATIO } from '../constants';

// Audio Assets - Viking Theme
// Replaced with "Epic Viking War Drums" - dark, cinematic, instrumental only.
const BGM_URL = "https://cdn.pixabay.com/download/audio/2021/11/25/audio_91b7965413.mp3"; 

const SFX_URLS: Record<SoundEffectType, string> = {
  click: "https://cdn.pixabay.com/download/audio/2022/03/24/audio_c0c1605333.mp3", // Heavy Wood Click
  collect: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_731e672772.mp3", // Coin Bag / Loot
  upgrade: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_c233364c67.mp3", // Blacksmith Hammer
  battle_hit: "https://cdn.pixabay.com/download/audio/2022/03/24/audio_34b679fa1d.mp3", // Sword Hit Heavy
  battle_win: "https://cdn.pixabay.com/download/audio/2022/10/24/audio_c532fa955c.mp3", // Short Victory Horn
  battle_lose: "https://cdn.pixabay.com/download/audio/2021/08/04/audio_bb63060df5.mp3", // Dark Drone / Fail
  fanfare: "https://cdn.pixabay.com/download/audio/2022/03/24/audio_6c55979373.mp3" // Level Up Chime
};

const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.3,
  sfxVolume: 0.5,
  language: 'ru',
  isMusicMuted: false,
  isSfxMuted: false,
};

interface GameContextType extends GameState {
  register: (name: string, gender: Gender, password?: string) => void;
  updateAvatar: (url: string) => void;
  updateAvatarBg: (bg: string) => void;
  upgradeBuilding: (type: BuildingType) => void;
  collectResources: () => { [key in ResourceType]?: number };
  addResources: (loot: { [key in ResourceType]?: number }) => void;
  addXp: (amount: number) => void;
  increaseStat: (stat: keyof PlayerStats) => void;
  // Notifications
  addNotification: (message: string, type?: 'info' | 'success' | 'warning' | 'danger') => void;
  removeNotification: (id: string) => void;
  // Clan
  donateToClan: (resource: ResourceType, amount: number) => void;
  startClanWar: () => void;
  resolveClanWar: (victory: boolean) => void;
  // Market
  createListing: (sellRes: ResourceType, sellAmt: number, costRes: ResourceType, costAmt: number) => void;
  buyListing: (id: string) => void;
  // Settings & Audio
  updateSettings: (newSettings: Partial<GameSettings>) => void;
  playSfx: (type: SoundEffectType) => void;
  playMusic: () => void; // Call on first user interaction
  // Achievements
  unlockAchievement: (id: string) => void;
  // Shipyard
  buildShip: () => void;
  startExpedition: (count: number) => void;
  claimExpedition: (id: string) => void;
  goFishing: (accuracy: number) => number;
  cookFish: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const sfxRefs = useRef<Record<string, HTMLAudioElement>>({});

  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('viking_game_save_v4'); // Increment version for achievement system
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migrations for old saves
      if (!parsed.notifications) parsed.notifications = [];
      if (!parsed.clan) parsed.clan = INITIAL_CLAN_STATE;
      if (!parsed.marketListings) parsed.marketListings = [];
      if (!parsed.settings) parsed.settings = DEFAULT_SETTINGS;
      if (!parsed.achievements) parsed.achievements = INITIAL_ACHIEVEMENTS;
      if (!parsed.fleet) parsed.fleet = { totalShips: 0, activeExpeditions: [] };
      if (!parsed.globalFishCount && parsed.globalFishCount !== 0) parsed.globalFishCount = GLOBAL_FISH_MAX;
      if (!parsed.resources.Fish) parsed.resources.Fish = 0;
      
      // Default identity if missing in old save
      if (!parsed.player.serialNumber) parsed.player.serialNumber = STARTING_SERIAL_NUMBER;
      if (!parsed.player.telegramId) parsed.player.telegramId = "GUEST_" + Math.floor(Math.random() * 99999);
      return parsed;
    }
    return {
      isRegistered: false,
      player: {
        name: '',
        gender: Gender.Male,
        level: 1,
        xp: 0,
        stats: { strength: 10, agility: 10, intelligence: 10 },
        availableStatPoints: 17,
        power: 100,
      },
      resources: INITIAL_RESOURCES,
      buildings: INITIAL_BUILDINGS,
      lastCollected: Date.now(),
      clan: INITIAL_CLAN_STATE,
      marketListings: [],
      notifications: [],
      settings: DEFAULT_SETTINGS,
      achievements: INITIAL_ACHIEVEMENTS,
      fleet: { totalShips: 0, activeExpeditions: [] },
      globalFishCount: GLOBAL_FISH_MAX
    };
  });

  // --- AUDIO SYSTEM ---

  // Initialize Audio Objects once
  useEffect(() => {
    // Background Music
    const bgm = new Audio(BGM_URL);
    bgm.loop = true;
    bgmRef.current = bgm;

    // SFX Preloading
    Object.entries(SFX_URLS).forEach(([key, url]) => {
      sfxRefs.current[key] = new Audio(url);
    });

    return () => {
      bgm.pause();
      bgmRef.current = null;
    };
  }, []);

  // Sync Audio Volumes with State
  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = state.settings.isMusicMuted ? 0 : state.settings.musicVolume;
      if (state.settings.isMusicMuted) {
          bgmRef.current.pause();
      } else if (state.isRegistered && bgmRef.current.paused) {
          // Attempt to play if allowed, but usually needs interaction
          bgmRef.current.play().catch(e => console.log("Audio autoplay prevented"));
      }
    }
  }, [state.settings.musicVolume, state.settings.isMusicMuted, state.isRegistered]);

  const playMusic = useCallback(() => {
      if (bgmRef.current && !state.settings.isMusicMuted) {
          bgmRef.current.play().catch(e => console.log("Audio play failed", e));
      }
  }, [state.settings.isMusicMuted]);

  const playSfx = useCallback((type: SoundEffectType) => {
      if (state.settings.isSfxMuted || state.settings.sfxVolume === 0) return;
      
      const sound = sfxRefs.current[type];
      if (sound) {
          const clone = sound.cloneNode() as HTMLAudioElement; // Clone to allow overlapping sounds
          clone.volume = state.settings.sfxVolume;
          clone.play().catch(e => {});
      }
  }, [state.settings.sfxVolume, state.settings.isSfxMuted]);

  // --- PERSISTENCE ---
  useEffect(() => {
    localStorage.setItem('viking_game_save_v4', JSON.stringify(state));
  }, [state]);

  // --- GAME LOGIC ---

  // Passive resource generation & NPC Market Simulation & Fish Depletion
  useEffect(() => {
    const interval = setInterval(() => {
      collectResources(true); // true = passive collection (no manual click sound)
      
      // Simulate NPC buying and Fish Depletion
      setState(prev => {
        // Market Logic
        let newListings = prev.marketListings;
        let newRes = { ...prev.resources };
        let newNotifs = [...prev.notifications];

        const playerListings = prev.marketListings.filter(l => l.isPlayerListing);
        if (playerListings.length > 0 && Math.random() < 0.1) {
            const sold = playerListings[Math.floor(Math.random() * playerListings.length)];
            newListings = prev.marketListings.filter(l => l.id !== sold.id);
            newRes[sold.costResource] += sold.costAmount;
            newNotifs.push({ 
                id: Date.now().toString(), 
                message: `Ваш лот куплен: +${sold.costAmount} ${sold.costResource}`, 
                type: 'success', 
                timestamp: Date.now() 
            });
        }

        // Global Fish Simulation (Other players fishing)
        // Decrease randomly but don't hit 0 (leave that for the player)
        let newFishCount = prev.globalFishCount;
        if (newFishCount > 10 && Math.random() < 0.3) {
            newFishCount = Math.max(1, newFishCount - Math.floor(Math.random() * 3));
        }
        
        // Auto Refill if empty for too long? No, let's keep it empty until reset or manual admin intervention (or just slow regen)
        // For gameplay flow: regenerate slowly if very low
        if (newFishCount < 50 && Math.random() < 0.05) {
            newFishCount += 5; // Spawning
        }

        return {
            ...prev,
            marketListings: newListings,
            resources: newRes,
            notifications: newNotifs,
            globalFishCount: newFishCount
        };
      });

    }, 5000); // Check every 5s
    return () => clearInterval(interval);
  }, []);

  const addNotification = (message: string, type: 'info' | 'success' | 'warning' | 'danger' = 'info') => {
    setState(prev => ({
      ...prev,
      notifications: [
        ...prev.notifications,
        { id: Date.now().toString() + Math.random(), message, type, timestamp: Date.now() }
      ]
    }));
  };

  const removeNotification = (id: string) => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.filter(n => n.id !== id)
    }));
  };

  const updateSettings = (newSettings: Partial<GameSettings>) => {
      setState(prev => ({
          ...prev,
          settings: { ...prev.settings, ...newSettings }
      }));
  };

  const register = (name: string, gender: Gender, password?: string) => {
    playSfx('fanfare');
    
    // Simulate getting Telegram ID from WebApp or random fallback
    // @ts-ignore
    const tgId = (window.Telegram?.WebApp?.initDataUnsafe?.user?.id) 
        ? (window as any).Telegram.WebApp.initDataUnsafe.user.id.toString() 
        : Math.floor(Math.random() * 1000000000).toString();

    const serialNum = STARTING_SERIAL_NUMBER; 

    setState(prev => ({
      ...prev,
      isRegistered: true,
      player: { 
        ...prev.player, 
        name, 
        gender,
        availableStatPoints: 17,
        telegramId: tgId,
        serialNumber: serialNum
      },
      resources: {
        ...prev.resources,
        [ResourceType.Gold]: prev.resources[ResourceType.Gold] + 500,
        [ResourceType.Food]: prev.resources[ResourceType.Food] + 500,
        [ResourceType.Fish]: 0
      }
    }));
    addNotification(`Добро пожаловать, Ярл ${name}! (ID: ${serialNum})`, 'success');
  };

  const updateAvatar = (url: string) => {
    setState(prev => ({
      ...prev,
      player: { ...prev.player, avatarUrl: url }
    }));
  };

  const updateAvatarBg = (bg: string) => {
    setState(prev => ({
      ...prev,
      player: { ...prev.player, avatarBg: bg }
    }));
  };

  const addXp = (amount: number) => {
    setState(prev => {
      let { level, xp, power, stats, availableStatPoints } = prev.player;
      xp += amount;
      let leveledUp = false;
      
      if (xp >= level * 100) {
        level++;
        xp = 0;
        power += 50;
        availableStatPoints += 5;
        leveledUp = true;
        playSfx('fanfare');
      }
      
      return {
        ...prev,
        player: { ...prev.player, level, xp, power, stats, availableStatPoints },
        notifications: leveledUp 
            ? [...prev.notifications, { id: Date.now().toString(), message: `Новый уровень: ${level}!`, type: 'success', timestamp: Date.now() }] 
            : prev.notifications
      };
    });
  };

  const increaseStat = (stat: keyof PlayerStats) => {
    playSfx('click');
    setState(prev => {
      const { player } = prev;
      if (player.availableStatPoints <= 0) return prev;
      const newStats = { ...player.stats };
      newStats[stat] += 1;
      return {
        ...prev,
        player: { ...player, stats: newStats, availableStatPoints: player.availableStatPoints - 1, power: player.power + 5 }
      };
    });
  };

  // --- ACHIEVEMENT SYSTEM ---
  const unlockAchievement = (id: string) => {
    setState(prev => {
      const achIndex = prev.achievements.findIndex(a => a.id === id);
      if (achIndex === -1) return prev;
      
      if (prev.achievements[achIndex].isUnlocked) return prev; // Already unlocked

      const newAchievements = [...prev.achievements];
      newAchievements[achIndex] = { ...newAchievements[achIndex], isUnlocked: true };

      playSfx('fanfare');
      return {
        ...prev,
        achievements: newAchievements,
        notifications: [
          ...prev.notifications,
          {
            id: Date.now().toString(),
            message: `Достижение: ${newAchievements[achIndex].name}!`,
            type: 'success',
            timestamp: Date.now()
          }
        ]
      };
    });
  };

  const collectResources = useCallback((passive = false) => {
    let collected: { [key in ResourceType]?: number } = {};
    
    setState(prev => {
      const now = Date.now();
      const elapsedSeconds = (now - prev.lastCollected) / 1000;
      if (elapsedSeconds < 1) return prev;

      const newResources = { ...prev.resources };
      let isFull = false;

      Object.values(prev.buildings).forEach((buildingVal) => {
        const building = buildingVal as Building;
        if (building.resourceProduced) {
            const production = Math.floor((building.productionRate / 60) * elapsedSeconds * building.level);
            if (production > 0) {
              const current = newResources[building.resourceProduced];
              if (current < RESOURCE_CAP) {
                  const added = Math.min(production, RESOURCE_CAP - current);
                  newResources[building.resourceProduced] += added;
                  collected[building.resourceProduced] = (collected[building.resourceProduced] || 0) + added;
                  
                  if (newResources[building.resourceProduced] >= RESOURCE_CAP) {
                      isFull = true;
                  }
              }
            }
        }
      });

      // CHECK: Resource Hoarder
      let achievementUpdate = prev.achievements;
      const hoarderAch = prev.achievements.find(a => a.id === 'resource_hoarder');
      if (hoarderAch && !hoarderAch.isUnlocked) {
         const hasHoarded = Object.values(newResources).some((val) => (val as number) >= 5000);
         if (hasHoarded) {
             const idx = prev.achievements.findIndex(a => a.id === 'resource_hoarder');
             achievementUpdate = [...prev.achievements];
             achievementUpdate[idx] = { ...achievementUpdate[idx], isUnlocked: true };
             setTimeout(() => playSfx('fanfare'), 100); 
         }
      }

      return {
        ...prev,
        resources: newResources,
        achievements: achievementUpdate,
        lastCollected: now,
        notifications: (isFull && !prev.notifications.some(n => n.message.includes('Склад переполнен')))
             ? [...prev.notifications, { id: Date.now().toString(), message: "Склад переполнен!", type: 'warning', timestamp: Date.now() }]
             : (achievementUpdate !== prev.achievements 
                ? [...prev.notifications, { id: Date.now().toString(), message: `Достижение: Скряга!`, type: 'success', timestamp: Date.now() }] 
                : prev.notifications)
      };
    });
    return collected;
  }, [state.lastCollected]);

  const addResources = (loot: { [key in ResourceType]?: number }) => {
    setState(prev => {
        const newRes = { ...prev.resources };
        let fullWarning = false;

        Object.entries(loot).forEach(([key, val]) => {
            const rKey = key as ResourceType;
            if (val && val > 0) {
                 if (newRes[rKey] + val >= RESOURCE_CAP) {
                     newRes[rKey] = RESOURCE_CAP;
                     fullWarning = true;
                 } else {
                     newRes[rKey] += val;
                 }
            } else if (val && val < 0) {
                 newRes[rKey] = Math.max(0, newRes[rKey] + val);
            }
        });

        // CHECK: Resource Hoarder
        let achievementUpdate = prev.achievements;
        const hoarderAch = prev.achievements.find(a => a.id === 'resource_hoarder');
        let justUnlockedHoarder = false;
        if (hoarderAch && !hoarderAch.isUnlocked) {
             const hasHoarded = Object.values(newRes).some((val) => (val as number) >= 5000);
             if (hasHoarded) {
                 const idx = prev.achievements.findIndex(a => a.id === 'resource_hoarder');
                 achievementUpdate = [...prev.achievements];
                 achievementUpdate[idx] = { ...achievementUpdate[idx], isUnlocked: true };
                 justUnlockedHoarder = true;
                 setTimeout(() => playSfx('fanfare'), 100); 
             }
        }
        
        let newNotifs = fullWarning 
            ? [...prev.notifications, { id: Date.now().toString(), message: "Ресурсы достигли предела!", type: 'warning', timestamp: Date.now() } as GameNotification]
            : prev.notifications;
            
        if (justUnlockedHoarder) {
            newNotifs = [...newNotifs, { id: Date.now().toString(), message: `Достижение: Скряга!`, type: 'success', timestamp: Date.now() }];
        }

        return { ...prev, resources: newRes, notifications: newNotifs, achievements: achievementUpdate };
    });
  }

  const upgradeBuilding = (type: BuildingType) => {
    playSfx('upgrade');
    setState(prev => {
      const building = prev.buildings[type];
      const costs = building.baseCost;
      const multiplier = Math.pow(building.costMultiplier, building.level - 1);
      const newResources = { ...prev.resources };
      
      for (const [res, amount] of Object.entries(costs)) {
        const cost = Math.floor(((amount as number) || 0) * multiplier);
        if (prev.resources[res as ResourceType] < cost) {
            return prev;
        }
        newResources[res as ResourceType] -= cost;
      }

      const newLevel = building.level + 1;

      // CHECK: Master Builder
      let achievementUpdate = prev.achievements;
      const builderAch = prev.achievements.find(a => a.id === 'master_builder');
      let justUnlockedBuilder = false;
      
      if (newLevel >= 5 && builderAch && !builderAch.isUnlocked) {
          const idx = prev.achievements.findIndex(a => a.id === 'master_builder');
          achievementUpdate = [...prev.achievements];
          achievementUpdate[idx] = { ...achievementUpdate[idx], isUnlocked: true };
          justUnlockedBuilder = true;
          setTimeout(() => playSfx('fanfare'), 100);
      }

      let notifs = [...prev.notifications,
            { id: Date.now().toString(), message: `${building.name} улучшен до ур. ${newLevel}!`, type: 'success', timestamp: Date.now() } as GameNotification
        ];

      if (justUnlockedBuilder) {
           notifs.push({ id: Date.now().toString() + 'ach', message: `Достижение: Мастер Строитель!`, type: 'success', timestamp: Date.now() });
      }

      const updatedState: GameState = {
        ...prev,
        resources: newResources,
        buildings: {
          ...prev.buildings,
          [type]: {
            ...building,
            level: newLevel,
            productionRate: building.productionRate * 1.2
          }
        },
        player: {
            ...prev.player,
            power: prev.player.power + (10 * building.level)
        },
        notifications: notifs,
        achievements: achievementUpdate
      };
      return updatedState;
    });
  };

  // --- Fleet Methods ---

  const buildShip = () => {
    setState(prev => {
        // Check costs
        const canAfford = 
            prev.resources.Wood >= SHIP_COST.Wood && 
            prev.resources.Iron >= SHIP_COST.Iron && 
            prev.resources.Gold >= SHIP_COST.Gold;

        if (!canAfford) {
             return {
                 ...prev,
                 notifications: [...prev.notifications, { id: Date.now().toString(), message: "Недостаточно ресурсов для постройки!", type: 'warning', timestamp: Date.now() }]
             }
        }

        const shipyardLevel = prev.buildings.Shipyard.level;
        const maxShips = shipyardLevel * 2;
        if (prev.fleet.totalShips >= maxShips) {
             return {
                 ...prev,
                 notifications: [...prev.notifications, { id: Date.now().toString(), message: "Верфь переполнена! Улучшите здание.", type: 'warning', timestamp: Date.now() }]
             }
        }

        playSfx('upgrade');

        // Check achievement: Great Navigator
        let achievementUpdate = prev.achievements;
        const navAch = prev.achievements.find(a => a.id === 'navigator');
        if (navAch && !navAch.isUnlocked) {
             const idx = prev.achievements.findIndex(a => a.id === 'navigator');
             achievementUpdate = [...prev.achievements];
             achievementUpdate[idx] = { ...achievementUpdate[idx], isUnlocked: true };
             setTimeout(() => playSfx('fanfare'), 100);
        }

        return {
            ...prev,
            resources: {
                ...prev.resources,
                Wood: prev.resources.Wood - SHIP_COST.Wood,
                Iron: prev.resources.Iron - SHIP_COST.Iron,
                Gold: prev.resources.Gold - SHIP_COST.Gold,
            },
            fleet: {
                ...prev.fleet,
                totalShips: prev.fleet.totalShips + 1
            },
            notifications: [...prev.notifications, { id: Date.now().toString(), message: "Драккар построен!", type: 'success', timestamp: Date.now() }],
            achievements: achievementUpdate
        };
    });
  };

  const startExpedition = (count: number = 1) => {
     setState(prev => {
         const availableShips = prev.fleet.totalShips - prev.fleet.activeExpeditions.length;
         if (availableShips < count) {
             return {
                 ...prev,
                 notifications: [...prev.notifications, { id: Date.now().toString(), message: "Недостаточно свободных кораблей!", type: 'warning', timestamp: Date.now() }]
             }
         }

         const totalFood = EXPEDITION_COST.Food * count;
         const totalPop = EXPEDITION_COST.Population * count;
         
         if (prev.resources.Food < totalFood || prev.resources.Population < totalPop) {
             return {
                 ...prev,
                 notifications: [...prev.notifications, { id: Date.now().toString(), message: "Не хватает припасов или людей!", type: 'warning', timestamp: Date.now() }]
             }
         }

         playSfx('click');

         const newExpeditions = [];
         for(let i=0; i < count; i++) {
             newExpeditions.push({
                 id: Math.random().toString(36).substr(2, 9),
                 startTime: Date.now() + (i * 1000), // Stagger slightly
                 duration: EXPEDITION_DURATION_MS,
                 riskLevel: 'Normal' as const,
                 potentialLoot: 'Золото, Древесина, Железо'
             });
         }

         return {
             ...prev,
             resources: {
                 ...prev.resources,
                 Food: prev.resources.Food - totalFood,
                 Population: prev.resources.Population - totalPop
             },
             fleet: {
                 ...prev.fleet,
                 activeExpeditions: [...prev.fleet.activeExpeditions, ...newExpeditions]
             },
             notifications: [...prev.notifications, { id: Date.now().toString(), message: `${count} Драккар(ов) отправлено!`, type: 'info', timestamp: Date.now() }]
         }
     });
  };

  const claimExpedition = (id: string) => {
     setState(prev => {
         const expedition = prev.fleet.activeExpeditions.find(e => e.id === id);
         if (!expedition) return prev;

         // Logic: 70% Success
         const success = Math.random() < 0.7;
         let newResources = { ...prev.resources };
         let notifMsg = "";
         let notifType: GameNotification['type'] = 'success';
         let playSound: SoundEffectType = 'collect';

         if (success) {
             const gold = Math.floor(Math.random() * 100) + 50;
             const wood = Math.floor(Math.random() * 150) + 50;
             const iron = Math.floor(Math.random() * 50) + 10;
             newResources.Gold = Math.min(RESOURCE_CAP, newResources.Gold + gold);
             newResources.Wood = Math.min(RESOURCE_CAP, newResources.Wood + wood);
             newResources.Iron = Math.min(RESOURCE_CAP, newResources.Iron + iron);
             notifMsg = `Успех! Добыто: ${gold} зол, ${wood} дер, ${iron} жел.`;
         } else {
             notifMsg = "Неудачная экспедиция. Корабль вернулся пустым.";
             notifType = 'warning';
             playSound = 'battle_lose';
         }

         playSfx(playSound);

         return {
             ...prev,
             resources: newResources,
             fleet: {
                 ...prev.fleet,
                 activeExpeditions: prev.fleet.activeExpeditions.filter(e => e.id !== id)
             },
             notifications: [...prev.notifications, { id: Date.now().toString(), message: notifMsg, type: notifType, timestamp: Date.now() }]
         };
     });
  };

  // Updated Fishing Logic with global pool and jackpot
  const goFishing = (accuracy: number = 0.5) => {
      setState(prev => {
          if (prev.globalFishCount <= 0) {
              return {
                  ...prev,
                  notifications: [...prev.notifications, { id: Date.now().toString(), message: "Озеро пусто! Рыба ушла на глубину.", type: 'warning', timestamp: Date.now() }]
              };
          }

          if (accuracy < 0.2) {
            playSfx('battle_lose');
            return {
                ...prev,
                notifications: [...prev.notifications, { id: Date.now().toString(), message: "Рыба сорвалась...", type: 'warning', timestamp: Date.now() }]
            };
          }

          playSfx('collect');
          // Catch 1-3 fish based on accuracy
          const amountCaught = Math.ceil(accuracy * 3);
          // Don't catch more than available
          const finalCatch = Math.min(amountCaught, prev.globalFishCount);
          
          let newGlobalCount = prev.globalFishCount - finalCatch;
          let newBlessing = prev.resources.Blessing || 0;
          let jackpotNotif: GameNotification[] = [];

          if (newGlobalCount === 0) {
              newBlessing += FISH_JACKPOT_REWARD;
              jackpotNotif.push({
                  id: Date.now().toString() + 'jackpot',
                  message: `ЛЕГЕНДАРНЫЙ УЛОВ! Вы поймали последнюю рыбу! +${FISH_JACKPOT_REWARD} Блага!`,
                  type: 'success',
                  timestamp: Date.now()
              });
              playSfx('fanfare');
          }

          const newFish = Math.min(RESOURCE_CAP, (prev.resources.Fish || 0) + finalCatch);

          return {
              ...prev,
              globalFishCount: newGlobalCount,
              resources: {
                  ...prev.resources,
                  Fish: newFish,
                  Blessing: newBlessing
              },
              notifications: [...prev.notifications, ...jackpotNotif, { id: Date.now().toString(), message: `Улов: +${finalCatch} Рыбы`, type: 'success', timestamp: Date.now() }]
          };
      });
      return 1; // return dummy
  }

  const cookFish = () => {
      setState(prev => {
          const fish = prev.resources.Fish || 0;
          if (fish <= 0) {
               return {
                  ...prev,
                  notifications: [...prev.notifications, { id: Date.now().toString(), message: "Нет рыбы для готовки!", type: 'warning', timestamp: Date.now() }]
              };
          }
          
          playSfx('upgrade'); // Sizzle sound?
          const foodGained = fish * FISH_TO_FOOD_RATIO;
          const newFood = Math.min(RESOURCE_CAP, prev.resources.Food + foodGained);

          return {
              ...prev,
              resources: {
                  ...prev.resources,
                  Fish: 0,
                  Food: newFood
              },
              notifications: [...prev.notifications, { id: Date.now().toString(), message: `Приготовлено: +${foodGained} Еды`, type: 'success', timestamp: Date.now() }]
          }
      });
  }

  // --- Clan Methods ---
  const donateToClan = (resource: ResourceType, amount: number) => {
    playSfx('collect');
    setState(prev => {
        if (prev.resources[resource] < amount) return prev;
        return {
            ...prev,
            resources: { ...prev.resources, [resource]: prev.resources[resource] - amount },
            clan: {
                ...prev.clan,
                bank: { ...prev.clan.bank, [resource]: prev.clan.bank[resource] + amount }
            },
            notifications: [...prev.notifications, { id: Date.now().toString(), message: `Вы пожертвовали ${amount} ${resource} клану`, type: 'success', timestamp: Date.now() }]
        };
    });
  };

  const startClanWar = () => {
    playSfx('battle_lose'); // Ominous sound
    setState(prev => ({
        ...prev,
        clan: { 
            ...prev.clan, 
            inWar: true, 
            warOpponent: "Клан 'Кровавый Топор'", 
            warEndsAt: Date.now() + 60000 // 1 min war
        },
        notifications: [...prev.notifications, { id: Date.now().toString(), message: "Клановая война началась!", type: 'danger', timestamp: Date.now() }]
    }));
  };

  const resolveClanWar = (victory: boolean) => {
      playSfx(victory ? 'battle_win' : 'battle_lose');
      setState(prev => ({
        ...prev,
        clan: { ...prev.clan, inWar: false, warOpponent: undefined, warEndsAt: undefined },
        resources: victory ? { ...prev.resources, [ResourceType.Gold]: prev.resources.Gold + 1000 } : prev.resources,
        notifications: [...prev.notifications, { 
            id: Date.now().toString(), 
            message: victory ? "Победа в войне! Получено 1000 золота." : "Поражение в войне.", 
            type: victory ? 'success' : 'danger', 
            timestamp: Date.now() 
        }]
      }));
  };

  // --- Market Methods ---
  const createListing = (sellRes: ResourceType, sellAmt: number, costRes: ResourceType, costAmt: number) => {
      playSfx('click');
      setState(prev => {
        if (prev.resources[sellRes] < sellAmt) {
            return {
                ...prev,
                notifications: [...prev.notifications, { id: Date.now().toString(), message: "Недостаточно ресурсов для продажи", type: 'warning', timestamp: Date.now() } as GameNotification]
            };
        }
        
        const newListing: MarketListing = {
            id: Math.random().toString(36).substr(2, 9),
            sellerName: prev.player.name,
            sellResource: sellRes,
            sellAmount: sellAmt,
            costResource: costRes,
            costAmount: costAmt,
            isPlayerListing: true
        };

        return {
            ...prev,
            resources: { ...prev.resources, [sellRes]: prev.resources[sellRes] - sellAmt },
            marketListings: [...prev.marketListings, newListing],
            notifications: [...prev.notifications, { id: Date.now().toString(), message: "Лот выставлен на продажу", type: 'info', timestamp: Date.now() }]
        };
      });
  };

  const buyListing = (id: string) => {
      playSfx('collect');
      setState(prev => {
          const listing = prev.marketListings.find(l => l.id === id);
          if (!listing) return prev;
          if (prev.resources[listing.costResource] < listing.costAmount) {
             return {
                ...prev,
                notifications: [...prev.notifications, { id: Date.now().toString(), message: "Недостаточно средств", type: 'warning', timestamp: Date.now() } as GameNotification]
             };
          }

          return {
              ...prev,
              resources: {
                  ...prev.resources,
                  [listing.costResource]: prev.resources[listing.costResource] - listing.costAmount,
                  [listing.sellResource]: prev.resources[listing.sellResource] + listing.sellAmount
              },
              marketListings: prev.marketListings.filter(l => l.id !== id),
              notifications: [...prev.notifications, { id: Date.now().toString(), message: "Покупка совершена!", type: 'success', timestamp: Date.now() }]
          };
      });
  };

  return (
    <GameContext.Provider value={{ 
        ...state, 
        register, updateAvatar, updateAvatarBg, upgradeBuilding, collectResources, addResources, addXp, increaseStat,
        addNotification, removeNotification,
        donateToClan, startClanWar, resolveClanWar,
        createListing, buyListing,
        updateSettings, playSfx, playMusic,
        unlockAchievement,
        buildShip, startExpedition, claimExpedition, goFishing, cookFish
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within GameProvider");
  return context;
};