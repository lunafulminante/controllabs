import { LoanService } from './services/loan.service';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';

const loanRepository = new InMemoryLoanRepository();

export const loanService = new LoanService(loanRepository);