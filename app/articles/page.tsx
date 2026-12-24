import type { Metadata } from 'next';
import PageTitle from '@/components/PageTitle/PageTitle';
import HabbitsArticles from '@/components/HabbitsArticles/HabbitsArticles';
import Container from "@/components/Container/Container";
import css from './page.module.css';

export const metadata: Metadata = {
  title: 'Статті | Гармонія',
  description: 'Корисні статті про звички, здоров’я, продуктивність та розвиток.',
};

export default function ArticlesPage() {

  return (
    <section className={css.section}>
      <Container className={css.inner}>
      
        <PageTitle>Статті</PageTitle>
        <HabbitsArticles  source="articles" /> 
      </Container>
    </section>
  );
}
// <div className="container"></div>

