import ArticlePageContent from "@/components/ArticlePage/ArticlePage";

type Props = {
  params: Promise<{ articleId: string }>;
};

export default async function ArticlePage({ params }: Props) {
  const { articleId } = await params;
  return <ArticlePageContent articleId={articleId} />;
}
