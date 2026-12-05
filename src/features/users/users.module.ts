import { ChangeUserRoleUseCase } from "./application/use-cases/change-user-role.use-case";
import { GetUserDetailsUseCase } from "./application/use-cases/get-user-details.use-case";
import { ListUsersUseCase } from "./application/use-cases/list-users.use-case";
import { PrismaUserRepository } from "./infrastructure/repositories/prisma-user.repository";

const userRepository = new PrismaUserRepository();

export const usersModule = {
  listUsers: new ListUsersUseCase(userRepository),
  getUserDetails: new GetUserDetailsUseCase(userRepository),
  changeUserRole: new ChangeUserRoleUseCase(userRepository),
};