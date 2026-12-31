import {
  getArticles,
  getPopularArticles,
  getSavedArticles,
  getAuthorProfile,
  getOwnArticles
} from '@/lib/api/clientApi';
import { ConfigRow } from './articlesConfig';

/**
 * Таблиця налаштувань списків статей для різних сторінок.
 * Формат рядка:
 *        [  FetcherFn,     number, number, number, boolean,            boolean         ]
 * назва: [функціяЗапиту, desktop, tablet, mobile, показуватиФільтри, показуватиПагінацію]
 */
export const ARTICLES_TABLE = {
  articles: [({ page, perPage, category }, s) => getArticles({ page, perPage, category }, s), 9, 8, 8, true,  true ],
  home:     [({ perPage }) => getPopularArticles(perPage),                                    3, 4, 4, false, false],
  history:  [({ perPage }) => getPopularArticles(perPage),                                    3, 2, 3, false, false],
  saved:    [({ page, perPage }, s) => getSavedArticles(page, perPage, s),                          6, 6, 6, false, true ],
  author:   [({ authorId, page, perPage }, s) => getAuthorProfile(authorId!, page, perPage, s), 6, 6, 6, false, true ],
  my:       [({ page, perPage }, s) => getOwnArticles(page, perPage, s),                       6, 6, 6, false, true ],
} satisfies Record<string, ConfigRow>;

