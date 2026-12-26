"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Search } from "lucide-react";

type StorefrontSuggestion = {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  image: {
    url: string;
    alt: string;
  } | null;
  price: number;
  inStock: boolean;
};

type SuggestionsResponse = {
  success: boolean;
  data: StorefrontSuggestion[];
  message?: string;
};

type StorefrontSearchProps = {
  variant: "desktop" | "mobile";
};

const tomanFormatter = new Intl.NumberFormat("fa-IR");

export function StorefrontSearch({ variant }: StorefrontSearchProps) {
  const router = useRouter();
  const id = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<StorefrontSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const normalizedQuery = query.trim();
  const showDropdown = isOpen && normalizedQuery.length >= 2;

  useEffect(() => {
    if (normalizedQuery.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setIsLoading(true);

      try {
        const response = await fetch(
          `/api/storefront/search/suggestions?q=${encodeURIComponent(normalizedQuery)}`,
          { signal: controller.signal },
        );

        const result = (await response.json()) as SuggestionsResponse;

        if (!response.ok || !result.success) {
          setSuggestions([]);
          return;
        }

        setSuggestions(result.data);
        setActiveIndex(-1);
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 280);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [normalizedQuery]);

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) =>
        current >= suggestions.length - 1 ? 0 : current + 1,
      );
      return;
    }

    if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
      return;
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      const selected = suggestions[activeIndex];

      if (selected) {
        event.preventDefault();
        setIsOpen(false);
        router.push(`/products/${selected.slug}`);
      }
    }
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        action="/products"
        method="GET"
        role="search"
        onSubmit={() => setIsOpen(false)}
        className={
          variant === "desktop"
            ? "group flex h-12 w-full max-w-[34rem] items-center gap-3 rounded-full border border-brand-line/80 bg-background/80 px-2 pl-3 transition-all duration-300 hover:border-brand-rose-gold/50 focus-within:border-brand-rose-gold focus-within:bg-card focus-within:shadow-md focus-within:shadow-brand-rose-gold/5"
            : "flex h-11 w-full items-center gap-3 rounded-full border border-brand-line/80 bg-background/80 px-4 transition-all duration-300 focus-within:border-brand-rose-gold focus-within:bg-card focus-within:shadow-sm"
        }
      >
        {variant === "mobile" && (
          <Search
            size={18}
            strokeWidth={1.8}
            className="shrink-0 text-brand-muted"
            aria-hidden="true"
          />
        )}

        <input
          type="search"
          name="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (normalizedQuery.length >= 2) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            variant === "desktop"
              ? "نام محصول یا دسته‌بندی مورد نظرتان را جست‌وجو کنید..."
              : "جست‌وجوی محصولات GEMMA..."
          }
          aria-label="جست‌وجوی محصولات"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={`${id}-suggestions`}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-brand-muted/80"
        />

        {variant === "desktop" && (
          <button
            type="submit"
            aria-label="جست‌وجو"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-olive text-primary-foreground transition-all duration-300 hover:bg-brand-olive-hover hover:shadow-md"
          >
            <Search size={17} strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div
          id={`${id}-suggestions`}
          role="listbox"
          aria-label="پیشنهادهای جست‌وجو"
          className="absolute inset-x-0 top-full z-[100000] mt-2 overflow-hidden rounded-2xl border border-brand-line/80 bg-card shadow-xl"
        >
          {isLoading ? (
            <p className="px-4 py-5 text-center text-sm text-brand-muted">
              در حال جست‌وجو...
            </p>
          ) : suggestions.length > 0 ? (
            <div className="max-h-[min(65vh,26rem)] overflow-y-auto p-2">
              {suggestions.map((product, index) => (
                <a
                  key={product.id}
                  href={`/products/${product.slug}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-xl p-2 text-right transition-colors ${
                    activeIndex === index
                      ? "bg-brand-rose-gold/10"
                      : "hover:bg-muted/60"
                  }`}
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {product.image?.url && (
                      <Image
                        src={product.image.url}
                        alt={product.image.alt}
                        fill
                        sizes="56px"
                        unoptimized
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {product.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-brand-muted">
                      {product.categoryName}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {tomanFormatter.format(product.price)} تومان
                    </p>
                  </div>

                  <span
                    className={`shrink-0 text-xs ${
                      product.inStock ? "text-emerald-700" : "text-brand-muted"
                    }`}
                  >
                    {product.inStock ? "موجود" : "ناموجود"}
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <p className="px-4 py-5 text-center text-sm text-brand-muted">
              محصولی با این عبارت پیدا نشد.
            </p>
          )}
        </div>
      )}
    </div>
  );
}