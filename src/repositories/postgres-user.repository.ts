
import pool from '../config/database';
import {
  User,
  UserFilters,
  UserRepository
} from './user.repository';
import { ICreateUserDTO } from '../dtos/user.dto';

interface UserRow {
  id: string;
  email: string;
  nombre: string;
  rol: User['role'];
  activo: boolean;
  created_at: Date;
}

export class PostgresUserRepository implements UserRepository {
  private mapRow(row: UserRow): User {
    return {
      id: row.id,
      name: row.nombre,
      email: row.email,
      role: row.rol,
      activo: row.activo,
      createdAt: row.created_at.toISOString()
    };
  }

  public async create(input: ICreateUserDTO): Promise<User> {
    const result = await pool.query<UserRow>(
      `INSERT INTO users (nombre, email, rol)
       VALUES ($1, $2, $3)
       RETURNING id, email, nombre, rol, activo, created_at`,
      [
        input.name.trim(),
        input.email.trim().toLowerCase(),
        input.role.trim().toUpperCase()
      ]
    );

    const row = result.rows[0];

    if (!row) {
      throw new Error('No se pudo crear el usuario.');
    }

    return this.mapRow(row);
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.role !== undefined) {
      values.push(filters.role);
      conditions.push(`rol = $${values.length}`);
    }

    if (filters.activo !== undefined) {
      values.push(filters.activo);
      conditions.push(`activo = $${values.length}`);
    }

    const where = conditions.length > 0
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const result = await pool.query<UserRow>(
      `SELECT id, email, nombre, rol, activo, created_at
       FROM users
       ${where}
       ORDER BY created_at DESC`,
      values
    );

    return result.rows.map(row => this.mapRow(row));
  }

  public async findById(id: string): Promise<User | null> {
    const result = await pool.query<UserRow>(
      `SELECT id, email, nombre, rol, activo, created_at
       FROM users
       WHERE id = $1`,
      [id]
    );

    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }

  public async update(
    id: string,
    input: Partial<ICreateUserDTO>
  ): Promise<User | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (input.name !== undefined) {
      values.push(input.name.trim());
      fields.push(`nombre = $${values.length}`);
    }

    if (input.email !== undefined) {
      values.push(input.email.trim().toLowerCase());
      fields.push(`email = $${values.length}`);
    }

    if (input.role !== undefined) {
      values.push(input.role.trim().toUpperCase());
      fields.push(`rol = $${values.length}`);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);

    const result = await pool.query<UserRow>(
      `UPDATE users
       SET ${fields.join(', ')}
       WHERE id = $${values.length}
       RETURNING id, email, nombre, rol, activo, created_at`,
      values
    );

    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }

  public async deactivate(id: string): Promise<User | null> {
    const result = await pool.query<UserRow>(
      `UPDATE users
       SET activo = false
       WHERE id = $1 AND activo = true
       RETURNING id, email, nombre, rol, activo, created_at`,
      [id]
    );

    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }
}
