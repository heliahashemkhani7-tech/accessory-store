"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function SignOutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleSignOut = async () => {
    if (isPending) return;

    setIsPending(true);

    try {
      await queryClient.cancelQueries({
        queryKey: ["cart", "account"],
      });

      queryClient.removeQueries({
        queryKey: ["cart", "account"],
      });

      await signOut({
        redirect: false,
        redirectTo: "/",
      });

      setOpen(false);
      toast.success("با موفقیت از حساب کاربری خارج شدید.");

      router.replace("/");
      router.refresh();
    } catch {
      toast.error("خروج از حساب کاربری انجام نشد. دوباره تلاش کنید.");
      setIsPending(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="gap-2 rounded-full border-brand-line text-brand-brown transition hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
      >
        <LogOut className="size-4" />
        خروج از حساب کاربری
      </Button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!isPending) {
            setOpen(nextOpen);
          }
        }}
      >
        <DialogContent dir="rtl" showCloseButton={!isPending}>
          <DialogHeader>
            <DialogTitle className="text-brand-brown">
              خروج از حساب کاربری
            </DialogTitle>

            <DialogDescription className="leading-7">
              آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              انصراف
            </Button>

            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleSignOut}
            >
              {isPending ? "در حال خروج..." : "بله، خارج شو"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}