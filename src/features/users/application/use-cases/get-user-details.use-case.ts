import type { UserRepository } from "../../domain/repositories/user.repository";

export class GetUserDetailsUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string) {
    return this.userRepository.findById(id);
  }
}