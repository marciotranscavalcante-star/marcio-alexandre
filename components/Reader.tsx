
import React from 'react';
import { Post } from '../types';

interface ReaderProps {
  post: Post;
  onBack: () => void;
  onEdit: () => void;
}

const Reader: React.FC<ReaderProps> = ({ post, onBack, onEdit }) => {
  const shareText = encodeURIComponent(`${post.title}\nLeia no Brasil Urgente: ${window.location.href}`);
  const whatsappUrl = `https://wa.me/?text=${shareText}`;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <button 
        onClick={onBack}
        className="mb-6 text-slate-500 hover:text-red-600 flex items-center gap-2 font-black uppercase text-xs tracking-widest transition-colors"
      >
        <i className="fas fa-chevron-left text-lg"></i>
        Portal de Notícias
      </button>

      <article className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="relative h-[450px]">
          <img src={post.image} className="w-full h-full object-cover" alt="" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex items-end p-8 md:p-12">
            <div>
              <span className="bg-red-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase mb-4 inline-block">
                {post.category}
              </span>
              <h1 className="text-4xl md:text-6xl font-black text-white leading-tight uppercase italic tracking-tighter">
                {post.title}
              </h1>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-16">
          <div className="flex flex-wrap items-center justify-between gap-6 mb-12 pb-8 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-white text-3xl italic font-black">
                BU
              </div>
              <div>
                <div className="font-black text-slate-900 uppercase text-sm">{post.author}</div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
                  <i className="fas fa-clock text-red-500"></i> {new Date(post.createdAt).toLocaleDateString()} às {new Date(post.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="bg-green-500 text-white px-6 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-lg shadow-green-100">
                <i className="fab fa-whatsapp text-lg"></i> WHATSAPP
              </a>
            </div>
          </div>

          <div 
            className="prose prose-slate prose-lg max-w-none text-slate-800 leading-relaxed font-serif first-letter:text-7xl first-letter:font-black first-letter:text-red-600 first-letter:mr-4 first-letter:float-left"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Oferta Shopee com FOTO */}
          {post.shopeeUrl && (
            <div className="mt-16 bg-gradient-to-br from-[#ff4d00] to-[#ff7d00] p-1 rounded-[40px] shadow-2xl overflow-hidden group">
              <div className="bg-white p-8 md:p-12 rounded-[36px] flex flex-col md:flex-row items-center gap-10">
                {post.shopeeProductImage && (
                  <div className="relative w-48 h-48 md:w-64 md:h-64 flex-shrink-0">
                    <img src={post.shopeeProductImage} className="w-full h-full object-contain rounded-3xl" alt="Produto" />
                    <div className="absolute -top-4 -left-4 bg-orange-600 text-white px-4 py-2 rounded-xl font-black text-[10px] shadow-xl animate-bounce">
                      MENOR PREÇO!
                    </div>
                  </div>
                )}
                
                <div className="text-center md:text-left flex-grow">
                  <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                    <img src="https://logodownload.org/wp-content/uploads/2021/03/shopee-logo-0.png" className="h-6" alt="Shopee" />
                    <span className="text-orange-600 font-black text-xs uppercase tracking-widest">Oferta da Notícia</span>
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 mb-4 leading-tight">Adquira agora com desconto exclusivo!</h3>
                  <p className="text-slate-500 font-medium mb-8">Esta oferta foi selecionada baseada no conteúdo desta notícia. Estoque limitado.</p>
                  <a 
                    href={post.shopeeUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-block bg-[#ff4d00] hover:bg-slate-900 text-white px-12 py-5 rounded-full font-black text-xl shadow-2xl transition-all hover:scale-105 active:scale-95 w-full md:w-auto text-center"
                  >
                    COMPRAR NA SHOPEE <i className="fas fa-shopping-bag ml-3"></i>
                  </a>
                </div>
              </div>
            </div>
          )}

          {post.url && (
            <div className="mt-16 pt-8 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fonte Oficial:</span>
              <a href={post.url} target="_blank" rel="noreferrer" className="text-red-600 font-black text-[10px] uppercase hover:underline">
                Acessar Site Original <i className="fas fa-external-link-alt ml-2"></i>
              </a>
            </div>
          )}
        </div>
      </article>

      <div className="fixed bottom-10 right-10 z-50">
        <div className="bg-green-600 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 font-black border-4 border-white animate-pulse">
          <i className="fas fa-coins text-yellow-300 text-xl"></i>
          +R$ 0,50 RECEBIDO!
        </div>
      </div>
    </div>
  );
};

export default Reader;
