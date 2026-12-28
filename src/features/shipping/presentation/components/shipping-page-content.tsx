"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, CreditCard, MapPin, Package, Plus, Truck } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/features/cart/presentation/hooks/use-cart";
import { createAddressSchema } from "@/features/addresses/presentation/schemas/address.schema";
import { createOrderSchema } from "@/features/orders/presentation/schemas/order.schema";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type Address = {
  id: string;
  title: string | null;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string | null;
  isDefault: boolean;
};

type ShippingMethod = {
  id: string;
  name: string;
  description: string | null;
  baseCost: number;
  isActive: boolean;
  deliveryMinDays: number;
  deliveryMaxDays: number;
};

type Order = {
  id: string;
  orderNumber: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  status: string;
};

type Payment = {
  id: string;
  amount: number;
  status: string;
  trackingCode: string | null;
  referenceId: string | null;
};

type AddressForm = {
  title: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  isDefault: boolean;
};

const emptyAddress: AddressForm = {
  title: "",
  fullName: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
  isDefault: false,
};

const tomanFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${tomanFormatter.format(price)} تومان`;
}

async function request<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "انجام درخواست با مشکل مواجه شد.");
  }

  return result.data;
}

const inputClass =
  "mt-2 h-11 w-full rounded-xl border border-brand-line bg-white px-3 text-sm text-brand-brown outline-none transition focus:border-brand-olive";

const labelClass = "block text-sm font-medium text-brand-brown";

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  multiline = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  multiline?: boolean;
  type?: string;
}) {
  return (
    <label className={labelClass}>
      {label}
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={3}
          className={`${inputClass} h-auto resize-y py-3`}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
      {error ? (
        <span className="mt-1 block text-xs text-brand-danger">{error}</span>
      ) : null}
    </label>
  );
}

export function ShippingPageContent({ userId }: { userId: string }) {
  const { cartQuery } = useCart(true, userId);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [methods, setMethods] = useState<ShippingMethod[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [selectedMethodId, setSelectedMethodId] = useState("");
  const [addressForm, setAddressForm] = useState<AddressForm>(emptyAddress);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
  const [couponCode, setCouponCode] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [startingPayment, setStartingPayment] = useState(false);
  const [completingPayment, setCompletingPayment] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCheckoutData() {
      try {
        const [addressData, methodData] = await Promise.all([
          request<Address[]>("/api/addresses"),
          request<ShippingMethod[]>("/api/shipping-methods"),
        ]);

        if (!active) return;

        setAddresses(addressData);
        setMethods(methodData);
        setSelectedAddressId(
          addressData.find((address) => address.isDefault)?.id ??
            addressData[0]?.id ??
            "",
        );
        setSelectedMethodId(methodData[0]?.id ?? "");
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "دریافت اطلاعات ارسال با مشکل مواجه شد.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCheckoutData();

    try {
      const saved = sessionStorage.getItem("gemma-pending-checkout");
      if (saved) {
        const parsed = JSON.parse(saved) as { order?: Order };
        if (parsed.order?.id) setOrder(parsed.order);
      }
    } catch {
      sessionStorage.removeItem("gemma-pending-checkout");
    }

    return () => {
      active = false;
    };
  }, []);

  const cart = cartQuery.data;
  const hasUnavailableItems =
    cart?.items.some((item) => !item.isAvailable) ?? false;
  const hasDirectDiscount =
    cart?.items.some((item) => item.hasActiveDirectDiscount) ?? false;
  const selectedMethod = methods.find(
    (method) => method.id === selectedMethodId,
  );
  const maxPreparationMinDays = Math.max(
    0,
    ...(cart?.items.map((item) => item.preparationMinDays) ?? []),
  );
  const maxPreparationMaxDays = Math.max(
    0,
    ...(cart?.items.map((item) => item.preparationMaxDays) ?? []),
  );
  const estimatedMinDays =
    maxPreparationMinDays + (selectedMethod?.deliveryMinDays ?? 0);
  const estimatedMaxDays =
    maxPreparationMaxDays + (selectedMethod?.deliveryMaxDays ?? 0);

  function updateAddressField(
    field: keyof AddressForm,
    value: string | boolean,
  ) {
    setAddressForm((current) => ({ ...current, [field]: value }));
    setAddressErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleCreateAddress() {
    setError("");

    const parsed = createAddressSchema.safeParse({
      ...addressForm,
      title: addressForm.title.trim() || null,
      postalCode: addressForm.postalCode.trim() || null,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "");
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setAddressErrors(nextErrors);
      return;
    }

    setSavingAddress(true);

    try {
      const created = await request<Address>("/api/addresses", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });

      setAddresses((current) => [
        created,
        ...current.map((address) =>
          created.isDefault ? { ...address, isDefault: false } : address,
        ),
      ]);
      setSelectedAddressId(created.id);
      setShowAddressForm(false);
      setAddressForm(emptyAddress);
      setAddressErrors({});
      setNotice("آدرس با موفقیت ثبت شد.");
      toast.success("آدرس با موفقیت ثبت شد.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "ثبت آدرس با مشکل مواجه شد.";

      setError(message);
      toast.error(message);
    } finally {
      setSavingAddress(false);
    }
  }

  function getShippingAddress() {
    return addresses.find((address) => address.id === selectedAddressId);
  }

  async function startPaymentForOrder(currentOrder: Order) {
    setError("");
    setStartingPayment(true);

    try {
      const createdPayment = await request<Payment>("/api/payments", {
        method: "POST",
        body: JSON.stringify({ orderId: currentOrder.id }),
      });

      setPayment(createdPayment);
      toast.success("فرایند پرداخت با موفقیت ایجاد شد.");
    } catch (paymentError) {
      const message =
        paymentError instanceof Error
          ? paymentError.message
          : "شروع فرایند پرداخت با مشکل مواجه شد.";

      setError(message);
      toast.error(message);
    } finally {
      setStartingPayment(false);
    }
  }

  async function handleCreateOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const selectedAddress = getShippingAddress();

    if (!cart || cart.items.length === 0) {
      setError("سبد خرید شما خالی است.");
      return;
    }

    if (hasUnavailableItems) {
      setError("ابتدا کالاهای ناموجود یا دارای کمبود موجودی را از سبد خرید حذف کنید.");
      return;
    }

    if (!selectedAddress) {
      setError("لطفاً یک آدرس برای ارسال انتخاب کنید.");
      return;
    }

    if (!selectedMethod) {
      setError("لطفاً روش ارسال را انتخاب کنید.");
      return;
    }

    if (hasDirectDiscount && couponCode.trim()) {
      setError("برای سفارش دارای تخفیف مستقیم، امکان استفاده از کد تخفیف وجود ندارد.");
      return;
    }

    const orderInput = createOrderSchema.safeParse({
      shippingMethodId: selectedMethod.id,
      shippingFullName: selectedAddress.fullName,
      shippingPhone: selectedAddress.phone,
      shippingProvince: selectedAddress.province,
      shippingCity: selectedAddress.city,
      shippingAddress: selectedAddress.address,
      shippingPostalCode: selectedAddress.postalCode,
      note: note.trim() || null,
      couponCode: couponCode.trim() || null,
    });

    if (!orderInput.success) {
      setError(orderInput.error.issues[0]?.message || "اطلاعات سفارش معتبر نیست.");
      return;
    }

    setSubmittingOrder(true);

    try {
      const createdOrder = await request<Order>("/api/orders", {
        method: "POST",
        body: JSON.stringify(orderInput.data),
      });

      setOrder(createdOrder);
      sessionStorage.setItem(
        "gemma-pending-checkout",
        JSON.stringify({ order: createdOrder }),
      );

      await startPaymentForOrder(createdOrder);
    } catch (orderError) {
      const message =
        orderError instanceof Error
          ? orderError.message
          : "ثبت سفارش با مشکل مواجه شد.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handleCompletePayment(outcome: "SUCCESS" | "FAILED") {
    if (!payment || !order) return;

    setCompletingPayment(true);
    setError("");

    try {
      const completedPayment = await request<Payment>(
        `/api/payments/${encodeURIComponent(payment.id)}/mock-complete`,
        {
          method: "POST",
          body: JSON.stringify({ outcome }),
        },
      );

      setPayment(completedPayment);

      if (outcome === "SUCCESS") {
        sessionStorage.removeItem("gemma-pending-checkout");
        setNotice("پرداخت با موفقیت انجام شد و سفارش شما ثبت نهایی شد.");
        toast.success("پرداخت با موفقیت انجام شد.");
      } else {
        setNotice("پرداخت ناموفق بود. می‌توانید دوباره برای همین سفارش اقدام کنید.");
        toast.error("پرداخت ناموفق بود. می‌توانید دوباره تلاش کنید.");
      }
    } catch (paymentError) {
      const message =
        paymentError instanceof Error
          ? paymentError.message
          : "ثبت نتیجه پرداخت با مشکل مواجه شد.";

      setError(message);
      toast.error(message);
    } finally {
      setCompletingPayment(false);
    }
  }

  if (loading || cartQuery.isPending) {
    return (
      <main className="min-h-[65vh] bg-brand-cream px-4 py-16 text-center text-sm text-brand-muted">
        در حال دریافت اطلاعات ارسال و سبد خرید...
      </main>
    );
  }

  if (cartQuery.isError || !cart) {
    return (
      <main className="min-h-[65vh] bg-brand-cream px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center">
          <p className="font-semibold text-brand-brown">دریافت سبد خرید ممکن نشد</p>
          <p className="mt-3 text-sm text-brand-muted">
            {cartQuery.error?.message || "لطفاً دوباره تلاش کنید."}
          </p>
          <button
            type="button"
            onClick={() => cartQuery.refetch()}
            className="mt-5 rounded-full bg-brand-olive px-6 py-3 text-sm text-white"
          >
            تلاش دوباره
          </button>
        </div>
      </main>
    );
  }

  if (order && payment?.status === "SUCCESS") {
    return (
      <main className="min-h-[65vh] bg-brand-cream px-4 py-16">
        <section className="mx-auto max-w-xl rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center">
          <CheckCircle2 className="mx-auto size-14 text-brand-olive" />
          <h1 className="mt-5 text-xl font-semibold text-brand-brown">
            پرداخت با موفقیت انجام شد
          </h1>
          <p className="mt-3 text-sm text-brand-muted">
            سفارش شما با شماره {order.orderNumber} ثبت نهایی شد.
          </p>
          <p className="mt-5 text-lg font-bold text-brand-olive">
            {formatPrice(payment.amount)}
          </p>
        </section>
      </main>
    );
  }

  if (order) {
    return (
      <main className="min-h-[65vh] bg-brand-cream px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-2xl border border-brand-line bg-brand-ivory p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <CreditCard className="size-7 text-brand-olive" />
              <div>
                <h1 className="text-xl font-semibold text-brand-brown">
                  پرداخت آزمایشی
                </h1>
                <p className="mt-1 text-xs text-brand-muted">
                  سفارش {order.orderNumber}
                </p>
              </div>
            </div>

            <div className="mt-7 rounded-xl bg-brand-muted-surface p-5">
              <p className="text-sm text-brand-muted">مبلغ قابل پرداخت</p>
              <p className="mt-2 text-2xl font-bold text-brand-olive">
                {formatPrice(payment?.amount ?? order.total)}
              </p>
            </div>

            {payment?.status === "FAILED" ? (
              <p className="mt-5 rounded-xl bg-brand-danger/10 p-4 text-sm leading-7 text-brand-danger">
                پرداخت قبلی ناموفق بوده است. برای تلاش مجدد، پرداخت جدیدی برای همین سفارش ایجاد کنید.
              </p>
            ) : (
              <p className="mt-5 text-sm leading-7 text-brand-muted">
                این بخش به درگاه بانکی واقعی متصل نیست. برای آزمایش روند خرید، نتیجه پرداخت را انتخاب کنید.
              </p>
            )}

            {payment?.status === "PENDING" ? (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={completingPayment}
                  onClick={() => handleCompletePayment("SUCCESS")}
                  className="h-12 rounded-full bg-brand-olive px-5 text-sm font-medium text-white transition hover:bg-brand-olive-hover disabled:opacity-50"
                >
                  {completingPayment ? "در حال ثبت..." : "شبیه‌سازی پرداخت موفق"}
                </button>
                <button
                  type="button"
                  disabled={completingPayment}
                  onClick={() => handleCompletePayment("FAILED")}
                  className="h-12 rounded-full border border-brand-danger px-5 text-sm font-medium text-brand-danger transition hover:bg-brand-danger/5 disabled:opacity-50"
                >
                  شبیه‌سازی پرداخت ناموفق
                </button>
              </div>
            ) : payment?.status === "FAILED" ? (
              <button
                type="button"
                disabled={startingPayment}
                onClick={() => startPaymentForOrder(order)}
                className="mt-6 h-12 w-full rounded-full bg-brand-olive text-sm font-medium text-white disabled:opacity-50"
              >
                {startingPayment ? "در حال ایجاد پرداخت جدید..." : "تلاش مجدد برای پرداخت"}
              </button>
            ) : !payment ? (
              <button
                type="button"
                disabled={startingPayment}
                onClick={() => startPaymentForOrder(order)}
                className="mt-6 h-12 w-full rounded-full bg-brand-olive text-sm font-medium text-white disabled:opacity-50"
              >
                {startingPayment ? "در حال اتصال..." : "شروع پرداخت"}
              </button>
            ) : (
              <p className="mt-5 rounded-xl bg-brand-muted-surface p-4 text-sm leading-7 text-brand-muted">
                وضعیت فعلی پرداخت: {payment.status}
              </p>
            )}
          </div>
          {error ? (
            <p role="alert" className="mt-4 rounded-xl bg-brand-danger/10 p-4 text-sm text-brand-danger">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p role="status" className="mt-4 rounded-xl bg-brand-muted-surface p-4 text-sm text-brand-brown">
              {notice}
            </p>
          ) : null}
        </div>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return (
      <main className="min-h-[65vh] bg-brand-cream px-4 py-16 text-center">
        <Package className="mx-auto size-12 text-brand-muted" />
        <h1 className="mt-5 text-xl font-semibold text-brand-brown">
          سبد خرید شما خالی است
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          برای ثبت سفارش ابتدا محصولی به سبد خرید اضافه کنید.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-[65vh] bg-brand-cream px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="mb-8">
          <p className="mb-2 text-xs tracking-[0.2em] text-brand-rose-gold">
            GEMMA COLLECTION
          </p>
          <h1 className="text-2xl font-semibold text-brand-brown sm:text-3xl">
            تکمیل سفارش
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            آدرس، روش ارسال و اطلاعات سفارش خود را بررسی کنید.
          </p>
        </div>

        {error ? (
          <p role="alert" className="mb-5 rounded-xl bg-brand-danger/10 p-4 text-sm leading-7 text-brand-danger">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p role="status" className="mb-5 rounded-xl bg-brand-muted-surface p-4 text-sm text-brand-brown">
            {notice}
          </p>
        ) : null}

        <form
          noValidate
          onSubmit={handleCreateOrder}
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
        >
          <div className="min-w-0 space-y-6">
            <section className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <MapPin className="size-5 text-brand-olive" />
                  <h2 className="font-semibold text-brand-brown">آدرس تحویل سفارش</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressForm((current) => !current)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-brand-olive"
                >
                  <Plus size={15} />
                  ثبت آدرس جدید
                </button>
              </div>

              {addresses.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {addresses.map((address) => (
                    <label
                      key={address.id}
                      className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${
                        selectedAddressId === address.id
                          ? "border-brand-olive bg-brand-muted-surface"
                          : "border-brand-line bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingAddress"
                        value={address.id}
                        checked={selectedAddressId === address.id}
                        onChange={() => setSelectedAddressId(address.id)}
                        className="mt-1 accent-brand-olive"
                      />
                      <span className="min-w-0 text-sm leading-7">
                        <span className="block font-semibold text-brand-brown">
                          {address.title || address.fullName}
                          {address.isDefault ? " · پیش‌فرض" : ""}
                        </span>
                        <span className="block text-brand-muted">
                          {address.fullName} · {address.phone}
                        </span>
                        <span className="block text-brand-muted">
                          {address.province}، {address.city}، {address.address}
                        </span>
                        {address.postalCode ? (
                          <span className="block text-xs text-brand-muted">
                            کد پستی: {address.postalCode}
                          </span>
                        ) : null}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="mt-5 rounded-xl bg-brand-muted-surface p-4 text-sm leading-7 text-brand-muted">
                  هنوز آدرسی ثبت نکرده‌اید. برای ادامه، یک آدرس جدید وارد کنید.
                </p>
              )}

              {showAddressForm ? (
                <div className="mt-5 border-t border-brand-line pt-5">
                  <h3 className="mb-4 text-sm font-semibold text-brand-brown">
                    اطلاعات آدرس جدید
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="عنوان آدرس"
                      value={addressForm.title}
                      onChange={(value) => updateAddressField("title", value)}
                      error={addressErrors.title}
                      placeholder="مثلاً خانه یا محل کار"
                    />
                    <Field
                      label="نام و نام خانوادگی گیرنده"
                      value={addressForm.fullName}
                      onChange={(value) => updateAddressField("fullName", value)}
                      error={addressErrors.fullName}
                    />
                    <Field
                      label="شماره تماس"
                      value={addressForm.phone}
                      onChange={(value) => updateAddressField("phone", value)}
                      error={addressErrors.phone}
                      type="tel"
                    />
                    <Field
                      label="استان"
                      value={addressForm.province}
                      onChange={(value) => updateAddressField("province", value)}
                      error={addressErrors.province}
                    />
                    <Field
                      label="شهر"
                      value={addressForm.city}
                      onChange={(value) => updateAddressField("city", value)}
                      error={addressErrors.city}
                    />
                    <Field
                      label="کد پستی"
                      value={addressForm.postalCode}
                      onChange={(value) => updateAddressField("postalCode", value)}
                      error={addressErrors.postalCode}
                    />
                    <div className="sm:col-span-2">
                      <Field
                        label="نشانی کامل"
                        value={addressForm.address}
                        onChange={(value) => updateAddressField("address", value)}
                        error={addressErrors.address}
                        multiline
                      />
                    </div>
                  </div>
                  <label className="mt-4 flex items-center gap-2 text-xs text-brand-muted">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(event) =>
                        updateAddressField("isDefault", event.target.checked)
                      }
                      className="accent-brand-olive"
                    />
                    ثبت به‌عنوان آدرس پیش‌فرض
                  </label>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={savingAddress}
                      onClick={handleCreateAddress}
                      className="h-10 rounded-full bg-brand-olive px-5 text-xs font-medium text-white disabled:opacity-50"
                    >
                      {savingAddress ? "در حال ثبت..." : "ذخیره آدرس"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddressForm(false);
                        setAddressErrors({});
                      }}
                      className="h-10 rounded-full border border-brand-line px-5 text-xs text-brand-muted"
                    >
                      انصراف
                    </button>
                  </div>
                </div>
              ) : null}
            </section>

            <section className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <Truck className="size-5 text-brand-olive" />
                <h2 className="font-semibold text-brand-brown">روش ارسال</h2>
              </div>
              {methods.length === 0 ? (
                <p className="mt-5 rounded-xl bg-brand-muted-surface p-4 text-sm text-brand-muted">
                  در حال حاضر روش ارسال فعالی تعریف نشده است.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {methods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 ${
                        selectedMethodId === method.id
                          ? "border-brand-olive bg-brand-muted-surface"
                          : "border-brand-line bg-white"
                      }`}
                    >
                      <span className="flex min-w-0 gap-3">
                        <input
                          type="radio"
                          name="shippingMethod"
                          value={method.id}
                          checked={selectedMethodId === method.id}
                          onChange={() => setSelectedMethodId(method.id)}
                          className="mt-1 accent-brand-olive"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-brand-brown">
                            {method.name}
                          </span>
                          {method.description ? (
                            <span className="mt-1 block text-xs leading-6 text-brand-muted">
                              {method.description}
                            </span>
                          ) : null}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold text-brand-olive">
                        {method.baseCost === 0 ? "رایگان" : formatPrice(method.baseCost)}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6">
              <h2 className="font-semibold text-brand-brown">کد تخفیف و توضیحات</h2>
              <label className="mt-5 block text-sm font-medium text-brand-brown">
                کد تخفیف
                <input
                  value={couponCode}
                  onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
                  disabled={hasDirectDiscount}
                  placeholder={hasDirectDiscount ? "برای این سفارش قابل استفاده نیست" : "کد تخفیف را وارد کنید"}
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-brand-muted-surface`}
                />
              </label>
              {hasDirectDiscount ? (
                <p className="mt-2 text-xs leading-6 text-brand-muted">
                  چون حداقل یکی از کالاهای سبد خرید تخفیف مستقیم دارد، امکان استفاده از کد تخفیف وجود ندارد.
                </p>
              ) : null}
              <label className={`${labelClass} mt-5`}>
                توضیحات سفارش (اختیاری)
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                  placeholder="اگر نکته‌ای درباره سفارش دارید بنویسید."
                  className={`${inputClass} h-auto resize-y py-3`}
                />
              </label>
            </section>
          </div>

          <aside className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-semibold text-brand-brown">خلاصه سفارش</h2>
            <div className="mt-5 space-y-4 border-b border-brand-line pb-5">
              {cart.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-3 text-xs">
                  <span className="min-w-0 leading-6 text-brand-muted">
                    {item.productName} × {tomanFormatter.format(item.quantity)}
                  </span>
                  <span className="shrink-0 font-medium text-brand-brown">
                    {formatPrice(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-4 text-sm">
              {cart.items.some((item) => item.hasActiveDirectDiscount) ? (
                <div className="flex justify-between gap-3 text-brand-rose-gold">
                  <span>مجموع سود شما</span>
                  <span className="font-semibold">
                    {formatPrice(
                      cart.items.reduce(
                        (total, item) =>
                          total +
                          (item.hasActiveDirectDiscount &&
                          item.compareAtPrice !== null &&
                          item.compareAtPrice > item.price
                            ? (item.compareAtPrice - item.price) * item.quantity
                            : 0),
                        0,
                      ),
                    )}
                  </span>
                </div>
              ) : null}<div className="flex justify-between gap-3 text-brand-muted">
                <span>جمع کالاها</span>
                <span className="font-medium text-brand-brown">
                  {formatPrice(cart.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between gap-3 text-brand-muted">
                <span>هزینه ارسال</span>
                <span className="font-medium text-brand-brown">
                  {selectedMethod
                    ? selectedMethod.baseCost === 0
                      ? "رایگان"
                      : formatPrice(selectedMethod.baseCost)
                    : "—"}
                </span>
              </div>
              {selectedMethod ? (
                <div className="flex justify-between gap-3 text-brand-muted">
                  <span>زمان تقریبی تحویل</span>
                  <span className="font-medium text-brand-brown">
                    {estimatedMinDays === estimatedMaxDays
                      ? `${estimatedMinDays.toLocaleString("fa-IR")} روز`
                      : `${estimatedMinDays.toLocaleString("fa-IR")} تا ${estimatedMaxDays.toLocaleString("fa-IR")} روز`}
                  </span>
                </div>
              ) : null}            </div>
            <div className="mt-5 border-t border-brand-line pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-brand-brown">
                  مبلغ تقریبی قابل پرداخت
                </span>
                <span className="text-lg font-bold text-brand-olive">
                  {formatPrice(cart.totalPrice + (selectedMethod?.baseCost ?? 0))}
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-6 text-brand-muted">
                مبلغ نهایی و تخفیف احتمالی پس از بررسی سفارش در سرور محاسبه می‌شود.
              </p>
            </div>
            <button
              type="submit"
              disabled={
                submittingOrder ||
                cart.items.length === 0 ||
                hasUnavailableItems ||
                methods.length === 0 ||
                (!selectedAddressId && !showAddressForm)
              }
              className="mt-6 h-12 w-full rounded-full bg-brand-olive text-sm font-medium text-white transition hover:bg-brand-olive-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submittingOrder ? "در حال ثبت سفارش..." : "ثبت سفارش و ادامه پرداخت"}
            </button>
            {hasUnavailableItems ? (
              <p className="mt-3 text-xs leading-6 text-brand-danger">
                برای ادامه، کالاهای ناموجود یا دارای کمبود موجودی را از سبد خرید حذف کنید.
              </p>
            ) : null}
          </aside>
        </form>
      </div>
    </main>
  );
}