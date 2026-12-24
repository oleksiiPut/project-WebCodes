//export default function ArticlesPage() {
//return <h1>Статті </h1>;
//}
  
import type { Metadata } from 'next';
import PageTitle from '@/components/PageTitle/PageTitle';
import HabbitsArticles from '@/components/HabbitsArticles/HabbitsArticles';
import css from './page.module.css';

export const metadata: Metadata = {
  title: 'Статті | Гармонія',
  description: 'Корисні статті про звички, здоров’я, продуктивність та розвиток.',
};

export default function ArticlesPage() {

  return (
    <section className={css.section}>
      <div className="container">
        <PageTitle>Статті</PageTitle>
        <HabbitsArticles showFilters={true} />
      </div>
    </section>
  );
}
/*
showFilters={false}
fetchArticles={({ page, perPage }) =>getArticles(page, perPage)} 
*/

