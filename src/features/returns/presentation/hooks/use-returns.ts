"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  ReturnRequestEntity,
} from "../../domain/entities/return-request.entity";

import type {
  CreateReturnRequestSchemaInput,
} from "../schemas/return.schema";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type ReturnRequestApiItem = Omit<
  ReturnRequestEntity,
  | "createdAt"
  | "updatedAt"
  | "approvedAt"
  | "receivedAt"
  | "inspectedAt"
  | "completedAt"
  | "items"
  | "refunds"
> & {
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  receivedAt: string | null;
  inspectedAt: string | null;
  completedAt: string | null;
  items: ReturnRequestEntity["items"];
  refunds: Array<
    Omit<
      ReturnRequestEntity["refunds"][number],
      "createdAt" | "processedAt"
    > & {
      createdAt: string;
      processedAt: string | null;
    }
  >;
};

export type SubmitReturnShipmentInput = {
  returnRequestId: string;
  returnTrackingCode: string;
};

export const myReturnsQueryKey = ["account", "returns"] as const;

async function readApiResponse<T>(response: Response): Promise<T> {
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "عملیات با مشکل مواجه شد.");
  }

  return result.data;
}

async function fetchMyReturns(): Promise<ReturnRequestApiItem[]> {
  const response = await fetch("/api/returns");
  return readApiResponse<ReturnRequestApiItem[]>(response);
}

export function useMyReturns() {
  return useQuery({
    queryKey: myReturnsQueryKey,
    queryFn: fetchMyReturns,
  });
}

export function useCreateReturnRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateReturnRequestSchemaInput) => {
      const response = await fetch("/api/returns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      return readApiResponse<ReturnRequestApiItem>(response);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: myReturnsQueryKey,
      });
    },
  });
}

export function useSubmitReturnShipment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      returnRequestId,
      returnTrackingCode,
    }: SubmitReturnShipmentInput) => {
      const response = await fetch(
        `/api/returns/${returnRequestId}/shipment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ returnTrackingCode }),
        },
      );

      return readApiResponse<ReturnRequestApiItem>(response);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: myReturnsQueryKey,
      });
    },
  });
}