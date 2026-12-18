import type { UserRepository } from "../../domain/repositories/user.repository";

export class GetMyProfileUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  execute(userId: string) {
    return this.userRepository.findProfileById(userId);
  }
}