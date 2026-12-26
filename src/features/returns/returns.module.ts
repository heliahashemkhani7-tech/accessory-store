import { CreateReturnRequestUseCase } from "./application/use-cases/create-return-request.use-case";
import { GetMyReturnRequestsUseCase } from "./application/use-cases/get-my-return-requests.use-case";
import { GetAllReturnRequestsUseCase } from "./application/use-cases/get-all-return-requests.use-case";
import { ApproveReturnRequestUseCase } from "./application/use-cases/approve-return-request.use-case";
import { RejectReturnRequestUseCase } from "./application/use-cases/reject-return-request.use-case";
import { ReceiveReturnRequestUseCase } from "./application/use-cases/receive-return-request.use-case";
import { StartReturnInspectionUseCase } from "./application/use-cases/start-return-inspection.use-case";
import { InspectReturnRequestUseCase } from "./application/use-cases/inspect-return-request.use-case";
import { RecordRefundResultUseCase } from "./application/use-cases/record-refund-result.use-case";
import { SubmitReturnShipmentUseCase } from "./application/use-cases/submit-return-shipment.use-case";
import { PrismaReturnRepository } from "./infrastructure/repositories/prisma-return.repository";

const returnRepository = new PrismaReturnRepository();

export const returnsModule = {
  createRequest: new CreateReturnRequestUseCase(returnRepository),
  getMyRequests: new GetMyReturnRequestsUseCase(returnRepository),
  getAllRequests: new GetAllReturnRequestsUseCase(returnRepository),
  approveRequest: new ApproveReturnRequestUseCase(returnRepository),
  rejectRequest: new RejectReturnRequestUseCase(returnRepository),
  receiveRequest: new ReceiveReturnRequestUseCase(returnRepository),
  startInspection: new StartReturnInspectionUseCase(returnRepository),
  inspectRequest: new InspectReturnRequestUseCase(returnRepository),
  recordRefundResult: new RecordRefundResultUseCase(returnRepository),
  submitReturnShipment: new SubmitReturnShipmentUseCase(returnRepository),
};