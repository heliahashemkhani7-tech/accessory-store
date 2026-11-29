import { shippingModule } from "@/features/shipping/shipping.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const methods = await shippingModule.listMethods();

  return successResponse(methods.filter((method) => method.isActive));
});