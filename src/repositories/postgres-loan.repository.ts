
import pool from '../config/database';
import {
  Loan,
  LoanRepository,
  LoanStatus
} from './loan.repository';
import { ICreateLoanDTO } from '../dtos/loan.dto';

interface LoanRow {
  id: string;
  room_id: string;
  instructor_id: string;
  guarda_id: string;
  numero_pc: number;
  estado: LoanStatus;
  created_at: Date;
  accepted_at: Date | null;
}

export class PostgresLoanRepository implements LoanRepository {

  private mapRow(row: LoanRow): Loan {
    return {
      id: Number(row.id),
      roomId: row.room_id,
      instructorId: row.instructor_id,
      guardaId: row.guarda_id,
      numeroPc: row.numero_pc,
      estado: row.estado,
      createdAt: new Date(row.created_at).toISOString(),
      acceptedAt: row.accepted_at
        ? new Date(row.accepted_at).toISOString()
        : null
    };
  }

  public async create(input: ICreateLoanDTO): Promise<Loan> {
    const query = `
      INSERT INTO loans (
        room_id,
        instructor_id,
        guarda_id,
        numero_pc
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const result = await pool.query<LoanRow>(query, [
      input.roomId,
      input.instructorId,
      input.guardaId,
      input.numeroPc
    ]);

    const row = result.rows[0];

    if (!row) {
      throw new Error('No se pudo crear el préstamo.');
    }

    return this.mapRow(row);
  }

  public async findAll(
    filters?: { roomId?: string }
  ): Promise<Loan[]> {
    let query = 'SELECT * FROM loans';
    const values: string[] = [];

    if (filters?.roomId) {
      query += ' WHERE room_id = $1';
      values.push(filters.roomId);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query<LoanRow>(query, values);

    return result.rows.map((row) => this.mapRow(row));
  }

  public async findById(id: number): Promise<Loan | null> {
    const query = `
      SELECT * FROM loans
      WHERE id = $1;
    `;

    const result = await pool.query<LoanRow>(query, [id]);

    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }

  public async updateStatus(
    id: number,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const query = `
  UPDATE loans
  SET estado = $3,
      accepted_at = CASE
        WHEN $3::VARCHAR = 'APROBADO_Y_FIRMADO' THEN now()
        ELSE accepted_at
      END
  WHERE id = $1
    AND estado = $2
  RETURNING *;
  `;


    const result = await pool.query<LoanRow>(query, [
      id,
      expectedStatus,
      status
    ]);

    const row = result.rows[0];

    return row ? this.mapRow(row) : null;
  }
}
