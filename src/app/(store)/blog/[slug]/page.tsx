import { PublicBlogPost } from "@/features/blog/presentation/components/public-blog";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  return <PublicBlogPost slug={slug} />;
}