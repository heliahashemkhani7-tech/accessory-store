export type GuestCartItem = {
  variantId: string;
  productSlug: string;
  quantity: number;
};

export type GuestWishlistItem = {
  productId: string;
  productSlug: string;
};

const CART_KEY = "gemma:guest-cart";
const WISHLIST_KEY = "gemma:guest-wishlist";
const STORAGE_EVENT = "gemma:guest-commerce-updated";

function readStorage<T>(key: string): T[] {
  if (typeof window === "undefined") return [];

  try {
    const value = window.localStorage.getItem(key);
    if (!value) return [];

    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, items: T[]) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
}

export type GuestSavedCartSnapshot = {
  id: string;
  items: GuestCartItem[];
  savedAt: string;
};

const SAVED_CARTS_KEY = "gemma:guest-saved-carts";

export function getGuestSavedCarts(): GuestSavedCartSnapshot[] {
  return readStorage<GuestSavedCartSnapshot>(SAVED_CARTS_KEY);
}

export function saveGuestCartSnapshot(
  items: GuestCartItem[],
): GuestSavedCartSnapshot {
  if (items.length === 0) {
    throw new Error("Cannot save an empty cart.");
  }

  const snapshot: GuestSavedCartSnapshot = {
    id: window.crypto.randomUUID(),
    items: items.map((item) => ({ ...item })),
    savedAt: new Date().toISOString(),
  };

  writeStorage(SAVED_CARTS_KEY, [
    snapshot,
    ...getGuestSavedCarts(),
  ]);

  return snapshot;
}
export function getGuestCart(): GuestCartItem[] {
  return readStorage<GuestCartItem>(CART_KEY);
}

export function saveGuestCart(items: GuestCartItem[]) {
  writeStorage(CART_KEY, items);
}

export function addGuestCartItem(item: GuestCartItem) {
  if (!Number.isInteger(item.quantity) || item.quantity < 1) {
    throw new Error("تعداد محصول باید عدد صحیحی بین ۱ تا ۱۰۰ باشد.");
  }

  const items = getGuestCart();
  const existing = items.find((current) => current.variantId === item.variantId);
  const nextQuantity = (existing?.quantity ?? 0) + item.quantity;

  if (nextQuantity > 100) {
    throw new Error("تعداد هر تنوع محصول در سبد خرید نمی‌تواند بیشتر از ۱۰۰ باشد.");
  }

  if (existing) {
    existing.quantity = nextQuantity;
  } else {
    items.push(item);
  }

  saveGuestCart(items);
  return items;
}

export function updateGuestCartItem(variantId: string, quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    throw new Error("تعداد محصول باید عدد صحیحی بین ۱ تا ۱۰۰ باشد.");
  }

  const items = getGuestCart().map((item) =>
    item.variantId === variantId ? { ...item, quantity } : item,
  );

  saveGuestCart(items);
  return items;
}

export function removeGuestCartItem(variantId: string) {
  const items = getGuestCart().filter(
    (item) => item.variantId !== variantId,
  );

  saveGuestCart(items);
  return items;
}

export function clearGuestCart() {
  saveGuestCart([]);
}

export function getGuestWishlist(): GuestWishlistItem[] {
  return readStorage<GuestWishlistItem>(WISHLIST_KEY);
}

export function saveGuestWishlist(items: GuestWishlistItem[]) {
  writeStorage(WISHLIST_KEY, items);
}

export function toggleGuestWishlistItem(item: GuestWishlistItem) {
  const items = getGuestWishlist();
  const exists = items.some(
    (current) => current.productId === item.productId,
  );

  const nextItems = exists
    ? items.filter((current) => current.productId !== item.productId)
    : [...items, item];

  saveGuestWishlist(nextItems);
  return { items: nextItems, isFavorite: !exists };
}

export function removeGuestWishlistItem(productId: string) {
  const items = getGuestWishlist().filter(
    (item) => item.productId !== productId,
  );

  saveGuestWishlist(items);
  return items;
}

export function clearGuestWishlist() {
  saveGuestWishlist([]);
}

export function subscribeToGuestCommerce(
  callback: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(STORAGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(STORAGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

const PENDING_MERGE_KEY = "gemma:guest-commerce-pending-merge";

export type GuestCommerceMergeSnapshot = {
  operationId: string;
  cart: Array<{
    variantId: string;
    quantity: number;
  }>;
  wishlist: Array<{
    productId: string;
  }>;
  completionCart?: GuestCartItem[];
  completionWishlist?: GuestWishlistItem[];
};

export function prepareGuestCommerceMerge():
  | GuestCommerceMergeSnapshot
  | null {
  if (typeof window === "undefined") return null;

  try {
    const pending = window.localStorage.getItem(PENDING_MERGE_KEY);

    if (pending) {
      const parsed = JSON.parse(pending) as GuestCommerceMergeSnapshot;

      if (
        typeof parsed.operationId === "string" &&
        Array.isArray(parsed.cart) &&
        Array.isArray(parsed.wishlist)
      ) {
        return parsed;
      }
    }

    const cart = getGuestCart().map(({ variantId, quantity }) => ({
      variantId,
      quantity,
    }));

    const wishlist = getGuestWishlist().map(({ productId }) => ({
      productId,
    }));

    if (cart.length === 0 && wishlist.length === 0) {
      return null;
    }

    const snapshot: GuestCommerceMergeSnapshot = {
      operationId: window.crypto.randomUUID(),
      cart,
      wishlist,
    };

    window.localStorage.setItem(
      PENDING_MERGE_KEY,
      JSON.stringify(snapshot),
    );

    return snapshot;
  } catch {
    throw new Error(
      "Ø°Ø®ÛŒØ±Ù‡ Ø§Ø·Ù„Ø§Ø¹Ø§Øª Ù…ÙˆÙ‚Øª Ø¨Ø±Ø§ÛŒ Ø§Ù†ØªÙ‚Ø§Ù„ Ø¨Ù‡ Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ Ø§Ù†Ø¬Ø§Ù… Ù†Ø´Ø¯.",
    );
  }
}

export function completeGuestCommerceMerge(operationId: string) {
  if (typeof window === "undefined") return;

  const pendingValue = window.localStorage.getItem(PENDING_MERGE_KEY);

  if (!pendingValue) return;

  const pending = JSON.parse(
    pendingValue,
  ) as GuestCommerceMergeSnapshot;

  if (pending.operationId !== operationId) {
    throw new Error("شناسه عملیات انتقال اطلاعات مطابقت ندارد.");
  }

  if (!pending.completionCart || !pending.completionWishlist) {
    const mergedQuantities = new Map(
      pending.cart.map((item) => [item.variantId, item.quantity]),
    );

    const completionCart = getGuestCart()
      .map((item) => ({
        ...item,
        quantity:
          item.quantity - (mergedQuantities.get(item.variantId) ?? 0),
      }))
      .filter((item) => item.quantity > 0);

    const mergedProductIds = new Set(
      pending.wishlist.map((item) => item.productId),
    );

    const completionWishlist = getGuestWishlist().filter(
      (item) => !mergedProductIds.has(item.productId),
    );

    pending.completionCart = completionCart;
    pending.completionWishlist = completionWishlist;

    window.localStorage.setItem(
      PENDING_MERGE_KEY,
      JSON.stringify(pending),
    );
  }

  saveGuestCart(pending.completionCart);
  saveGuestWishlist(pending.completionWishlist);

  window.localStorage.removeItem(PENDING_MERGE_KEY);
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
}


export function deleteGuestSavedCart(id: string) {
  writeStorage(
    SAVED_CARTS_KEY,
    getGuestSavedCarts().filter((cart) => cart.id !== id),
  );
}
