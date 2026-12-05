
import {
  ICreateDeviceDTO,
  IUpdateDeviceDTO,
  DeviceType
} from '../dtos/device.dto';

export interface Device {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: DeviceType;
  roomId: string;
  estado: string;
}

export interface DeviceFilters {
  placaSena?: string;
  codigoActivo?: string;
  tipo?: DeviceType;
  roomId?: string;
  estado?: string;
}

export interface DeviceRepository {
  create(input: ICreateDeviceDTO): Promise<Device>;
  findAll(filters?: DeviceFilters): Promise<Device[]>;
  findById(id: string): Promise<Device | null>;
  update(id: string, input: IUpdateDeviceDTO): Promise<Device | null>;
}
