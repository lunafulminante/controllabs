import { Request, Response, NextFunction } from 'express';
import { roomService } from '../container';
import {
  ICreateRoomDTO,
  IUpdateRoomDTO,
  RoomStatus
} from '../dtos/room.dto';
import { RoomFilters } from '../repositories/room.repository';

export class RoomController {
  public static createRoom = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const room = await roomService.createRoom(
        req.body as ICreateRoomDTO
      );

      res.status(201).json({
        success: true,
        message: 'Aula creada correctamente.',
        data: room
      });
    } catch (error) {
      next(error);
    }
  };

  public static getRoomsByFilter = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const filters: RoomFilters = {};

      if (typeof req.query.bloque === 'string') {
        filters.bloque = req.query.bloque;
      }

      if (typeof req.query.estado === 'string') {
        filters.estado = req.query.estado.toUpperCase() as RoomStatus;
      }

      const rooms = await roomService.getRooms(filters);

      res.status(200).json({
        success: true,
        data: rooms
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateRoom = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id ?? '');

      const room = await roomService.updateRoom(
        id,
        req.body as IUpdateRoomDTO
      );

      res.status(200).json({
        success: true,
        message: 'Aula actualizada correctamente.',
        data: room
      });
    } catch (error) {
      next(error);
    }
  };
}
