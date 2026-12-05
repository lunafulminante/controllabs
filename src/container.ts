
import { LoanService } from './services/loan.service';
import { PostgresLoanRepository } from './repositories/postgres-loan.repository';

import { UserService } from './services/user.service';
import { PostgresUserRepository } from './repositories/postgres-user.repository';

import { RoomService } from './services/room.service';
import { PostgresRoomRepository } from './repositories/postgres-room.repository';

import { DeviceService } from './services/device.service';
import { PostgresDeviceRepository } from './repositories/postgres-device.repository';

const loanRepository = new PostgresLoanRepository();
const userRepository = new PostgresUserRepository();
const roomRepository = new PostgresRoomRepository();
const deviceRepository = new PostgresDeviceRepository();

export const loanService = new LoanService(loanRepository);
export const userService = new UserService(userRepository);
export const roomService = new RoomService(roomRepository);
export const deviceService = new DeviceService(deviceRepository);
