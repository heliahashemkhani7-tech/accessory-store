"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  completeGuestCommerceMerge,
  prepareGuestCommerceMerge,
} from "@/shared/storage/guest-commerce-storage";

export function GuestCommerceMergeSync() {
  const queryClient = useQueryClient();
  const hasAttempted = useRef(false);

  useEffect(() => {
    if (hasAttempted.current) return;
    hasAttempted.current = true;

    const syncGuestCommerce = async () => {
      try {
        const snapshot = prepareGuestCommerceMerge();

        if (!snapshot) return;

        const response = await fetch("/api/guest-commerce/merge", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(snapshot),
        });

        if (!response.ok) {
          let message = "انتقال اطلاعات مهمان انجام نشد.";

          try {
            const body = await response.json();

            if (typeof body.message === "string") {
              message = body.message;
            }
          } catch {
            // Keep the default message when the response is not JSON.
          }

          toast.error(
            `${message} اطلاعات مهمان در مرورگر حفظ شده‌اند.`,
          );
          return;
        }

        completeGuestCommerceMerge(snapshot.operationId);

        await queryClient.invalidateQueries({
          queryKey: ["cart", "account"],
        });

        toast.success("اطلاعات باقی‌مانده مهمان به حساب شما منتقل شدند.");
      } catch {
        toast.error(
          "انتقال اطلاعات مهمان انجام نشد. اطلاعات در مرورگر حفظ شده‌اند و در مراجعه بعدی دوباره تلاش می‌شود.",
        );
      }
    };

    void syncGuestCommerce();
  }, [queryClient]);

  return null;
}