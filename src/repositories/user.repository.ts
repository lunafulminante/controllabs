
import { ICreateUserDTO } from '../dtos/user.dto';

export type UserRole = 'ADMIN' | 'GUARDA' | 'INSTRUCTOR';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  activo: boolean;
  createdAt: string;
}

export interface UserFilters {
  role?: UserRole;
  activo?: boolean;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  update(id: string, input: Partial<ICreateUserDTO>): Promise<User | null>;
  deactivate(id: string): Promise<User | null>;
}
