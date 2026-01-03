
export interface Post {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  status: 'draft' | 'published';
  createdAt: number;
  author: string;
  url?: string; // URL da fonte original
  image?: string;
  shopeeUrl?: string; // Link de afiliado Shopee
  shopeeProductImage?: string; // Foto do produto Shopee
}

export interface AIResponse {
  title?: string;
  content?: string;
  excerpt?: string;
  newsItems?: Post[];
}

export interface UserState {
  balance: number;
  lastDailyBonus: number;
}

export enum ViewMode {
  Dashboard = 'dashboard',
  Editor = 'editor',
  Reader = 'reader'
}
