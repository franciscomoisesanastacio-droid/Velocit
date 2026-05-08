
import React from 'react';
import { PlayerStats } from '../types';
import { SKINS_DATA } from './Shop';

interface HeroProfileProps {
  stats: PlayerStats;
  onClose: () => void;
  onSelectSkin: (skinId: string) => void;
}

const HeroProfile: React.FC<HeroProfileProps> = ({ stats, onClose, onSelectSkin }) => {
  const nextLevelXp = stats.level * 1000;
  const progress = (stats.xp / nextLevelXp) * 100;

  // Filtra apenas os trajes que o jogador JÁ COMPROU (estão em unlockedSkins)
  const mySkins = SKINS_DATA.filter(skin => 
    stats.unlockedSkins.includes(skin.id.replace('skin_', ''))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 animate-in fade-in duration-300">
      <div className="glass-card w-full max-w-5xl h-[85vh] rounded-[3.5rem] overflow-hidden flex flex-col border border-cyan-500/30 shadow-2xl">
        <div className="p-8 sm:p-14 overflow-y-auto flex-1">
          <div className="flex flex-col md:flex-row gap-16 items-start">
            
            {/* Avatar e Progresso */}
            <div className="w-full md:w-1/3 flex flex-col items-center text-center space-y-8">
              <div className="relative">
                <div className="w-48 h-48 rounded-[3rem] bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-1 shadow-[0_0_60px_rgba(6,182,212,0.3)]">
                  <div className="w-full h-full rounded-[2.8rem] bg-slate-950 flex items-center justify-center overflow-hidden relative">
                    {/* Preview do Traje Atual */}
                    <div 
                      className="w-16 h-28 rounded-2xl"
                      style={{ 
                        backgroundColor: SKINS_DATA.find(s => s.id === `skin_${stats.skin}`)?.color || '#0ea5e9',
                        boxShadow: `0 0 30px ${SKINS_DATA.find(s => s.id === `skin_${stats.skin}`)?.glow || '#0ea5e9'}`
                      }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent"></div>
                  </div>
                </div>
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-cyan-500 text-slate-950 font-orbitron font-black px-6 py-2 rounded-2xl text-sm border-4 border-slate-950 shadow-xl">
                  LV {stats.level}
                </div>
              </div>

              <div className="w-full space-y-4">
                <h2 className="text-4xl font-orbitron font-black text-white uppercase italic tracking-tighter">Explorador Velocity</h2>
                <div className="bg-slate-900/60 p-5 rounded-3xl border border-white/5">
                  <div className="flex justify-between text-[11px] font-black mb-3 uppercase tracking-widest text-slate-500">
                    <span>Experiência</span>
                    <span>{stats.xp} / {nextLevelXp}</span>
                  </div>
                  <div className="h-3 bg-black rounded-full overflow-hidden p-0.5 border border-white/5">
                    <div className="h-full bg-cyan-500 rounded-full shadow-[0_0_15px_#06b6d4]" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Coleção de Trajes */}
            <div className="w-full md:w-2/3 space-y-10">
               <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xs font-orbitron font-black text-cyan-400 uppercase tracking-[0.4em] italic">Meus Equipamentos ({mySkins.length})</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                    {mySkins.map((skin) => {
                      const skinId = skin.id.replace('skin_', '');
                      const isEquipped = stats.skin === skinId;
                      return (
                        <button 
                          key={skin.id}
                          onClick={() => onSelectSkin(skinId)}
                          className={`group relative p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-4 ${
                            isEquipped 
                              ? 'bg-cyan-500/10 border-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.1)] scale-105' 
                              : 'bg-black/40 border-white/5 hover:border-white/20 active:scale-95'
                          }`}
                        >
                          <div 
                            className="w-12 h-20 rounded-2xl shadow-2xl transition-transform group-hover:scale-110"
                            style={{ backgroundColor: skin.color, boxShadow: `0 0 25px ${skin.glow}44` }}
                          ></div>
                          <span className={`text-[10px] font-black uppercase tracking-widest text-center ${isEquipped ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                            {skin.name}
                          </span>
                          
                          {isEquipped && (
                            <div className="absolute top-3 right-3 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-[10px] text-slate-950 border-2 border-slate-950">
                               <i className="fas fa-check"></i>
                            </div>
                          )}
                          {!isEquipped && (
                             <div className="absolute inset-0 bg-cyan-500/0 hover:bg-cyan-500/5 rounded-[2rem] transition-colors"></div>
                          )}
                        </button>
                      );
                    })}
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-6">
                  <div className="bg-slate-900/60 p-6 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
                    <i className="fas fa-trophy text-yellow-500 text-2xl mb-2"></i>
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Recorde Atual</span>
                    <span className="text-3xl font-orbitron font-black text-white">{stats.highScore}</span>
                  </div>
                  <div className="bg-slate-900/60 p-6 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
                    <i className="fas fa-bolt text-purple-500 text-2xl mb-2"></i>
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Habilidades</span>
                    <span className="text-3xl font-orbitron font-black text-white">{stats.skills.length}</span>
                  </div>
               </div>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-white/5 bg-slate-900/40 flex justify-center">
          <button 
            onClick={onClose}
            className="px-16 py-5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-black rounded-2xl transition-all shadow-xl shadow-cyan-500/20 uppercase tracking-[0.2em] italic active:scale-95"
          >
            CONFIRMAR EQUIPAMENTO
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroProfile;
