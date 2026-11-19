import { handleApiError } from "@/shared/errors/error-handler";

type ApiHandler<TArgs extends unknown[]> = (
  ...args: TArgs
) => Response | Promise<Response>;

export function withApiHandler<TArgs extends unknown[]>(
  handler: ApiHandler<TArgs>,
) {
  return async (...args: TArgs): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
}
