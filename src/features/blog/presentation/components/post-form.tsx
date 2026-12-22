"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useAdminPost,
  useAdminTags,
  useCreatePost,
  useUpdatePost,
  type PostInput,
  type PostStatus,
} from "../hooks/use-blog";

type Props = {
  postId?: string;
  onClose: () => void;
};

const emptyForm: PostInput = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  status: "DRAFT",
  tagIds: [],
};

const inputClass = "h-11 w-full rounded-lg border border-border/70 bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

export function PostForm({ postId, onClose }: Props) {
  const editing = Boolean(postId);
  const postQuery = useAdminPost(postId);
  const tagsQuery = useAdminTags();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost();

  const [form, setForm] = useState<PostInput>(emptyForm);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!postQuery.data) return;
    setForm({
      title: postQuery.data.title,
      slug: postQuery.data.slug,
      excerpt: postQuery.data.excerpt ?? "",
      content: postQuery.data.content,
      status: postQuery.data.status,
      tagIds: postQuery.data.tags.map((item) => item.tag.id),
    });
  }, [postQuery.data]);

  function update<K extends keyof PostInput>(key: K, value: PostInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFormError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const input: PostInput = {
      ...form,
      title: form.title.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt?.trim() || undefined,
      content: form.content.trim(),
    };

    if (input.title.length < 3 || !input.slug || !input.content) {
      setFormError("عنوان، اسلاگ و محتوای مقاله را به‌درستی وارد کنید.");
      return;
    }

    try {
      if (postId) {
        await updatePost.mutateAsync({ id: postId, input });
        toast.success("مقاله با موفقیت ویرایش شد.");
        onClose();
      } else {
        await createPost.mutateAsync(input);
        toast.success("مقاله با موفقیت ایجاد شد.");
        onClose();
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "ذخیره مقاله با مشکل مواجه شد.";

      setFormError(message);
      toast.error(message);
    }
  }

  const saving = createPost.isPending || updatePost.isPending;
  const loading = tagsQuery.isLoading || (editing && postQuery.isLoading);
  const failed = tagsQuery.isError || (editing && postQuery.isError);

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent dir="rtl" className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle>{editing ? "ویرایش مقاله" : "افزودن مقاله جدید"}</DialogTitle>
              <DialogDescription className="mt-2">
                اطلاعات مقاله و وضعیت انتشار را مدیریت کنید.
              </DialogDescription>
            </div>
            <button type="button" onClick={onClose} disabled={saving} aria-label="بستن">
              <X className="size-5" />
            </button>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin" /> در حال دریافت اطلاعات...
          </div>
        ) : failed ? (
          <div className="space-y-3 py-8 text-center text-sm text-destructive">
            دریافت اطلاعات مقاله یا برچسب‌ها با مشکل مواجه شد.
            <button type="button" className="block mx-auto rounded-md border px-4 py-2 text-foreground" onClick={() => { void tagsQuery.refetch(); if (postId) void postQuery.refetch(); }}>
              تلاش مجدد
            </button>
          </div>
        ) : (
          <form id="blog-post-form" onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="blog-title">عنوان مقاله *</label>
              <input id="blog-title" className={inputClass} maxLength={200} value={form.title} onChange={(e) => update("title", e.target.value)} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="blog-slug">اسلاگ *</label>
              <input id="blog-slug" dir="ltr" className={`${inputClass} text-left`} maxLength={180} value={form.slug} onChange={(e) => update("slug", e.target.value)} placeholder="article-url" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="blog-excerpt">خلاصه مقاله</label>
              <textarea id="blog-excerpt" rows={3} maxLength={1000} className="w-full rounded-lg border bg-background p-3 text-sm outline-none focus:border-primary" value={form.excerpt ?? ""} onChange={(e) => update("excerpt", e.target.value)} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="blog-content">متن مقاله *</label>
              <textarea id="blog-content" rows={12} className="w-full rounded-lg border bg-background p-3 text-sm leading-7 outline-none focus:border-primary" value={form.content} onChange={(e) => update("content", e.target.value)} />
              <p className="text-xs text-muted-foreground">در این مرحله متن ساده ذخیره می‌شود؛ ویرایشگر پیشرفته و تصویر جلد را در مرحله بعد اضافه می‌کنیم.</p>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium">برچسب‌ها</span>
              <div className="flex flex-wrap gap-2 rounded-lg border p-3">
                {tagsQuery.data?.length ? tagsQuery.data.map((tag) => (
                  <label key={tag.id} className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
                    <input type="checkbox" checked={form.tagIds.includes(tag.id)} onChange={(e) => update("tagIds", e.target.checked ? [...form.tagIds, tag.id] : form.tagIds.filter((id) => id !== tag.id))} />
                    {tag.name}
                  </label>
                )) : <span className="text-sm text-muted-foreground">هنوز برچسبی ثبت نشده است.</span>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="blog-status">وضعیت انتشار</label>
              <select id="blog-status" className={inputClass} value={form.status} onChange={(e) => update("status", e.target.value as PostStatus)}>
                <option value="DRAFT">پیش‌نویس</option>
                <option value="PUBLISHED">منتشرشده</option>
                <option value="ARCHIVED">آرشیوشده</option>
              </select>
            </div>

            {formError && <p className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">{formError}</p>}
          </form>
        )}

        {!loading && !failed && (
          <div className="flex justify-end gap-2 border-t pt-4">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-lg border px-4 py-2 text-sm">انصراف</button>
            <button type="submit" form="blog-post-form" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm text-primary-foreground disabled:opacity-50">
              {saving && <Loader2 className="size-4 animate-spin" />}
              {saving ? "در حال ذخیره..." : "ذخیره مقاله"}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}