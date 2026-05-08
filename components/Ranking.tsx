
import React from 'react';

interface RankingProps {
  onClose: () => void;
  playerScore: number;
}

const MOCK_RANKING = [
  { name: 'CyberDash', score: 15420, level: 42 },
  { name: 'NeonPulse', score: 12850, level: 38 },
  { name: 'VoidWalker', score: 11200, level: 35 },
  { name: 'SpeedGhost', score: 9800, level: 30 },
  { name: 'NovaKing', score: 8500, level: 28 },
];

const Ranking: React.FC<RankingProps> = ({ onClose, playerScore }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 animate-in slide-in-from-bottom duration-300">
      <div className="glass-card w-full max-w-lg rounded-[2.5rem] overflow-hidden flex flex-col border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.2)]">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-4xl font-orbitron font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 italic uppercase">Ranking Global</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <i className="fas fa-times-circle text-2xl"></i>
            </button>
          </div>

          <div className="space-y-3">
            {MOCK_RANKING.map((player, index) => (
              <div key={index} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/30 border border-white/5 group hover:bg-purple-500/10 hover:border-purple-500/30 transition-all">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-orbitron font-black text-lg ${index === 0 ? 'bg-yellow-500 text-slate-950' : 'bg-slate-700 text-slate-300'}`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-white">{player.name}</span>
                    <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded text-slate-400 font-bold uppercase">LV {player.level}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-orbitron font-bold text-purple-400">{player.score}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">PONTOS</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-2xl border border-purple-500/20 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold">128</div>
              <span className="font-bold text-slate-300">VOCÊ</span>
            </div>
            <div className="font-orbitron font-bold text-white text-xl">{playerScore}</div>
          </div>

          <button 
            onClick={onClose}
            className="w-full mt-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl font-orbitron font-bold text-white shadow-lg shadow-purple-900/40 hover:scale-[1.02] active:scale-95 transition-all"
          >
            VOLTAR AO JOGO
          </button>
        </div>
      </div>
    </div>
  );
};

export default Ranking;
