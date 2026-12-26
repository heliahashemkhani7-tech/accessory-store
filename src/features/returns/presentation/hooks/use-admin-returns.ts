"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  ReturnRequestEntity,
  ReturnRequestStatus,
  ReturnItemCondition,
} from "../../domain/entities/return-request.entity";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type ReturnRequestListItem = Omit<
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

export type ApproveReturnInput = {
  returnRequestId: string;
  adminNote?: string | null;
  returnShippingProvider?: string | null;
};

export type RejectReturnInput = {
  returnRequestId: string;
  adminNote: string;
};

export type ReceiveReturnInput = {
  returnRequestId: string;
  adminNote?: string | null;
};

export type StartInspectionInput = {
  returnRequestId: string;
  adminNote?: string | null;
};

export type InspectReturnInput = {
  returnRequestId: string;
  adminNote?: string | null;
  items: Array<{
    returnItemId: string;
    acceptedQuantity: number;
    condition: Exclude<ReturnItemCondition, "UNKNOWN">;
    inspectionNote?: string | null;
  }>;
};

export type RecordRefundResultInput = {
  returnRequestId: string;
  refundId: string;
  status: "SUCCEEDED" | "FAILED";
  providerReference?: string | null;
  note?: string | null;
};

export const adminReturnsQueryKey = ["admin", "returns"];

async function requestApi<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "عملیات با مشکل مواجه شد.",
    );
  }

  return result.data;
}

async function fetchAdminReturns(): Promise<ReturnRequestListItem[]> {
  return requestApi<ReturnRequestListItem[]>("/api/admin/returns");
}

function postReturnAction(
  returnRequestId: string,
  action: string,
  body: unknown,
): Promise<ReturnRequestListItem> {
  return requestApi<ReturnRequestListItem>(
    `/api/admin/returns/${encodeURIComponent(returnRequestId)}/${action}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export function useAdminReturns() {
  return useQuery({
    queryKey: adminReturnsQueryKey,
    queryFn: fetchAdminReturns,
  });
}

function useReturnMutation<TInput>(
  mutationFn: (input: TInput) => Promise<ReturnRequestListItem>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminReturnsQueryKey,
      });
    },
  });
}

export function useApproveReturnRequest() {
  return useReturnMutation((input: ApproveReturnInput) =>
    postReturnAction(input.returnRequestId, "approve", {
      adminNote: input.adminNote,
      returnShippingProvider: input.returnShippingProvider,
    }),
  );
}

export function useRejectReturnRequest() {
  return useReturnMutation((input: RejectReturnInput) =>
    postReturnAction(input.returnRequestId, "reject", {
      adminNote: input.adminNote,
    }),
  );
}

export function useReceiveReturnRequest() {
  return useReturnMutation((input: ReceiveReturnInput) =>
    postReturnAction(input.returnRequestId, "receive", {
      adminNote: input.adminNote,
    }),
  );
}

export function useStartReturnInspection() {
  return useReturnMutation((input: StartInspectionInput) =>
    postReturnAction(input.returnRequestId, "inspection/start", {
      adminNote: input.adminNote,
    }),
  );
}

export function useInspectReturnRequest() {
  return useReturnMutation((input: InspectReturnInput) =>
    postReturnAction(input.returnRequestId, "inspection", {
      adminNote: input.adminNote,
      items: input.items,
    }),
  );
}

export function useRecordRefundResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RecordRefundResultInput) => {
      return requestApi<ReturnRequestListItem>(
        `/api/admin/returns/${encodeURIComponent(input.returnRequestId)}/refunds/${encodeURIComponent(input.refundId)}/result`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: input.status,
            providerReference: input.providerReference,
            note: input.note,
          }),
        },
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminReturnsQueryKey,
      });
    },
  });
}

export type AdminReturnStatus = ReturnRequestStatus;