
import { ICreateUserDTO } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import {
  User,
  UserFilters,
  UserRepository,
  UserRole
} from '../repositories/user.repository';

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async createUser(input: ICreateUserDTO): Promise<User> {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const role = input.role.trim().toUpperCase();

    if (!name || !email) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre y el correo son obligatorios.'
      );
    }

    if (!this.isValidEmail(email)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El correo electrónico no tiene un formato válido.'
      );
    }

    if (!this.isValidRole(role)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El rol debe ser ADMIN, GUARDA o INSTRUCTOR.'
      );
    }

    const users = await this.userRepository.findAll();

    const emailExists = users.some(user => user.email === email);

    if (emailExists) {
      throw new DomainError(
        'CONFLICT',
        'Ya existe un usuario registrado con ese correo.'
      );
    }

    return this.userRepository.create({
      name,
      email,
      role
    });
  }

  public async getUsers(filters: UserFilters = {}): Promise<User[]> {
    if (
      filters.role !== undefined &&
      !this.isValidRole(filters.role)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro role debe ser ADMIN, GUARDA o INSTRUCTOR.'
      );
    }

    return this.userRepository.findAll(filters);
  }

  public async getUserDetail(id: string): Promise<User> {
    this.validateId(id);

    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return user;
  }

  public async updateUser(
    id: string,
    input: Partial<ICreateUserDTO>
  ): Promise<User> {
    this.validateId(id);

    const currentUser = await this.userRepository.findById(id);

    if (!currentUser) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    if (!currentUser.activo) {
      throw new DomainError(
        'CONFLICT',
        'No se puede actualizar un usuario inactivo.'
      );
    }

    const updatedInput: Partial<ICreateUserDTO> = {};

    if (input.name !== undefined) {
      const name = input.name.trim();

      if (!name) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El nombre no puede estar vacío.'
        );
      }

      updatedInput.name = name;
    }

    if (input.email !== undefined) {
      const email = input.email.trim().toLowerCase();

      if (!this.isValidEmail(email)) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El correo electrónico no tiene un formato válido.'
        );
      }

      const users = await this.userRepository.findAll();

      const emailExists = users.some(
        user => user.email === email && user.id !== id
      );

      if (emailExists) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe otro usuario registrado con ese correo.'
        );
      }

      updatedInput.email = email;
    }

    if (input.role !== undefined) {
      const role = input.role.trim().toUpperCase();

      if (!this.isValidRole(role)) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El rol debe ser ADMIN, GUARDA o INSTRUCTOR.'
        );
      }

      updatedInput.role = role;
    }

    const updatedUser = await this.userRepository.update(id, updatedInput);

    if (!updatedUser) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return updatedUser;
  }

  public async deactivateUser(id: string): Promise<User> {
    this.validateId(id);

    const user = await this.userRepository.deactivate(id);

    if (!user) {
      const currentUser = await this.userRepository.findById(id);

      if (!currentUser) {
        throw new DomainError(
          'NOT_FOUND',
          `No existe un usuario con identificador ${id}.`
        );
      }

      throw new DomainError(
        'CONFLICT',
        'El usuario ya se encuentra inactivo.'
      );
    }

    return user;
  }

  private validateId(id: string): void {
    if (!this.isUuid(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del usuario debe ser un UUID válido.'
      );
    }
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidRole(role: string): role is UserRole {
    return ['ADMIN', 'GUARDA', 'INSTRUCTOR'].includes(role);
  }
}
