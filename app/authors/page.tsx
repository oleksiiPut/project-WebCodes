import type { Metadata } from 'next';
import AuthorsClient from '@/components/AuthorsClient/AuthorsClient';
import PageTitle from '@/components/PageTitle/PageTitle';

export function generateMetadata(): Metadata {
  return { title: 'Автори | Щоденці' };
}

export default function AuthorsPage() {
  return (
    <section className="surface">
      <div className="container">
        <PageTitle>Щоденці</PageTitle>
        <AuthorsClient />
      </div>
    </section>
  );
}
