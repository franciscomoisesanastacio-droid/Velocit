
import React from 'react';
import { PlayerStats } from '../types';

interface BattlePassProps {
  stats: PlayerStats;
  onClose: () => void;
  onClaim: (rewardId: string, rewardType: string, amount: number) => void;
}

const REWARDS = [
  { id: 'bp_1', level: 1, type: 'coins', amount: 100, name: 'Bônus de Moedas' },
  { id: 'bp_2', level: 2, type: 'gems', amount: 2, name: 'Gemas Iniciais' },
  { id: 'bp_3', level: 3, type: 'coins', amount: 250, name: 'Pacote de Créditos' },
  { id: 'bp_4', level: 4, type: 'skill', amount: 1, name: 'Salto Duplo (Trial)', itemId: 'skill_double_jump' },
  { id: 'bp_5', level: 5, type: 'gems', amount: 5, name: 'Gemas de Elite' },
  { id: 'bp_6', level: 6, type: 'coins', amount: 500, name: 'Grande Fortuna' },
  { id: 'bp_7', level: 8, type: 'gems', amount: 10, name: 'Tesouro de Cristal' },
  { id: 'bp_8', level: 10, type: 'skin', amount: 1, name: 'Traje Neon Ghost', itemId: 'skin_epic' },
];

const BattlePass: React.FC<BattlePassProps> = ({ stats, onClose, onClaim }) => {
  const currentXP = stats.battlePassXP % 1000;
  const progress = (currentXP / 1000) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 animate-in fade-in zoom-in duration-300">
      <div className="glass-card w-full max-w-4xl max-h-[85vh] rounded-[2.5rem] overflow-hidden flex flex-col border border-purple-500/30">
        {/* Header BP */}
        <div className="p-8 bg-gradient-to-r from-purple-900/40 to-blue-900/40 border-b border-white/10">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-4xl font-orbitron font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 italic uppercase">Bounty Pass</h2>
              <p className="text-slate-400 text-sm font-bold tracking-widest uppercase mt-1">Temporada 1: Origens Elementais</p>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <i className="fas fa-times-circle text-3xl"></i>
            </button>
          </div>

          <div className="flex items-center gap-6 bg-black/40 p-4 rounded-2xl border border-white/5">
            <div className="w-16 h-16 rounded-xl bg-purple-600 flex flex-col items-center justify-center shadow-lg shadow-purple-900/40">
              <span className="text-[10px] font-bold text-purple-200">NÍVEL</span>
              <span className="text-2xl font-black text-white">{stats.battlePassLevel}</span>
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-xs font-bold text-purple-400 mb-2 uppercase tracking-widest">
                <span>Progresso da Temporada</span>
                <span>{currentXP} / 1000 XP</span>
              </div>
              <div className="h-4 bg-slate-900 rounded-full overflow-hidden p-1 border border-white/10">
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Rewards List */}
        <div className="flex-1 overflow-x-auto p-8 flex gap-6 items-center bg-slate-950/50">
          {REWARDS.map((reward) => {
            const isUnlocked = stats.battlePassLevel >= reward.level;
            const isClaimed = stats.unlockedRewards.includes(reward.id);
            
            return (
              <div key={reward.id} className={`flex-shrink-0 w-48 h-64 rounded-3xl border-2 transition-all flex flex-col items-center justify-center p-4 relative ${
                isUnlocked 
                  ? 'bg-purple-900/20 border-purple-500/50 shadow-lg shadow-purple-500/10' 
                  : 'bg-slate-900/40 border-white/5 grayscale'
              }`}>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 border border-white/10 uppercase tracking-widest">
                  NÍVEL {reward.level}
                </div>
                
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-4 ${isUnlocked ? 'text-purple-400' : 'text-slate-600'}`}>
                   {reward.type === 'coins' && <i className="fas fa-coins text-4xl text-yellow-500"></i>}
                   {reward.type === 'gems' && <i className="fas fa-gem text-4xl text-fuchsia-500"></i>}
                   {reward.type === 'skin' && <i className="fas fa-user-shield text-4xl text-cyan-400"></i>}
                   {reward.type === 'skill' && <i className="fas fa-bolt text-4xl text-blue-400"></i>}
                </div>

                <h3 className="text-center font-bold text-sm text-white mb-2">{reward.name}</h3>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-4">
                  {reward.amount} {reward.type}
                </p>

                {isUnlocked && !isClaimed ? (
                  <button 
                    onClick={() => onClaim(reward.id, reward.type, reward.amount)}
                    className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition-all"
                  >
                    RESGATAR
                  </button>
                ) : isClaimed ? (
                  <div className="text-green-500 font-black text-xs uppercase flex items-center gap-1">
                    <i className="fas fa-check-circle"></i> RESGATADO
                  </div>
                ) : (
                  <div className="text-slate-600 font-black text-[10px] uppercase flex items-center gap-1">
                    <i className="fas fa-lock"></i> BLOQUEADO
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-purple-950/20 text-center text-[10px] text-purple-400 font-bold uppercase tracking-widest">
          O Passe de Batalha expira em 24 dias. Jogue para desbloquear tudo!
        </div>
      </div>
    </div>
  );
};

export default BattlePass;
