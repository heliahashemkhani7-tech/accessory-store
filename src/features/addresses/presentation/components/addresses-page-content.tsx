"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Home,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  createAddressSchema,
  type CreateAddressSchemaInput,
} from "../schemas/address.schema";

import {
  useAddresses,
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
  useSetDefaultAddress,
} from "../hooks/use-addresses";

type AddressItem = {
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

const emptyFormValues: CreateAddressSchemaInput = {
  title: "",
  fullName: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
  isDefault: false,
};

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "درخواست با مشکل مواجه شد.";
}

export function AddressesPageContent() {
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] =
    useState<AddressItem | null>(null);
  const [addressToDelete, setAddressToDelete] =
    useState<AddressItem | null>(null);

  const {
    data: addresses = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useAddresses();

  const createMutation = useCreateAddress();
  const updateMutation = useUpdateAddress();
  const deleteMutation = useDeleteAddress();
  const defaultMutation = useSetDefaultAddress();

  const form = useForm<CreateAddressSchemaInput>({
    resolver: zodResolver(createAddressSchema),
    defaultValues: emptyFormValues,
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;

  function openCreateDialog() {
    setEditingAddress(null);
    form.reset({
      ...emptyFormValues,
      isDefault: addresses.length === 0,
    });
    setFormDialogOpen(true);
  }

  function openEditDialog(address: AddressItem) {
    setEditingAddress(address);
    form.reset({
      title: address.title ?? "",
      fullName: address.fullName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      address: address.address,
      postalCode: address.postalCode ?? "",
      isDefault: address.isDefault,
    });
    setFormDialogOpen(true);
  }

  async function handleSave(data: CreateAddressSchemaInput) {
    const payload: CreateAddressSchemaInput = {
      ...data,
      title: data.title?.trim() || null,
      postalCode: data.postalCode?.trim() || null,
    };

    try {
      if (editingAddress) {
        await updateMutation.mutateAsync({
          addressId: editingAddress.id,
          data: payload,
        });
        toast.success("آدرس با موفقیت ویرایش شد.");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("آدرس جدید با موفقیت ثبت شد.");
      }

      setFormDialogOpen(false);
      setEditingAddress(null);
      form.reset(emptyFormValues);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleConfirmDelete() {
    if (!addressToDelete) return;

    try {
      await deleteMutation.mutateAsync(addressToDelete.id);
      toast.success("آدرس با موفقیت حذف شد.");
      setAddressToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleSetDefault(address: AddressItem) {
    try {
      await defaultMutation.mutateAsync(address.id);
      toast.success("آدرس پیش‌فرض تغییر کرد.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div dir="rtl" className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex items-center gap-2 text-brand-rose-gold">
            <MapPin className="size-5" />
            <span className="text-sm font-medium">نشانی‌های من</span>
          </div>
          <h2 className="mt-3 text-lg font-semibold text-brand-brown">
            مدیریت نشانی‌های ارسال
          </h2>
          <p className="mt-2 text-sm leading-6 text-brand-muted">
            نشانی‌های خود را ثبت و مدیریت کنید تا هنگام ثبت سفارش سریع‌تر انتخابشان کنید.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateDialog}
          className="shrink-0 rounded-full bg-brand-olive px-5 text-brand-ivory hover:bg-brand-olive-hover"
        >
          <Plus className="size-4" />
          افزودن نشانی
        </Button>
      </section>

      {isLoading && (
        <div className="rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center text-sm text-brand-muted">
          در حال دریافت نشانی‌ها...
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center">
          <p className="text-sm text-destructive">
            {getErrorMessage(error)}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => void refetch()}
          >
            تلاش دوباره
          </Button>
        </div>
      )}

      {!isLoading && !isError && addresses.length === 0 && (
        <div className="rounded-2xl border border-dashed border-brand-line bg-brand-ivory px-6 py-12 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-cream text-brand-rose-gold">
            <MapPin className="size-6" />
          </span>
          <h3 className="mt-4 font-semibold text-brand-brown">
            هنوز نشانی‌ای ثبت نکرده‌اید
          </h3>
          <p className="mt-2 text-sm text-brand-muted">
            برای ثبت سفارش، ابتدا نشانی تحویل خود را اضافه کنید.
          </p>
          <Button
            type="button"
            onClick={openCreateDialog}
            className="mt-5 rounded-full bg-brand-olive px-5 text-brand-ivory hover:bg-brand-olive-hover"
          >
            <Plus className="size-4" />
            ثبت اولین نشانی
          </Button>
        </div>
      )}

      {!isLoading && !isError && addresses.length > 0 && (
        <div className="grid gap-4">
          {addresses.map((address: AddressItem) => (
            <article
              key={address.id}
              className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-brand-rose-gold">
                    <Home className="size-5" />
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-brand-brown">
                        {address.title || "نشانی"}
                      </h3>
                      {address.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-cream px-2.5 py-1 text-xs text-brand-rose-gold">
                          <Star className="size-3" />
                          نشانی پیش‌فرض
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm font-medium text-brand-brown">
                      {address.fullName}
                    </p>
                    <p className="mt-1 text-sm text-brand-muted" dir="ltr">
                      {address.phone}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-brand-muted">
                      {address.province}، {address.city}، {address.address}
                    </p>
                    {address.postalCode && (
                      <p className="mt-2 text-xs text-brand-muted">
                        کد پستی: {address.postalCode}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-brand-line pt-4 sm:border-0 sm:pt-0">
                  {!address.isDefault && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={defaultMutation.isPending}
                      onClick={() => void handleSetDefault(address)}
                    >
                      <Star className="size-3.5" />
                      پیش‌فرض
                    </Button>
                  )}

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEditDialog(address)}
                  >
                    <Pencil className="size-3.5" />
                    ویرایش
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setAddressToDelete(address)}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    حذف
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={formDialogOpen}
        onOpenChange={(open) => {
          if (isSaving) return;
          setFormDialogOpen(open);
          if (!open) setEditingAddress(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-brand-brown">
              {editingAddress ? "ویرایش نشانی" : "افزودن نشانی جدید"}
            </DialogTitle>
            <DialogDescription>
              اطلاعات نشانی تحویل سفارش را وارد کنید.
            </DialogDescription>
          </DialogHeader>

          <form
            noValidate
            onSubmit={form.handleSubmit(handleSave)}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address-title">عنوان نشانی</Label>
                <Input
                  id="address-title"
                  placeholder="مثلاً خانه یا محل کار"
                  {...form.register("title")}
                  aria-invalid={!!form.formState.errors.title}
                />
                {form.formState.errors.title && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address-fullName">نام و نام خانوادگی گیرنده</Label>
                <Input
                  id="address-fullName"
                  {...form.register("fullName")}
                  aria-invalid={!!form.formState.errors.fullName}
                />
                {form.formState.errors.fullName && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address-phone">شماره تلفن گیرنده</Label>
                <Input
                  id="address-phone"
                  dir="ltr"
                  inputMode="tel"
                  className="text-left"
                  {...form.register("phone")}
                  aria-invalid={!!form.formState.errors.phone}
                />
                {form.formState.errors.phone && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address-province">استان</Label>
                <Input
                  id="address-province"
                  {...form.register("province")}
                  aria-invalid={!!form.formState.errors.province}
                />
                {form.formState.errors.province && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.province.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address-city">شهر</Label>
                <Input
                  id="address-city"
                  {...form.register("city")}
                  aria-invalid={!!form.formState.errors.city}
                />
                {form.formState.errors.city && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.city.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address-postalCode">کد پستی</Label>
                <Input
                  id="address-postalCode"
                  dir="ltr"
                  inputMode="numeric"
                  className="text-left"
                  {...form.register("postalCode")}
                  aria-invalid={!!form.formState.errors.postalCode}
                />
                {form.formState.errors.postalCode && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.postalCode.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address-address">نشانی کامل</Label>
                <textarea
                  id="address-address"
                  rows={3}
                  {...form.register("address")}
                  aria-invalid={!!form.formState.errors.address}
                  className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm leading-7 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                  placeholder="خیابان، کوچه، پلاک، واحد و..."
                />
                {form.formState.errors.address && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-brand-brown sm:col-span-2">
                <input
                  type="checkbox"
                  className="size-4 accent-[#9A6B5A]"
                  {...form.register("isDefault")}
                />
                ثبت به‌عنوان نشانی پیش‌فرض
              </label>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormDialogOpen(false)}
                disabled={isSaving}
              >
                انصراف
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-brand-olive text-brand-ivory hover:bg-brand-olive-hover"
              >
                {isSaving
                  ? "در حال ذخیره..."
                  : editingAddress
                    ? "ذخیره تغییرات"
                    : "ثبت نشانی"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(addressToDelete)}
        onOpenChange={(open) => {
          if (!deleteMutation.isPending && !open) {
            setAddressToDelete(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-brown">
              حذف نشانی
            </DialogTitle>
            <DialogDescription className="leading-7">
              آیا از حذف نشانی
              {" "}
              <span className="font-semibold text-brand-brown">
                «{addressToDelete?.title || addressToDelete?.city}»
              </span>
              {" "}
              مطمئن هستید؟ این عملیات قابل بازگشت نیست.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleteMutation.isPending}
              onClick={() => setAddressToDelete(null)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => void handleConfirmDelete()}
            >
              {deleteMutation.isPending ? "در حال حذف..." : "حذف آدرس"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}