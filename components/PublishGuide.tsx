
import React, { useState } from 'react';
// @ts-ignore
import JSZip from 'https://esm.sh/jszip';

interface PublishGuideProps {
  onClose: () => void;
}

const PublishGuide: React.FC<PublishGuideProps> = ({ onClose }) => {
  const [isExporting, setIsExporting] = useState(false);

  const downloadProject = async () => {
    setIsExporting(true);
    const zip = new JSZip();

    // Simulação da estrutura de ficheiros para o ZIP
    const files = {
      'index.html': document.documentElement.outerHTML,
      'metadata.json': '{"name": "Nova Realm: Velocity", "description": "Jogo de aventura no multiverso", "requestFramePermissions": []}',
      'types.ts': `export enum GameState { MENU = 'MENU', DIFFICULTY_SELECT = 'DIFFICULTY_SELECT', PLAYING = 'PLAYING', SHOP = 'SHOP', GAME_OVER = 'GAME_OVER', VICTORY = 'VICTORY', RANKING = 'RANKING', HERO = 'HERO', BATTLE_PASS = 'BATTLE_PASS', PUBLISH_GUIDE = 'PUBLISH_GUIDE' }
export type DifficultyLevel = 'easy' | 'normal' | 'hard';
export interface PlayerStats { level: number; xp: number; coins: number; gems: number; highScore: number; skin: string; unlockedSkins: string[]; skills: string[]; battlePassXP: number; battlePassLevel: number; hasPremiumPass: boolean; unlockedRewards: string[]; isFirstTime: boolean; }
export type MissionType = 'COINS' | 'GEMS' | 'SCORE' | 'OBSTACLES';
export interface Mission { id: string; title: string; description: string; reward: number; target: number; current: number; type: MissionType; completed: boolean; }
export interface ShopItem { id: string; name: string; price: number; currency: 'coins' | 'gems'; image: string; category: 'skin' | 'boost' | 'skill'; description?: string; color?: string; glow?: string; icon?: string; }`,
      'README.md': '# Nova Realm: Velocity\n\nEste jogo foi criado por um jovem programador!\n\n## Como jogar\nBasta abrir o `index.html` ou aceder ao link do GitHub Pages.'
    };

    Object.entries(files).forEach(([path, content]) => {
      zip.file(path, content);
    });

    try {
      const content = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = 'nova-realm-velocity.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Erro ao gerar ZIP:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 animate-in fade-in duration-300">
      <div className="glass-card w-full max-w-5xl h-[90vh] rounded-[3.5rem] overflow-hidden flex flex-col border border-cyan-500/30 shadow-2xl bg-slate-900/40">
        
        <div className="p-8 sm:p-10 border-b border-white/5 flex justify-between items-center bg-black/20">
          <div>
            <h2 className="text-3xl font-orbitron font-black text-cyan-400 italic uppercase">Guia do GitHub</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-1">Como colocar o teu jogo online passo-a-passo</p>
          </div>
          <button onClick={onClose} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/5 text-slate-400 hover:text-white transition-all">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 sm:p-10 space-y-12">
          
          {/* PASSO 1: DOWNLOAD */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950 font-black">1</span>
              <h3 className="text-xl font-orbitron font-bold text-white uppercase italic">Prepara os Ficheiros</h3>
            </div>
            <div className="bg-black/40 p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row items-center gap-6">
              <p className="text-xs text-slate-400 flex-1">
                Primeiro, clica no botão para baixar o código. Depois de baixar, <strong>clica com o botão direito no ficheiro .zip</strong> e escolhe "Extrair Tudo" ou "Unzip". Vais ficar com uma pasta com os teus ficheiros.
              </p>
              <button 
                onClick={downloadProject}
                disabled={isExporting}
                className="px-8 py-4 bg-white text-slate-950 rounded-2xl font-orbitron font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shrink-0"
              >
                {isExporting ? 'A GERAR...' : 'BAIXAR CÓDIGO'}
              </button>
            </div>
          </section>

          {/* PASSO 2: CRIAR REPO */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950 font-black">2</span>
              <h3 className="text-xl font-orbitron font-bold text-white uppercase italic">Cria o Repositório no GitHub</h3>
            </div>
            <div className="bg-black/40 p-6 rounded-3xl border border-white/5 space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Vai a <a href="https://github.com" target="_blank" className="text-cyan-400 underline">GitHub.com</a> e faz login.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 bg-white/5 p-4 rounded-2xl">
                  <i className="fas fa-plus-circle text-cyan-400 mt-1"></i>
                  <p className="text-[11px] text-slate-300">Canto superior direito, clica no botão <strong>+</strong> e depois em <strong>New repository</strong>.</p>
                </div>
                <div className="flex items-start gap-3 bg-white/5 p-4 rounded-2xl">
                  <i className="fas fa-keyboard text-cyan-400 mt-1"></i>
                  <p className="text-[11px] text-slate-300">Dá o nome <code>velocity-game</code> e clica no botão verde <strong>Create repository</strong> ao fundo da página.</p>
                </div>
              </div>
            </div>
          </section>

          {/* PASSO 3: UPLOAD REAL */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950 font-black">3</span>
              <h3 className="text-xl font-orbitron font-bold text-white uppercase italic">Como subir os ficheiros (O Pulo do Gato)</h3>
            </div>
            <div className="bg-cyan-500/5 p-8 rounded-[2.5rem] border border-cyan-500/20 space-y-6">
              <div className="flex flex-col items-center text-center space-y-4 border-b border-white/5 pb-6">
                <i className="fas fa-cloud-arrow-up text-4xl text-cyan-400"></i>
                <p className="text-xs text-white font-bold leading-relaxed">
                  No ecrã que aparecer, procura pela frase pequena que diz:<br/>
                  <span className="text-cyan-400 italic">"uploading an existing file"</span>
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Ação</h4>
                  <p className="text-[11px] text-slate-300">Arrasta <strong>todos</strong> os ficheiros da pasta que extraíste para o quadrado cinzento que aparece no GitHub.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Finalizar</h4>
                  <p className="text-[11px] text-slate-300">Escreve "Primeira versão" na caixa de texto ao fundo e clica no botão verde <strong>Commit changes</strong>.</p>
                </div>
              </div>
            </div>
          </section>

          {/* PASSO 4: PAGES */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-slate-950 font-black">4</span>
              <h3 className="text-xl font-orbitron font-bold text-white uppercase italic">Transformar em Site</h3>
            </div>
            <div className="bg-green-500/5 p-6 rounded-3xl border border-green-500/20 space-y-4">
               <ol className="text-[11px] text-slate-300 space-y-3 list-decimal list-inside">
                 <li>No topo do teu repositório, clica na engrenagem <strong>Settings</strong>.</li>
                 <li>No menu lateral esquerdo, clica em <strong>Pages</strong>.</li>
                 <li>Em "Branch", clica em "None" e escolhe <strong>main</strong>.</li>
                 <li>Clica em <strong>Save</strong>.</li>
               </ol>
               <div className="p-4 bg-green-500/10 rounded-2xl border border-green-500/20">
                 <p className="text-[10px] text-green-400 font-bold uppercase text-center">🎉 FEITO! Espera 1 minuto e o teu link aparecerá no topo dessa página!</p>
               </div>
            </div>
          </section>

        </div>

        <div className="p-8 border-t border-white/5 bg-black/40 flex justify-center">
          <button 
            onClick={onClose}
            className="px-16 py-5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-black rounded-2xl transition-all shadow-xl shadow-cyan-500/20 uppercase tracking-[0.2em] italic active:scale-95"
          >
            ENTENDI TUDO!
          </button>
        </div>
      </div>
    </div>
  );
};

export default PublishGuide;
