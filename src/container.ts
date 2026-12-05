
import { LoanService } from './services/loan.service';
import { PostgresLoanRepository } from './repositories/postgres-loan.repository';

import { UserService } from './services/user.service';
import { PostgresUserRepository } from './repositories/postgres-user.repository';

import { RoomService } from './services/room.service';
import { PostgresRoomRepository } from './repositories/postgres-room.repository';

const loanRepository = new PostgresLoanRepository();
const userRepository = new PostgresUserRepository();
const roomRepository = new PostgresRoomRepository();

export const loanService = new LoanService(loanRepository);
export const userService = new UserService(userRepository);
export const roomService = new RoomService(roomRepository);
