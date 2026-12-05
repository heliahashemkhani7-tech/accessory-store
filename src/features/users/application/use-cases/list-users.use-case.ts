import type {
  UserFilters,
  UserRepository,
} from "../../domain/repositories/user.repository";

export class ListUsersUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(filters: UserFilters) {
    return this.userRepository.findMany(filters);
  }
}