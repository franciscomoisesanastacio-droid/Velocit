
import React, { useState } from 'react';
import { ShopItem } from '../types';

interface ShopProps {
  onClose: () => void;
  coins: number;
  gems: number;
  ownedSkills: string[];
  unlockedSkins: string[];
  currentSkin: string;
  onBuy: (item: ShopItem) => void;
}

export const SKINS_DATA: (ShopItem & { color: string, glow: string })[] = [
  { id: 'skin_default', name: 'Original', price: 0, currency: 'coins', category: 'skin', color: '#00f2ff', glow: '#0ea5e9', image: '' },
  { id: 'skin_fire', name: 'Ígneo', price: 800, currency: 'coins', category: 'skin', color: '#f97316', glow: '#ff4500', image: '' },
  { id: 'skin_galaxy', name: 'Cósmico', price: 1500, currency: 'coins', category: 'skin', color: '#6366f1', glow: '#a855f7', image: '' },
  { id: 'skin_void', name: 'Vácuo', price: 3000, currency: 'coins', category: 'skin', color: '#1e1b4b', glow: '#4c1d95', image: '' },
  { id: 'skin_cyber', name: 'Cyber-Neon', price: 5000, currency: 'coins', category: 'skin', color: '#ec4899', glow: '#f472b6', image: '' },
  { id: 'skin_emerald', name: 'Esmeralda', price: 30, currency: 'gems', category: 'skin', color: '#10b981', glow: '#34d399', image: '' },
  { id: 'skin_lightning', name: 'Trovão', price: 50, currency: 'gems', category: 'skin', color: '#eab308', glow: '#fde047', image: '' },
  { id: 'skin_gold', name: 'Dourado', price: 100, currency: 'gems', category: 'skin', color: '#fbbf24', glow: '#f59e0b', image: '' },
];

export const SKILLS_DATA: (ShopItem & { icon: string, color: string })[] = [
  { id: 'skill_double_jump', name: 'Salto Duplo', price: 500, currency: 'coins', category: 'skill', description: 'Permite um segundo salto no ar.', icon: 'fa-angles-up', color: '#0ea5e9', image: '' },
  { id: 'skill_shield', name: 'Escudo', price: 1200, currency: 'coins', category: 'skill', description: 'Protege contra um impacto fatal.', icon: 'fa-shield-halved', color: '#f8fafc', image: '' },
  { id: 'skill_magnet', name: 'Ímã Ativo', price: 2500, currency: 'coins', category: 'skill', description: 'Atrai moedas automaticamente.', icon: 'fa-magnet', color: '#fbbf24', image: '' },
  { id: 'skill_slowmo', name: 'Dilatação', price: 4000, currency: 'coins', category: 'skill', description: 'O tempo passa mais devagar.', icon: 'fa-hourglass-half', color: '#10b981', image: '' },
  { id: 'skill_hover', name: 'Propulsor', price: 20, currency: 'gems', category: 'skill', description: 'Flutua brevemente ao pular.', icon: 'fa-wind', color: '#22d3ee', image: '' },
  { id: 'skill_multiplier', name: 'Bônus X2', price: 40, currency: 'gems', category: 'skill', description: 'Dobra os ganhos de moedas.', icon: 'fa-xmark', color: '#f43f5e', image: '' },
];

const Shop: React.FC<ShopProps> = ({ onClose, coins, gems, ownedSkills, unlockedSkins, currentSkin, onBuy }) => {
  const [activeTab, setActiveTab] = useState<'skins' | 'skills'>('skins');

  const renderItem = (item: any) => {
    const itemSkinId = item.id.replace('skin_', '');
    const isOwned = item.category === 'skill' 
      ? ownedSkills.includes(item.id) 
      : item.category === 'skin' ? unlockedSkins.includes(itemSkinId) : false;
    
    const isEquipped = itemSkinId === currentSkin;
    const balance = item.currency === 'coins' ? coins : gems;
    const canAfford = balance >= item.price;

    return (
      <div key={item.id} className="bg-slate-900/90 rounded-[2.5rem] overflow-hidden border border-white/10 flex flex-col shadow-2xl min-h-[280px] relative group transition-all hover:border-cyan-500/30">
        <div className="h-32 sm:h-40 w-full bg-black/40 flex items-center justify-center relative">
          {item.category === 'skin' ? (
            <div className="w-10 h-16 rounded-2xl shadow-2xl transition-transform group-hover:scale-110" style={{ backgroundColor: item.color, boxShadow: `0 0 35px ${item.glow}` }}></div>
          ) : (
            <i className={`fas ${item.icon} text-5xl transition-transform group-hover:scale-110`} style={{ color: item.color, filter: `drop-shadow(0 0 10px ${item.color}66)` }}></i>
          )}
          <div className={`absolute top-3 right-3 px-3 py-1 rounded-full font-orbitron font-black text-[10px] border flex items-center gap-2 ${item.currency === 'coins' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' : 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30'}`}>
            {item.price} <i className={`fas ${item.currency === 'coins' ? 'fa-coins' : 'fa-gem'}`}></i>
          </div>
        </div>
        <div className="p-6 flex flex-col flex-1">
          <h3 className="text-base font-orbitron font-black text-white truncate uppercase italic tracking-wider">{item.name}</h3>
          <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 mb-6 leading-relaxed">{item.description || 'Tecnologia de ponta'}</p>
          <div className="mt-auto">
            {isOwned ? (
              <div className={`w-full py-3 rounded-2xl text-center font-orbitron font-black text-[10px] tracking-widest border ${isEquipped ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40' : 'bg-slate-800 text-slate-500 border-white/5'}`}>
                {isEquipped ? 'EM USO' : 'ADQUIRIDO'}
              </div>
            ) : (
              <button 
                onClick={() => canAfford && onBuy(item)} 
                className={`w-full py-4 rounded-2xl font-orbitron font-black text-[11px] transition-all uppercase tracking-[0.2em] ${!canAfford ? 'bg-rose-950/20 text-rose-500 border border-rose-500/20 grayscale cursor-not-allowed' : 'bg-cyan-500 text-slate-950 shadow-xl shadow-cyan-500/20 hover:scale-[1.03] active:scale-95'}`}
              >
                {!canAfford ? 'SALDO BAIXO' : 'DESBLOQUEAR'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950/98 backdrop-blur-xl p-2 sm:p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-6xl mx-auto h-full rounded-[3.5rem] overflow-hidden flex flex-col border border-white/10 shadow-3xl bg-slate-900/40 relative">
        
        {/* Top Header */}
        <div className="p-6 sm:p-10 flex items-center justify-between border-b border-white/5">
          <div className="flex flex-col">
            <h2 className="text-2xl sm:text-4xl font-orbitron font-black text-white italic uppercase tracking-tighter">Arsenal & Estilo</h2>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-2 bg-yellow-500/10 text-yellow-400 px-4 py-1.5 rounded-full border border-yellow-500/20 text-[11px] font-orbitron font-bold">
                <i className="fas fa-coins"></i> {coins}
              </div>
              <div className="flex items-center gap-2 bg-fuchsia-500/10 text-fuchsia-400 px-4 py-1.5 rounded-full border border-fuchsia-500/20 text-[11px] font-orbitron font-bold">
                <i className="fas fa-gem"></i> {gems}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-14 h-14 flex items-center justify-center rounded-2xl bg-white/5 text-slate-400 border border-white/10 hover:text-white hover:bg-rose-500/20 hover:border-rose-500/40 transition-all">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-black/40 p-2 mx-6 sm:mx-10 mt-6 rounded-2xl border border-white/5 shrink-0">
          <button onClick={() => setActiveTab('skins')} className={`flex-1 py-4 font-orbitron font-black text-[11px] tracking-[0.3em] rounded-xl transition-all ${activeTab === 'skins' ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-slate-300'}`}>TRAJES</button>
          <button onClick={() => setActiveTab('skills')} className={`flex-1 py-4 font-orbitron font-black text-[11px] tracking-[0.3em] rounded-xl transition-all ${activeTab === 'skills' ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-slate-300'}`}>PODERES</button>
        </div>

        {/* Grid Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 pb-32">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {activeTab === 'skins' ? SKINS_DATA.map(renderItem) : SKILLS_DATA.map(renderItem)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;
