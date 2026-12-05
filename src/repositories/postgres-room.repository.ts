
import pool from '../config/database';
import {
  ICreateRoomDTO,
  IUpdateRoomDTO,
  RoomStatus
} from '../dtos/room.dto';
import {
  Room,
  RoomFilters,
  RoomRepository
} from './room.repository';

interface RoomRow {
  id: string;
  nombre: string;
  bloque: string;
  capacidad_pcs: number;
  estado: RoomStatus;
}

export class PostgresRoomRepository implements RoomRepository {

  private mapRow(row: RoomRow): Room {
    return {
      id: row.id,
      nombre: row.nombre,
      bloque: row.bloque,
      capacidadPcs: row.capacidad_pcs,
      estado: row.estado
    };
  }

  public async create(input: ICreateRoomDTO): Promise<Room> {
    const query = input.estado
      ? `
        INSERT INTO rooms (nombre, bloque, capacidad_pcs, estado)
        VALUES ($1, $2, $3, $4)
        RETURNING *;
      `
      : `
        INSERT INTO rooms (nombre, bloque, capacidad_pcs)
        VALUES ($1, $2, $3)
        RETURNING *;
      `;

    const values = input.estado
      ? [input.nombre, input.bloque, input.capacidadPcs, input.estado]
      : [input.nombre, input.bloque, input.capacidadPcs];

    const result = await pool.query<RoomRow>(query, values);
    const row = result.rows[0];

    if (!row) {
      throw new Error('No se pudo crear la habitación.');
    }

    return this.mapRow(row);
  }

  public async findAll(filters?: RoomFilters): Promise<Room[]> {
    const conditions: string[] = [];
    const values: string[] = [];

    if (filters?.bloque) {
      values.push(filters.bloque);
      conditions.push(`bloque = $${values.length}`);
    }

    if (filters?.estado) {
      values.push(filters.estado);
      conditions.push(`estado = $${values.length}`);
    }

    let query = 'SELECT * FROM rooms';

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY nombre ASC';

    const result = await pool.query<RoomRow>(query, values);

    return result.rows.map((row) => this.mapRow(row));
  }

  public async findById(id: string): Promise<Room | null> {
    const query = `
      SELECT * FROM rooms
      WHERE id = $1;
    `;

    const result = await pool.query<RoomRow>(query, [id]);
    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }

  public async update(
    id: string,
    input: IUpdateRoomDTO
  ): Promise<Room | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (input.nombre !== undefined) {
      values.push(input.nombre);
      fields.push(`nombre = $${values.length}`);
    }

    if (input.bloque !== undefined) {
      values.push(input.bloque);
      fields.push(`bloque = $${values.length}`);
    }

    if (input.capacidadPcs !== undefined) {
      values.push(input.capacidadPcs);
      fields.push(`capacidad_pcs = $${values.length}`);
    }

    if (input.estado !== undefined) {
      values.push(input.estado);
      fields.push(`estado = $${values.length}`);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);

    const query = `
      UPDATE rooms
      SET ${fields.join(', ')}
      WHERE id = $${values.length}
      RETURNING *;
    `;

    const result = await pool.query<RoomRow>(query, values);
    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }
}
