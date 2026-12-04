import {
  Loan,
  LoanRepository,
  LoanStatus
} from './loan.repository';
import { ICreateLoanDTO } from '../dtos/loan.dto';

export class InMemoryLoanRepository implements LoanRepository {
  private readonly loans = new Map<number, Loan>();
  private nextId = 1;

  public async create(input: ICreateLoanDTO): Promise<Loan> {
    const loan: Loan = {
      ...input,
      id: this.nextId++,
      estado: 'PENDIENTE_APROBACION',
      createdAt: new Date().toISOString(),
      acceptedAt: null
    };

    this.loans.set(loan.id, loan);

    return { ...loan };
  }

  public async findAll(
    filters?: { roomId?: string }
  ): Promise<Loan[]> {
    const loans = Array.from(this.loans.values());

    if (filters?.roomId) {
      return loans
        .filter((loan) => loan.roomId === filters.roomId)
        .map((loan) => ({ ...loan }));
    }

    return loans.map((loan) => ({ ...loan }));
  }

  public async findById(id: number): Promise<Loan | null> {
    const loan = this.loans.get(id);

    return loan ? { ...loan } : null;
  }

  public async updateStatus(
    id: number,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const loan = this.loans.get(id);

    if (!loan || loan.estado !== expectedStatus) {
      return null;
    }

    const updatedLoan: Loan = {
      ...loan,
      estado: status,
      acceptedAt:
        status === 'APROBADO_Y_FIRMADO'
          ? new Date().toISOString()
          : loan.acceptedAt
    };

    this.loans.set(id, updatedLoan);

    return { ...updatedLoan };
  }
}