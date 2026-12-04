import { LoanService } from './services/loan.service';
import { PostgresLoanRepository } from './repositories/postgres-loan.repository';

const loanRepository = new PostgresLoanRepository();

export const loanService = new LoanService(loanRepository);