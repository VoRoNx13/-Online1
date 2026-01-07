import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { ResourceType } from '../types';
import { ShoppingBag, Beer, FlaskConical, ArrowRightLeft, Sparkles, MessageSquare, Store, Plus } from 'lucide-react';

type CityTab = 'Market' | 'Stalls' | 'Shaman' | 'Tavern';

// Fake listings generator
const generateFakeListings = () => {
    const names = ["Ragnar", "Bjorn", "Lagertha", "Floki", "Rollo"];
    const resources = [ResourceType.Wood, ResourceType.Food, ResourceType.Iron];
    const items = [];
    for(let i=0; i<3; i++) {
        const res = resources[Math.floor(Math.random()*resources.length)];
        const costRes = res === ResourceType.Gold ? ResourceType.Wood : ResourceType.Gold;
        items.push({
            id: `npc-${Math.random()}`,
            sellerName: names[Math.floor(Math.random()*names.length)],
            sellResource: res,
            sellAmount: Math.floor(Math.random() * 50) + 10,
            costResource: costRes,
            costAmount: Math.floor(Math.random() * 50) + 20,
            isPlayerListing: false
        });
    }
    return items;
};

const City: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CityTab>('Market');

  return (
    <div className="space-y-4">
      <div className="text-center py-2">
        <h2 className="text-2xl font-bold text-slate-200 font-serif border-b border-slate-700 pb-2 inline-block">Город</h2>
      </div>

      {/* City Navigation Tabs */}
      <div className="flex p-1 bg-slate-800 rounded-xl overflow-x-auto no-scrollbar gap-1">
        <button
          onClick={() => setActiveTab('Market')}
          className={`px-3 py-2 text-xs font-bold rounded-lg flex items-center gap-1 transition-all whitespace-nowrap ${activeTab === 'Market' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <ShoppingBag size={14} /> Рынок
        </button>
        <button
          onClick={() => setActiveTab('Stalls')}
          className={`px-3 py-2 text-xs font-bold rounded-lg flex items-center gap-1 transition-all whitespace-nowrap ${activeTab === 'Stalls' ? 'bg-emerald-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Store size={14} /> Лавки (P2P)
        </button>
        <button
          onClick={() => setActiveTab('Shaman')}
          className={`px-3 py-2 text-xs font-bold rounded-lg flex items-center gap-1 transition-all whitespace-nowrap ${activeTab === 'Shaman' ? 'bg-purple-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <FlaskConical size={14} /> Шаман
        </button>
        <button
          onClick={() => setActiveTab('Tavern')}
          className={`px-3 py-2 text-xs font-bold rounded-lg flex items-center gap-1 transition-all whitespace-nowrap ${activeTab === 'Tavern' ? 'bg-amber-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Beer size={14} /> Таверна
        </button>
      </div>

      <div className="mt-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
        {activeTab === 'Market' && <Market />}
        {activeTab === 'Stalls' && <Stalls />}
        {activeTab === 'Shaman' && <Shaman />}
        {activeTab === 'Tavern' && <Tavern />}
      </div>
    </div>
  );
};

const Market: React.FC = () => {
  const { resources, addResources } = useGame();
  
  const handleTrade = (buyRes: ResourceType, costRes: ResourceType, rate: number) => {
    if (resources[costRes] >= rate) {
        addResources({
            [costRes]: -rate,
            [buyRes]: 10
        });
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-3 mb-2">
            <div className="bg-amber-600/20 p-3 rounded-full">
                <ArrowRightLeft className="text-amber-500" size={24} />
            </div>
            <div>
                <h3 className="font-bold text-lg text-amber-500">Обмен Ресурсов</h3>
                <p className="text-xs text-slate-400">Торговцы с юга (NPC).</p>
            </div>
        </div>

        <div className="space-y-2">
            <TradeRow 
                fromLabel="50 Золота" fromRes={ResourceType.Gold} fromAmount={50}
                toLabel="10 Дерева" toRes={ResourceType.Wood}
                canAfford={resources.Gold >= 50}
                onTrade={() => handleTrade(ResourceType.Wood, ResourceType.Gold, 50)}
            />
            <TradeRow 
                fromLabel="50 Золота" fromRes={ResourceType.Gold} fromAmount={50}
                toLabel="10 Еды" toRes={ResourceType.Food}
                canAfford={resources.Gold >= 50}
                onTrade={() => handleTrade(ResourceType.Food, ResourceType.Gold, 50)}
            />
             <TradeRow 
                fromLabel="100 Дерева" fromRes={ResourceType.Wood} fromAmount={100}
                toLabel="10 Железа" toRes={ResourceType.Iron}
                canAfford={resources.Wood >= 100}
                onTrade={() => handleTrade(ResourceType.Iron, ResourceType.Wood, 100)}
            />
        </div>
    </div>
  );
};

const Stalls: React.FC = () => {
    const { marketListings, createListing, buyListing, player } = useGame();
    const [fakeListings, setFakeListings] = useState(generateFakeListings());
    const [isCreating, setIsCreating] = useState(false);
    
    // Create form state
    const [sellRes, setSellRes] = useState<ResourceType>(ResourceType.Wood);
    const [sellAmt, setSellAmt] = useState(10);
    const [costRes, setCostRes] = useState<ResourceType>(ResourceType.Gold);
    const [costAmt, setCostAmt] = useState(50);

    const handleSubmit = () => {
        createListing(sellRes, sellAmt, costRes, costAmt);
        setIsCreating(false);
    };

    const allListings = [...marketListings, ...fakeListings];

    return (
        <div className="space-y-4">
             <div className="flex justify-between items-center bg-slate-800 p-3 rounded-xl">
                 <h3 className="font-bold text-emerald-400">Торговые Лавки</h3>
                 <button onClick={() => setIsCreating(!isCreating)} className="bg-emerald-700 p-2 rounded-lg text-white hover:bg-emerald-600">
                     {isCreating ? 'Отмена' : <Plus size={20} />}
                 </button>
             </div>

             {isCreating && (
                 <div className="bg-slate-800 p-4 rounded-xl border border-emerald-600 animate-in fade-in slide-in-from-top-2">
                     <h4 className="font-bold text-white mb-3">Создать Лот</h4>
                     <div className="grid grid-cols-2 gap-4 mb-3">
                         <div>
                             <label className="text-xs text-slate-400">Продаю</label>
                             <select className="w-full bg-slate-900 border border-slate-600 rounded p-1 mb-1 text-sm" value={sellRes} onChange={e => setSellRes(e.target.value as ResourceType)}>
                                {Object.values(ResourceType).filter(r => r !== ResourceType.Population).map(r => <option key={r} value={r}>{r}</option>)}
                             </select>
                             <input type="number" className="w-full bg-slate-900 border border-slate-600 rounded p-1 text-sm" value={sellAmt} onChange={e => setSellAmt(Number(e.target.value))} />
                         </div>
                         <div>
                             <label className="text-xs text-slate-400">Хочу</label>
                             <select className="w-full bg-slate-900 border border-slate-600 rounded p-1 mb-1 text-sm" value={costRes} onChange={e => setCostRes(e.target.value as ResourceType)}>
                                {Object.values(ResourceType).filter(r => r !== ResourceType.Population).map(r => <option key={r} value={r}>{r}</option>)}
                             </select>
                             <input type="number" className="w-full bg-slate-900 border border-slate-600 rounded p-1 text-sm" value={costAmt} onChange={e => setCostAmt(Number(e.target.value))} />
                         </div>
                     </div>
                     <button onClick={handleSubmit} className="w-full bg-emerald-600 text-white font-bold py-2 rounded">Выставить</button>
                 </div>
             )}

             <div className="space-y-2">
                 {allListings.length === 0 ? <p className="text-center text-slate-500">Нет лотов на рынке</p> : 
                 allListings.map(l => (
                     <div key={l.id} className="bg-slate-900/80 border border-slate-700 p-3 rounded-lg flex justify-between items-center">
                         <div>
                             <div className="text-xs text-slate-400 mb-1">{l.sellerName} продает:</div>
                             <div className="font-bold text-emerald-400 text-lg">{l.sellAmount} {l.sellResource}</div>
                         </div>
                         <div className="text-right">
                             <div className="text-xs text-slate-400 mb-1">Цена:</div>
                             <button 
                                onClick={() => l.isPlayerListing ? null : buyListing(l.id) /* Logic for fake buy needs implementing but we reuse buyListing for real ones */}
                                disabled={l.isPlayerListing} // Can't buy own
                                className={`px-3 py-1 rounded font-bold text-sm ${l.isPlayerListing ? 'bg-slate-700 text-slate-500' : 'bg-amber-600 text-white'}`}
                             >
                                 {l.costAmount} {l.costResource}
                             </button>
                         </div>
                     </div>
                 ))}
             </div>
        </div>
    );
};

const TradeRow: React.FC<{ fromLabel: string, toLabel: string, canAfford: boolean, onTrade: () => void, fromRes: ResourceType, fromAmount: number, toRes: ResourceType }> = ({ fromLabel, toLabel, canAfford, onTrade }) => (
    <div className="flex justify-between items-center bg-slate-800 p-3 rounded-lg border border-slate-700">
        <span className="text-sm font-mono text-slate-300">{fromLabel}</span>
        <ArrowRightLeft size={14} className="text-slate-500" />
        <span className="text-sm font-mono text-slate-200">{toLabel}</span>
        <button 
            onClick={onTrade}
            disabled={!canAfford}
            className={`px-3 py-1 text-xs font-bold rounded ${canAfford ? 'bg-amber-600 text-white' : 'bg-slate-700 text-slate-500'}`}
        >
            Обменять
        </button>
    </div>
);

const Shaman: React.FC = () => {
  return (
    <div className="bg-slate-900/80 border border-purple-900/50 rounded-xl p-4 text-center space-y-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-purple-900/10 pointer-events-none"></div>
        <div className="flex justify-center">
            <div className="bg-purple-600/20 p-4 rounded-full animate-pulse">
                <Sparkles className="text-purple-400" size={32} />
            </div>
        </div>
        <h3 className="font-bold text-lg text-purple-400">Лавка Шамана</h3>
        <p className="text-sm text-slate-300">
            "Духи шепчут твое имя... но они требуют жертв."
        </p>
        <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
            <p className="text-xs text-slate-400 italic mb-2">Зелья силы скоро будут доступны...</p>
            <button disabled className="w-full py-2 bg-slate-700 text-slate-500 rounded font-bold cursor-not-allowed">
                Ритуал Силы (Закрыто)
            </button>
        </div>
    </div>
  );
};

const Tavern: React.FC = () => {
  const rumors = [
    "Говорят, в северных горах проснулся Ледяной Гигант.",
    "Ярл из соседнего клана собирает армию.",
    "Если смешать эль с медом, раны заживают быстрее!",
    "Торговцы видели кракена у берегов Англии."
  ];

  return (
    <div className="bg-slate-900/80 border border-amber-900/50 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-3">
            <div className="bg-amber-900/30 p-3 rounded-full">
                <MessageSquare className="text-amber-600" size={24} />
            </div>
            <div>
                <h3 className="font-bold text-lg text-amber-600">Шумная Таверна</h3>
                <p className="text-xs text-slate-400">Слухи, выпивка и драки.</p>
            </div>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h4 className="text-sm font-bold text-viking-gold mb-2">Последние слухи:</h4>
            <ul className="space-y-2">
                {rumors.map((r, i) => (
                    <li key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-amber-700">•</span> {r}
                    </li>
                ))}
            </ul>
        </div>
        
        <button className="w-full py-3 bg-amber-800 hover:bg-amber-700 text-white rounded-lg font-bold shadow-lg transition-colors flex items-center justify-center gap-2">
            <Beer size={18} />
            Купить всем эля (100 Золота)
        </button>
    </div>
  );
};

export default City;
