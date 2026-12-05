
import {
  ICreateDeviceDTO,
  IUpdateDeviceDTO,
  DeviceType
} from '../dtos/device.dto';
import { DomainError } from '../errors/domain.error';
import {
  Device,
  DeviceFilters,
  DeviceRepository
} from '../repositories/device.repository';

export class DeviceService {
  constructor(private readonly deviceRepository: DeviceRepository) {}

  public async createDevice(input: ICreateDeviceDTO): Promise<Device> {
    this.validateDeviceData(input);

    return this.deviceRepository.create({
      placaSena: input.placaSena.trim(),
      codigoActivo: input.codigoActivo.trim(),
      tipo: input.tipo,
      roomId: input.roomId,
      ...(input.estado !== undefined
        ? { estado: input.estado.trim() }
        : {})
    });
  }

  public async getDevices(filters: DeviceFilters = {}): Promise<Device[]> {
    if (filters.tipo !== undefined) {
      this.validateType(filters.tipo);
    }

    if (filters.roomId !== undefined) {
      this.validateUuid(filters.roomId);
    }

    return this.deviceRepository.findAll(filters);
  }

  public async getDeviceDetail(id: string): Promise<Device> {
    this.validateUuid(id);

    const device = await this.deviceRepository.findById(id);

    if (!device) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${id}.`
      );
    }

    return device;
  }

  public async updateDevice(
    id: string,
    input: IUpdateDeviceDTO
  ): Promise<Device> {
    this.validateUuid(id);

    if (Object.keys(input).length === 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'Debes enviar al menos un campo para actualizar.'
      );
    }

    if (input.placaSena !== undefined && !input.placaSena.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La placa SENA es obligatoria.'
      );
    }

    if (input.codigoActivo !== undefined && !input.codigoActivo.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El código del activo es obligatorio.'
      );
    }

    if (input.tipo !== undefined) {
      this.validateType(input.tipo);
    }

    if (input.roomId !== undefined) {
      this.validateUuid(input.roomId);
    }

    if (input.estado !== undefined && !input.estado.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del equipo no puede estar vacío.'
      );
    }

    const updatedDevice = await this.deviceRepository.update(id, {
      ...input,
      ...(input.placaSena !== undefined
        ? { placaSena: input.placaSena.trim() }
        : {}),
      ...(input.codigoActivo !== undefined
        ? { codigoActivo: input.codigoActivo.trim() }
        : {}),
      ...(input.estado !== undefined
        ? { estado: input.estado.trim() }
        : {})
    });

    if (!updatedDevice) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${id}.`
      );
    }

    return updatedDevice;
  }

  private validateDeviceData(input: ICreateDeviceDTO): void {
    if (!input.placaSena?.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La placa SENA es obligatoria.'
      );
    }

    if (!input.codigoActivo?.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El código del activo es obligatorio.'
      );
    }

    this.validateType(input.tipo);
    this.validateUuid(input.roomId);

    if (input.estado !== undefined && !input.estado.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del equipo no puede estar vacío.'
      );
    }
  }

  private validateType(tipo: DeviceType): void {
    const validTypes: DeviceType[] = [
      'COMPUTADOR',
      'MOUSE',
      'TECLADO',
      'CARGADOR',
      'TELEVISOR',
      'CONTROL_TV'
    ];

    if (!validTypes.includes(tipo)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El tipo de equipo no es válido.'
      );
    }
  }

  private validateUuid(id: string): void {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador debe ser un UUID válido.'
      );
    }
  }
}
