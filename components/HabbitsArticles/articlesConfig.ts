import { ArticlesResponse } from '@/types/article';
import { ARTICLES_TABLE } from './articlesTable';

export interface FetchContext {
  page: number;
  perPage: number;
  category?: string;
  authorId?: string;
}

export type FetcherFn = (
  ctx: FetchContext,
  signal?: AbortSignal
) => Promise<ArticlesResponse>;

// [fetcher, desktop, tablet, mobile, showFilters, showPagination]
export type ConfigRow = [FetcherFn, number, number, number, boolean, boolean];

export type ArticlesSource = keyof typeof ARTICLES_TABLE;

export interface PerPageBreakpoints {
  desktop: number;
  tablet: number;
  mobile: number;
}

export interface SourceConfig {
  fetcher: FetcherFn;
  perPage: PerPageBreakpoints;
  showFilters: boolean;
  showPagination: boolean;
}

export const ARTICLES_CONFIG = Object.fromEntries(
  Object.entries(ARTICLES_TABLE).map(
    ([key, [fetcher, desktop, tablet, mobile, showFilters, showPagination]]) => [
      key,
      {
        fetcher,
        perPage: { desktop, tablet, mobile },
        showFilters,
        showPagination,
      },
    ]
  )
) as Record<ArticlesSource, SourceConfig>;