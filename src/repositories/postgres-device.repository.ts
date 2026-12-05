
import pool from '../config/database';
import {
  ICreateDeviceDTO,
  IUpdateDeviceDTO,
  DeviceType
} from '../dtos/device.dto';
import {
  Device,
  DeviceFilters,
  DeviceRepository
} from './device.repository';

interface DeviceRow {
  id: string;
  placa_sena: string;
  codigo_activo: string;
  tipo: DeviceType;
  room_id: string;
  estado: string;
}

export class PostgresDeviceRepository implements DeviceRepository {

  private mapRow(row: DeviceRow): Device {
    return {
      id: row.id,
      placaSena: row.placa_sena,
      codigoActivo: row.codigo_activo,
      tipo: row.tipo,
      roomId: row.room_id,
      estado: row.estado
    };
  }

  public async create(input: ICreateDeviceDTO): Promise<Device> {
    const query = input.estado
      ? `
        INSERT INTO equipment
          (placa_sena, codigo_activo, tipo, room_id, estado)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
      `
      : `
        INSERT INTO equipment
          (placa_sena, codigo_activo, tipo, room_id)
        VALUES ($1, $2, $3, $4)
        RETURNING *;
      `;

    const values = input.estado
      ? [
          input.placaSena,
          input.codigoActivo,
          input.tipo,
          input.roomId,
          input.estado
        ]
      : [
          input.placaSena,
          input.codigoActivo,
          input.tipo,
          input.roomId
        ];

    const result = await pool.query<DeviceRow>(query, values);
    const row = result.rows[0];

    if (!row) {
      throw new Error('No se pudo registrar el equipo.');
    }

    return this.mapRow(row);
  }

  public async findAll(filters?: DeviceFilters): Promise<Device[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters?.placaSena) {
      values.push(filters.placaSena);
      conditions.push(`placa_sena = $${values.length}`);
    }

    if (filters?.codigoActivo) {
      values.push(filters.codigoActivo);
      conditions.push(`codigo_activo = $${values.length}`);
    }

    if (filters?.tipo) {
      values.push(filters.tipo);
      conditions.push(`tipo = $${values.length}`);
    }

    if (filters?.roomId) {
      values.push(filters.roomId);
      conditions.push(`room_id = $${values.length}`);
    }

    if (filters?.estado) {
      values.push(filters.estado);
      conditions.push(`estado = $${values.length}`);
    }

    let query = 'SELECT * FROM equipment';

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY placa_sena ASC';

    const result = await pool.query<DeviceRow>(query, values);

    return result.rows.map((row) => this.mapRow(row));
  }

  public async findById(id: string): Promise<Device | null> {
    const query = `
      SELECT * FROM equipment
      WHERE id = $1;
    `;

    const result = await pool.query<DeviceRow>(query, [id]);
    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }

  public async update(
    id: string,
    input: IUpdateDeviceDTO
  ): Promise<Device | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (input.placaSena !== undefined) {
      values.push(input.placaSena);
      fields.push(`placa_sena = $${values.length}`);
    }

    if (input.codigoActivo !== undefined) {
      values.push(input.codigoActivo);
      fields.push(`codigo_activo = $${values.length}`);
    }

    if (input.tipo !== undefined) {
      values.push(input.tipo);
      fields.push(`tipo = $${values.length}`);
    }

    if (input.roomId !== undefined) {
      values.push(input.roomId);
      fields.push(`room_id = $${values.length}`);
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
      UPDATE equipment
      SET ${fields.join(', ')}
      WHERE id = $${values.length}
      RETURNING *;
    `;

    const result = await pool.query<DeviceRow>(query, values);
    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }
}
