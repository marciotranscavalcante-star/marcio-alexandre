
import React, { useState, useEffect } from 'react';
import { Post } from '../types';
import { fetchNewsByCategory } from '../services/geminiService';

interface DashboardProps {
  posts: Post[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onRead: (id: string) => void;
  onCreate: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ posts: initialPosts, onEdit, onDelete, onRead, onCreate }) => {
  const [selectedCategory, setSelectedCategory] = useState('Tudo');
  const [categoryPosts, setCategoryPosts] = useState<Post[]>(initialPosts);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const categories = ['Tudo', 'Política', 'Economia', 'Esportes', 'Tecnologia', 'Saúde', 'Mundo'];

  // Carrega novas notícias sempre que a categoria mudar
  useEffect(() => {
    const refreshCategory = async () => {
      setIsRefreshing(true);
      const news = await fetchNewsByCategory(selectedCategory);
      // Mescla as notícias buscadas com as locais (se houver)
      setCategoryPosts(news.length > 0 ? news : initialPosts.filter(p => 
        selectedCategory === 'Tudo' || p.category.toLowerCase().includes(selectedCategory.toLowerCase())
      ));
      setIsRefreshing(false);
    };
    refreshCategory();
  }, [selectedCategory, initialPosts]);

  const mainPost = categoryPosts[0];
  const otherPosts = categoryPosts.slice(1);

  return (
    <div className="space-y-8">
      {/* Botão de Menu / Seletor de Categorias */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2 overflow-x-auto no-scrollbar">
        <div className="bg-red-600 text-white px-4 py-2 rounded-xl font-black text-xs uppercase flex items-center gap-2 flex-shrink-0">
          <i className="fas fa-bars"></i> CATEGORIAS
        </div>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            disabled={isRefreshing}
            className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex-shrink-0 ${
              selectedCategory === cat 
                ? 'bg-slate-900 text-white shadow-lg scale-105' 
                : 'text-slate-500 hover:bg-slate-50 border border-transparent'
            } ${isRefreshing ? 'opacity-50' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isRefreshing ? (
        <div className="py-20 flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 font-black uppercase text-xs tracking-[0.2em]">Atualizando {selectedCategory}...</p>
        </div>
      ) : categoryPosts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
          <i className="fas fa-newspaper text-slate-200 text-5xl mb-4"></i>
          <p className="text-slate-400 font-bold uppercase">Nenhuma notícia encontrada nesta categoria.</p>
        </div>
      ) : (
        <>
          {/* Notícia de Destaque */}
          {mainPost && (
            <div 
              className="relative h-[500px] rounded-3xl overflow-hidden cursor-pointer group shadow-2xl border-4 border-white"
              onClick={() => onRead(mainPost.id)}
            >
              <img 
                src={mainPost.image} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                alt={mainPost.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
              <div className="absolute bottom-0 left-0 p-6 md:p-12 w-full lg:w-4/5">
                <div className="flex items-center gap-3 mb-6">
                  <span className="bg-red-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black animate-pulse flex items-center gap-2 shadow-lg">
                    <span className="w-2 h-2 bg-white rounded-full"></span> AO VIVO
                  </span>
                  <span className="bg-white text-black px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg">
                    {mainPost.category}
                  </span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black text-white mb-6 leading-[1.1] group-hover:text-red-500 transition-colors">
                  {mainPost.title}
                </h2>
                <div className="flex items-center gap-6 text-slate-300 text-xs font-bold uppercase tracking-widest">
                  <span className="flex items-center gap-2"><i className="fas fa-clock text-red-500"></i> {new Date(mainPost.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(mainPost.createdAt).toLocaleDateString()}</span>
                  <span className="hidden sm:inline">|</span>
                  <span className="hidden sm:inline">POR {mainPost.author}</span>
                </div>
              </div>
            </div>
          )}

          {/* Grid de Notícias (10 a 15 itens) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {otherPosts.map(post => (
              <div 
                key={post.id} 
                className="bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-red-600 transition-all flex flex-col group shadow-sm hover:shadow-2xl cursor-pointer"
                onClick={() => onRead(post.id)}
              >
                <div className="h-56 relative overflow-hidden">
                  <img src={post.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                  <div className="absolute top-4 left-4">
                    <span className="bg-red-600 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase shadow-lg">
                      {post.category}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="text-[10px] font-black text-slate-400 uppercase mb-3 flex items-center gap-2">
                    <i className="fas fa-calendar-alt text-red-500"></i>
                    {new Date(post.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {new Date(post.createdAt).toLocaleDateString()}
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-4 leading-tight line-clamp-3 group-hover:text-red-600 transition-colors">
                    {post.title}
                  </h3>
                  <div className="mt-auto flex items-center justify-between pt-5 border-t border-slate-50">
                    <span className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-1">
                      <i className="fas fa-plus text-green-500"></i> R$ 0,50
                    </span>
                    <button className="bg-slate-50 text-slate-900 group-hover:bg-red-600 group-hover:text-white w-10 h-10 rounded-full transition-all flex items-center justify-center shadow-inner">
                      <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
