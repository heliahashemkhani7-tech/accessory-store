import type { UserRole } from "../../domain/entities/user.entity";
import type { UserRepository } from "../../domain/repositories/user.repository";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class ChangeUserRoleUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(
    userId: string,
    role: UserRole,
    currentUserId: string,
  ) {
    const currentRole = await this.userRepository.findRoleById(userId);

    if (!currentRole) {
      throw new AppError({
        code: ERROR_CODES.NOT_FOUND,
        message: "کاربر موردنظر پیدا نشد.",
        statusCode: 404,
      });
    }

    if (userId === currentUserId && role !== "ADMIN") {
      throw new AppError({
        code: ERROR_CODES.FORBIDDEN,
        message: "نمی‌توانید نقش حساب کاربری خودتان را از مدیریت خارج کنید.",
        statusCode: 403,
      });
    }

    if (currentRole === "ADMIN" && role === "CUSTOMER") {
      const adminCount = await this.userRepository.countAdmins();

      if (adminCount <= 1) {
        throw new AppError({
          code: ERROR_CODES.FORBIDDEN,
          message: "نقش آخرین مدیر فروشگاه قابل تغییر نیست.",
          statusCode: 403,
        });
      }
    }

    return this.userRepository.updateRole(userId, role);
  }
}