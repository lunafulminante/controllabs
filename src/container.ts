
import { LoanService } from './services/loan.service';
import { PostgresLoanRepository } from './repositories/postgres-loan.repository';
import { UserService } from './services/user.service';
import { PostgresUserRepository } from './repositories/postgres-user.repository';

const loanRepository = new PostgresLoanRepository();
const userRepository = new PostgresUserRepository();

export const loanService = new LoanService(loanRepository);
export const userService = new UserService(userRepository);
