import { attributeModule } from "@/features/attributes/attribute.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  return successResponse(await attributeModule.list(true));
});
