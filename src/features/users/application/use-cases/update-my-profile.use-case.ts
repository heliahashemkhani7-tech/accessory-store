import type { UserRepository } from "../../domain/repositories/user.repository";

type UpdateMyProfileInput = {
  userId: string;
  name: string;
};

export class UpdateMyProfileUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  execute(input: UpdateMyProfileInput) {
    return this.userRepository.updateProfileName(
      input.userId,
      input.name,
    );
  }
}