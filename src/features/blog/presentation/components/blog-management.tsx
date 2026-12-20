"use client";

import { useState } from "react";
import { PostManagement } from "./post-management";
import { TagManagement } from "./tag-management";
import { CommentManagement } from "./comment-management";

type BlogTab = "posts" | "tags" | "comments";

const tabs: { id: BlogTab; label: string }[] = [
  { id: "posts", label: "مدیریت مقالات" },
  { id: "tags", label: "مدیریت برچسب‌ها" },
  { id: "comments", label: "مدیریت دیدگاه‌ها" },
];

export function BlogManagement() {
  const [activeTab, setActiveTab] = useState<BlogTab>("posts");

  return (
    <div dir="rtl" className="space-y-6">
      <nav
        aria-label="بخش‌های مدیریت وبلاگ"
        className="flex flex-wrap gap-2 border-b pb-3"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "posts" && <PostManagement />}
      {activeTab === "tags" && <TagManagement />}
      {activeTab === "comments" && <CommentManagement />}
    </div>
  );
}