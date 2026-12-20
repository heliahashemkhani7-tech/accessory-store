"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BlogPost } from "../hooks/use-blog";
import { toast } from "sonner";

type ApiResponse<T> = { success: boolean; data: T; message?: string };
type PostsResult = { items: BlogPost[]; pagination: { totalItems: number; totalPages: number } };

export function PublicBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/blog/posts?page=1&limit=12")
      .then(async (response) => {
        const result = (await response.json()) as ApiResponse<PostsResult>;
        if (!response.ok || !result.success) throw new Error(result.message || "دریافت مقالات با مشکل مواجه شد.");
        if (active) setPosts(result.data.items);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "دریافت مقالات با مشکل مواجه شد.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div dir="rtl" className="mx-auto w-full max-w-7xl space-y-8 px-4 py-12">
      <header className="space-y-3">
        <p className="text-sm tracking-widest text-muted-foreground">GEMMA JOURNAL</p>
        <h1 className="text-3xl font-semibold">مجله GEMMA</h1>
        <p className="max-w-2xl text-sm leading-7 text-muted-foreground">ایده‌ها، راهنماها و مطالبی درباره دنیای اکسسوری و زیبایی جزئیات.</p>
      </header>

      {loading ? <p className="py-16 text-center text-sm text-muted-foreground">در حال دریافت مقالات...</p> :
        error ? <p className="py-16 text-center text-sm text-destructive">{error}</p> :
        !posts.length ? <p className="py-16 text-center text-sm text-muted-foreground">هنوز مقاله‌ای منتشر نشده است.</p> :
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="overflow-hidden rounded-xl border bg-background">
              {post.coverImage && <Link href={`/blog/${post.slug}`}><img src={post.coverImage} alt={post.title} className="aspect-[16/10] w-full object-cover" /></Link>}
              <div className="space-y-3 p-5">
                <div className="flex flex-wrap gap-2">
                  {post.tags.map(({ tag }) => <span key={tag.id} className="rounded-full bg-muted px-2.5 py-1 text-xs">{tag.name}</span>)}
                </div>
                <h2 className="text-lg font-semibold leading-8"><Link href={`/blog/${post.slug}`} className="hover:text-primary">{post.title}</Link></h2>
                {post.excerpt && <p className="line-clamp-3 text-sm leading-7 text-muted-foreground">{post.excerpt}</p>}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{post.author?.name || "تحریریه GEMMA"}</span>
                  <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("fa-IR") : ""}</span>
                </div>
                <Link href={`/blog/${post.slug}`} className="inline-block text-sm font-medium text-primary">ادامه مطلب ←</Link>
              </div>
            </article>
          ))}
        </div>}
    </div>
  );
}

export function PublicBlogPost({ slug }: { slug: string }) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comments, setComments] = useState<Array<{ id: string; name: string | null; content: string; createdAt: string }>>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  async function loadComments() {
    const response = await fetch(`/api/blog/posts/${encodeURIComponent(slug)}/comments?page=1&limit=20`);
    const result = (await response.json()) as ApiResponse<{ items: typeof comments }>;
    if (response.ok && result.success) setComments(result.data.items);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`/api/blog/posts/${encodeURIComponent(slug)}`).then(async (response) => {
        const result = (await response.json()) as ApiResponse<BlogPost>;
        if (!response.ok || !result.success) throw new Error(result.message || "مقاله پیدا نشد.");
        if (active) setPost(result.data);
      }),
      loadComments(),
    ])
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "دریافت مقاله با مشکل مواجه شد."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    try {
      const response = await fetch(`/api/blog/posts/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, content }),
      });
      const result = (await response.json()) as ApiResponse<unknown>;
      if (!response.ok || !result.success) throw new Error(result.message || "ثبت دیدگاه با مشکل مواجه شد.");
      setContent("");
      toast.success(result.message || "دیدگاه ثبت شد و پس از تأیید نمایش داده می‌شود.");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "ثبت دیدگاه با مشکل مواجه شد.");
    } finally {
      setSending(false);
    }
  }

  if (loading) return <p className="py-24 text-center text-sm">در حال دریافت مقاله...</p>;
  if (error || !post) return <p className="py-24 text-center text-sm text-destructive">{error || "مقاله پیدا نشد."}</p>;

  return (
    <article dir="rtl" className="mx-auto w-full max-w-4xl px-4 py-12">
      <Link href="/blog" className="text-sm text-muted-foreground hover:text-primary">← بازگشت به مجله</Link>
      <header className="mb-8 mt-6 space-y-4">
        <div className="flex flex-wrap gap-2">{post.tags.map(({ tag }) => <span key={tag.id} className="rounded-full bg-muted px-3 py-1 text-xs">{tag.name}</span>)}</div>
        <h1 className="text-3xl font-semibold leading-relaxed">{post.title}</h1>
        <p className="text-sm text-muted-foreground">{post.author?.name || "تحریریه GEMMA"} · {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("fa-IR") : ""}</p>
      </header>
      {post.coverImage && <img src={post.coverImage} alt={post.title} className="mb-8 max-h-[520px] w-full rounded-xl object-cover" />}
      {post.excerpt && <p className="mb-8 border-r-2 border-primary pr-4 text-base leading-9 text-muted-foreground">{post.excerpt}</p>}
      <div className="whitespace-pre-wrap break-words text-base leading-9">{post.content}</div>

      <section className="mt-16 space-y-6 border-t pt-8">
        <h2 className="text-xl font-semibold">دیدگاه‌ها</h2>
        {comments.length ? comments.map((comment) => (
          <div key={comment.id} className="space-y-2 rounded-lg border p-4">
            <div className="flex justify-between gap-3 text-sm"><strong>{comment.name || "کاربر"}</strong><span className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleDateString("fa-IR")}</span></div>
            <p className="text-sm leading-7">{comment.content}</p>
          </div>
        )) : <p className="text-sm text-muted-foreground">هنوز دیدگاهی ثبت نشده است.</p>}

        <form onSubmit={submitComment} className="space-y-3 rounded-xl border p-5">
          <h3 className="font-medium">ثبت دیدگاه جدید</h3>
          <p className="text-xs text-muted-foreground">دیدگاه شما پس از بررسی و تأیید منتشر خواهد شد.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="نام شما" className="h-10 rounded-lg border bg-background px-3 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ایمیل" className="h-10 rounded-lg border bg-background px-3 text-sm" />
          </div>
          <textarea required minLength={3} maxLength={3000} value={content} onChange={(e) => setContent(e.target.value)} placeholder="دیدگاه شما..." rows={5} className="w-full rounded-lg border bg-background p-3 text-sm" />
          <button disabled={sending} className="rounded-lg bg-primary px-5 py-2.5 text-sm text-primary-foreground disabled:opacity-50">{sending ? "در حال ارسال..." : "ارسال دیدگاه"}</button>
        </form>
      </section>
    </article>
  );
}