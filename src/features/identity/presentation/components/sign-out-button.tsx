"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "next-auth/react";

import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const queryClient = useQueryClient();

  const handleSignOut = async () => {
    await queryClient.cancelQueries({
      queryKey: ["cart", "account"],
    });

    queryClient.removeQueries({
      queryKey: ["cart", "account"],
    });

    await signOut({ redirectTo: "/login" });
  };

  return (
    <Button variant="outline" onClick={handleSignOut}>
      خروج از حساب کاربری
    </Button>
  );
}