import type {
  UserDetails,
  UserListItem,
  UserRole,
} from "../entities/user.entity";

export type UserFilters = {
  search?: string;
  role?: UserRole;
  page: number;
  limit: number;
};

export type PaginatedUsers = {
  items: UserListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export interface UserRepository {
  findMany(filters: UserFilters): Promise<PaginatedUsers>;
  findById(id: string): Promise<UserDetails | null>;
  findRoleById(id: string): Promise<UserRole | null>;
  countAdmins(): Promise<number>;
  updateRole(id: string, role: UserRole): Promise<UserDetails>;
}