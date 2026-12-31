export interface Article {
  _id: string;
  img: string;
  title: string;
  article: string;
  category: {
    _id: string;
    name: string;
    slug?: string;
  };
  rate: number;
  ownerId: { 
    _id: string; 
    name: string; 
    avatarUrl?: string 
  };
  date: string;
}

export interface ArticlesResponse {
  page: number;
  perPage: number;
  totalArticles: number;
  totalPages: number;
  articles: Article[];
}

export interface Category {
  _id: string;
  name: string;
}
//#7
export interface GetArticlesParams {
  page?: number;
  perPage?: number;
  category?: string;
  type?: 'popular';
}
//#7
