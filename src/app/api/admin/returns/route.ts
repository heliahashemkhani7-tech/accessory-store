import { returnsModule } from "@/features/returns/returns.module";

import { requireAdmin } from "@/shared/auth/authorization";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();

  const requests = await returnsModule.getAllRequests.execute();

  return successResponse(requests);
});