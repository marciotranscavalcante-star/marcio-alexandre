
import React, { useState, useEffect } from 'react';
import { Post, ViewMode, UserState } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import Reader from './components/Reader';
import { fetchBreakingNews } from './services/geminiService';

const App: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.Dashboard);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = localStorage.getItem('user_wallet');
    return saved ? JSON.parse(saved) : { balance: 0, lastDailyBonus: 0 };
  });

  // Carregar notícias e posts salvos
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      
      // Carrega posts criados pelo usuário do LocalStorage
      const savedPosts = localStorage.getItem('user_posts');
      const localPosts = savedPosts ? JSON.parse(savedPosts) : [];
      
      // Carrega notícias reais via API
      try {
        const news = await fetchBreakingNews();
        setPosts([...localPosts, ...news]);
      } catch (error) {
        console.error("Erro ao carregar notícias:", error);
        setPosts(localPosts);
      } finally {
        setLoading(false);
      }
      
      // Bônus diário de R$ 5,00
      const today = new Date().setHours(0,0,0,0);
      if (userState.lastDailyBonus < today) {
        const newState = { ...userState, balance: userState.balance + 5.00, lastDailyBonus: today };
        setUserState(newState);
        localStorage.setItem('user_wallet', JSON.stringify(newState));
      }
    };
    loadInitialData();
  }, []);

  const handleReadPost = (id: string) => {
    setSelectedPostId(id);
    setCurrentView(ViewMode.Reader);
    
    // Incrementa saldo ao ler (R$ 0,50)
    const newState = { ...userState, balance: userState.balance + 0.50 };
    setUserState(newState);
    localStorage.setItem('user_wallet', JSON.stringify(newState));
  };

  const handleSavePost = (newPost: Post) => {
    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    
    // Salva posts locais separadamente para persistência
    const savedPosts = localStorage.getItem('user_posts');
    const localPosts = savedPosts ? JSON.parse(savedPosts) : [];
    localStorage.setItem('user_posts', JSON.stringify([newPost, ...localPosts]));
    
    setCurrentView(ViewMode.Dashboard);
  };

  const currentPost = selectedPostId ? posts.find(p => p.id === selectedPostId) : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        onNavigate={(view) => setCurrentView(view)} 
        currentView={currentView}
        onNewPost={() => setCurrentView(ViewMode.Editor)}
        balance={userState.balance}
      />
      
      {/* Ticker de Notícias Dinâmico */}
      <div className="marquee-container">
        <div className="marquee-content">
          {posts.length > 0 ? (
            posts.slice(0, 10).map(p => `🚨 ${p.title} • `).join('')
          ) : (
            "AGUARDANDO CONEXÃO COM O SATÉLITE... ATUALIZAÇÕES EM SEGUNDOS... "
          )}
          🚨 BRASIL URGENTE AI: O SEU PORTAL 24 HORAS NO AR 🚨
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-20 h-20 border-8 border-red-600 border-t-transparent rounded-full animate-spin mb-8"></div>
            <h2 className="text-2xl font-black text-slate-900 animate-pulse italic">ESTABELECENDO CONEXÃO SEGURA...</h2>
            <p className="text-slate-400 mt-2 font-bold">Buscando 15 notícias de última hora por categoria</p>
          </div>
        ) : (
          <>
            {currentView === ViewMode.Dashboard && (
              <Dashboard 
                posts={posts} 
                onEdit={(id) => { setSelectedPostId(id); setCurrentView(ViewMode.Editor); }} 
                onDelete={(id) => {
                  const updated = posts.filter(p => p.id !== id);
                  setPosts(updated);
                  localStorage.setItem('user_posts', JSON.stringify(updated.filter(p => p.id.startsWith('user-'))));
                }}
                onRead={handleReadPost}
                onCreate={() => setCurrentView(ViewMode.Editor)}
              />
            )}
            
            {currentView === ViewMode.Editor && (
              <Editor 
                post={currentPost || undefined} 
                onSave={handleSavePost}
                onCancel={() => setCurrentView(ViewMode.Dashboard)}
              />
            )}

            {currentView === ViewMode.Reader && currentPost && (
              <Reader 
                post={currentPost} 
                onBack={() => setCurrentView(ViewMode.Dashboard)}
                onEdit={() => setCurrentView(ViewMode.Editor)}
              />
            )}
          </>
        )}
      </main>

      <footer className="bg-slate-950 text-white pt-20 pb-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-red-600 px-3 py-1 rounded font-news text-2xl italic">BRASIL</div>
                <div className="text-2xl font-black">URGENTE.AI</div>
              </div>
              <p className="text-slate-400 max-w-md leading-relaxed">
                A tecnologia a serviço da informação rápida. Receba notícias de Política, Economia e Mundo 
                antes de todo mundo, com a curadoria inteligente da nossa IA.
              </p>
            </div>
            <div>
              <h4 className="font-black uppercase text-sm mb-6 text-red-500 tracking-widest">Editorias</h4>
              <ul className="space-y-3 text-slate-400 font-bold text-sm">
                <li className="hover:text-white cursor-pointer">Política Nacional</li>
                <li className="hover:text-white cursor-pointer">Mercado Financeiro</li>
                <li className="hover:text-white cursor-pointer">Tecnologia & Games</li>
                <li className="hover:text-white cursor-pointer">Saúde Pública</li>
              </ul>
            </div>
            <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
              <h4 className="font-black uppercase text-[10px] mb-4 text-slate-500 tracking-widest text-center">STATUS DO SERVIDOR</h4>
              <div className="flex flex-col items-center">
                <div className="text-green-500 font-black text-2xl mb-1">ONLINE</div>
                <div className="text-[10px] text-slate-500 uppercase">100% Funcional</div>
                <div className="mt-4 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 w-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-900 pt-8 flex flex-col md:row items-center justify-between gap-4 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">
            <span>© 2024 BRASIL URGENTE AI - TODOS OS DIREITOS RESERVADOS</span>
            <div className="flex gap-6">
              <span className="hover:text-white cursor-pointer">Privacidade</span>
              <span className="hover:text-white cursor-pointer">Anuncie</span>
              <span className="hover:text-white cursor-pointer">Contato</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
