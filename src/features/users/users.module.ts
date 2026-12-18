import { ChangeUserRoleUseCase } from "./application/use-cases/change-user-role.use-case";
import { GetUserDetailsUseCase } from "./application/use-cases/get-user-details.use-case";
import { ListUsersUseCase } from "./application/use-cases/list-users.use-case";
import { GetMyProfileUseCase } from "./application/use-cases/get-my-profile.use-case";
import { UpdateMyProfileUseCase } from "./application/use-cases/update-my-profile.use-case";
import { PrismaUserRepository } from "./infrastructure/repositories/prisma-user.repository";

const userRepository = new PrismaUserRepository();

export const usersModule = {
  listUsers: new ListUsersUseCase(userRepository),
  getUserDetails: new GetUserDetailsUseCase(userRepository),
  changeUserRole: new ChangeUserRoleUseCase(userRepository),
  getMyProfile: new GetMyProfileUseCase(userRepository),
  updateMyProfile: new UpdateMyProfileUseCase(userRepository),
};