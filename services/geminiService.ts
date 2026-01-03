
import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse, Post } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchNewsByCategory = async (category: string = 'Brasil'): Promise<Post[]> => {
  const date = new Date().toLocaleDateString('pt-BR');
  const query = category === 'Tudo' ? 'últimas notícias urgentes Brasil agora' : `últimas notícias sobre ${category} Brasil hoje`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Busque EXATAMENTE 15 notícias reais, verídicas e recentes sobre ${query} hoje (${date}). 
    Para cada notícia, forneça:
    1. Título impactante.
    2. Conteúdo detalhado (mínimo 3 parágrafos).
    3. Um resumo (excerpt) para o card.
    4. A URL original da fonte (G1, CNN, R7, etc).
    5. A categoria correta.
    Retorne em JSON estruturado.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            excerpt: { type: Type.STRING },
            category: { type: Type.STRING },
            url: { type: Type.STRING }
          },
          required: ["title", "content", "excerpt", "category", "url"]
        }
      }
    }
  });

  try {
    const rawData = JSON.parse(response.text || "[]");
    return rawData.map((item: any, index: number) => {
      // Distribui os horários nos últimos 60 minutos
      const newsDate = new Date(Date.now() - (index * 4 * 60000));
      
      return {
        ...item,
        id: `news-${newsDate.getTime()}-${index}`,
        status: 'published',
        createdAt: newsDate.getTime(),
        author: "Redação Brasil Urgente",
        image: `https://picsum.photos/seed/${index + newsDate.getTime()}/1200/800`,
        shopeeUrl: '',
        shopeeProductImage: ''
      };
    });
  } catch (e) {
    console.error("Erro ao processar notícias:", e);
    return [];
  }
};

export const fetchBreakingNews = async (): Promise<Post[]> => {
  return fetchNewsByCategory('Tudo');
};

export const generateBlogPost = async (topic: string): Promise<AIResponse> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Gere uma notícia profissional sobre: "${topic}".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          excerpt: { type: Type.STRING }
        },
        required: ["title", "content", "excerpt"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const improveContent = async (content: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Refine este texto jornalístico para máxima clareza e impacto:\n\n${content}`,
  });
  return response.text || content;
};
