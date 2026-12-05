
import {
  ICreateRoomDTO,
  IUpdateRoomDTO,
  RoomStatus
} from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import {
  Room,
  RoomFilters,
  RoomRepository
} from '../repositories/room.repository';

export class RoomService {
  constructor(private readonly roomRepository: RoomRepository) {}

  public async createRoom(input: ICreateRoomDTO): Promise<Room> {
    this.validateRoomData(input);

    return this.roomRepository.create({
      nombre: input.nombre.trim(),
      bloque: input.bloque.trim(),
      capacidadPcs: input.capacidadPcs,
      ...(input.estado !== undefined ? { estado: input.estado } : {})
    });
  }

  public async getRooms(filters: RoomFilters = {}): Promise<Room[]> {
    if (filters.estado !== undefined) {
      this.validateStatus(filters.estado);
    }

    return this.roomRepository.findAll(filters);
  }

  public async getRoomDetail(id: string): Promise<Room> {
    this.validateUuid(id);

    const room = await this.roomRepository.findById(id);

    if (!room) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe una habitación con identificador ${id}.`
      );
    }

    return room;
  }

  public async updateRoom(
    id: string,
    input: IUpdateRoomDTO
  ): Promise<Room> {
    this.validateUuid(id);

    if (Object.keys(input).length === 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'Debes enviar al menos un campo para actualizar.'
      );
    }

    if (input.nombre !== undefined &&
        (typeof input.nombre !== 'string' || !input.nombre.trim())) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre de la habitación es obligatorio.'
      );
    }

    if (input.bloque !== undefined &&
        (typeof input.bloque !== 'string' || !input.bloque.trim())) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El bloque de la habitación es obligatorio.'
      );
    }

    if (input.capacidadPcs !== undefined &&
        (!Number.isInteger(input.capacidadPcs) || input.capacidadPcs < 0)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidad de PCs debe ser un entero mayor o igual a cero.'
      );
    }

    if (input.estado !== undefined) {
      this.validateStatus(input.estado);
    }

    const updatedRoom = await this.roomRepository.update(id, {
      ...input,
      ...(input.nombre !== undefined ? { nombre: input.nombre.trim() } : {}),
      ...(input.bloque !== undefined ? { bloque: input.bloque.trim() } : {})
    });

    if (!updatedRoom) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe una habitación con identificador ${id}.`
      );
    }

    return updatedRoom;
  }

  private validateRoomData(input: ICreateRoomDTO): void {
    if (!input.nombre?.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre de la habitación es obligatorio.'
      );
    }

    if (!input.bloque?.trim()) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El bloque de la habitación es obligatorio.'
      );
    }

    if (!Number.isInteger(input.capacidadPcs) || input.capacidadPcs < 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidad de PCs debe ser un entero mayor o igual a cero.'
      );
    }

    if (input.estado !== undefined) {
      this.validateStatus(input.estado);
    }
  }

  private validateStatus(status: RoomStatus): void {
    const validStatuses: RoomStatus[] = [
      'OPERATIVO',
      'MANTENIMIENTO',
      'INACTIVO'
    ];

    if (!validStatuses.includes(status)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado de la habitación no es válido.'
      );
    }
  }

  private validateUuid(id: string): void {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador de la habitación debe ser un UUID válido.'
      );
    }
  }
}
