"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Props = {
  categoryId: string;
  categoryName: string;
};

type Column = { key: string; label: string; unit?: string | null };
type Guide = {
  title: string;
  description: string | null;
  instructions: string | null;
  imageUrl: string | null;
  columns: Column[];
  rows: Record<string, string>[];
};

const emptyGuide: Guide = {
  title: "راهنمای انتخاب سایز",
  description: "",
  instructions: "",
  imageUrl: "",
  columns: [
    { key: "size", label: "سایز", unit: null },
    { key: "measurement", label: "اندازه", unit: "میلی‌متر" },
  ],
  rows: [{ size: "نمونه", measurement: "—" }],
};

export function CategorySizeGuideEditor({ categoryId, categoryName }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [guide, setGuide] = useState<Guide>(emptyGuide);
  const [columnsText, setColumnsText] = useState(JSON.stringify(emptyGuide.columns, null, 2));
  const [rowsText, setRowsText] = useState(JSON.stringify(emptyGuide.rows, null, 2));

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const response = await fetch(`/api/admin/categories/${categoryId}/size-guide`);
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "دریافت راهنما ناموفق بود.");

        const data = result.data as Guide | null;
        const next = data ?? emptyGuide;
        if (!cancelled) {
          setGuide(next);
          setColumnsText(JSON.stringify(next.columns, null, 2));
          setRowsText(JSON.stringify(next.rows, null, 2));
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "خطا در دریافت راهنما");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [open, categoryId]);

  async function save() {
    setSaving(true);
    try {
      const columns = JSON.parse(columnsText) as Column[];
      const rows = JSON.parse(rowsText) as Record<string, string>[];

      const response = await fetch(`/api/admin/categories/${categoryId}/size-guide`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...guide, columns, rows }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "ذخیره راهنما ناموفق بود.");
      }

      toast.success("راهنمای سایز ذخیره شد.");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "اطلاعات جدول معتبر نیست.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm("راهنمای سایز این دسته‌بندی حذف شود؟")) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/categories/${categoryId}/size-guide`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "حذف راهنما ناموفق بود.");
      toast.success("راهنمای سایز حذف شد.");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف راهنما ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-primary hover:underline">
        راهنمای سایز
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>راهنمای سایز {categoryName}</DialogTitle>
            <DialogDescription>
              ستون‌ها و ردیف‌ها را متناسب با نوع محصولات این دسته‌بندی تعریف کنید.
            </DialogDescription>
          </DialogHeader>

          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">در حال دریافت اطلاعات...</p>
          ) : (
            <div className="space-y-4">
              <label className="block space-y-1">
                <span className="text-sm font-medium">عنوان راهنما</span>
                <input className="w-full rounded-lg border bg-background px-3 py-2" value={guide.title}
                  onChange={(e) => setGuide({ ...guide, title: e.target.value })} />
              </label>

              <label className="block space-y-1">
                <span className="text-sm font-medium">توضیحات کوتاه</span>
                <textarea className="w-full rounded-lg border bg-background px-3 py-2" rows={2}
                  value={guide.description ?? ""}
                  onChange={(e) => setGuide({ ...guide, description: e.target.value })} />
              </label>

              <label className="block space-y-1">
                <span className="text-sm font-medium">روش اندازه‌گیری و نکات</span>
                <textarea className="w-full rounded-lg border bg-background px-3 py-2" rows={3}
                  value={guide.instructions ?? ""}
                  onChange={(e) => setGuide({ ...guide, instructions: e.target.value })} />
              </label>

              <label className="block space-y-1">
                <span className="text-sm font-medium">آدرس تصویر (اختیاری)</span>
                <input dir="ltr" className="w-full rounded-lg border bg-background px-3 py-2"
                  value={guide.imageUrl ?? ""}
                  onChange={(e) => setGuide({ ...guide, imageUrl: e.target.value })} />
              </label>

              <label className="block space-y-1">
                <span className="text-sm font-medium">ستون‌های جدول (JSON)</span>
                <textarea dir="ltr" className="min-h-36 w-full rounded-lg border bg-background px-3 py-2 font-mono text-xs"
                  value={columnsText} onChange={(e) => setColumnsText(e.target.value)} />
              </label>

              <label className="block space-y-1">
                <span className="text-sm font-medium">ردیف‌های جدول (JSON)</span>
                <textarea dir="ltr" className="min-h-44 w-full rounded-lg border bg-background px-3 py-2 font-mono text-xs"
                  value={rowsText} onChange={(e) => setRowsText(e.target.value)} />
              </label>

              <p className="text-xs leading-6 text-muted-foreground">
                کلید هر ستون باید در تمام ردیف‌ها وجود داشته باشد. واحد اندازه‌گیری را می‌توانید برای هر ستون جداگانه تعیین کنید.
              </p>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>انصراف</Button>
            <Button type="button" variant="outline" disabled={saving || loading} onClick={remove}>حذف راهنما</Button>
            <Button type="button" disabled={saving || loading} onClick={save}>
              {saving ? "در حال ذخیره..." : "ذخیره راهنما"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}