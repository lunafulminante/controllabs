import { Request, Response, NextFunction } from 'express';
import { RoomStatus } from '../dtos/room.dto';

const validStatuses: RoomStatus[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'INACTIVO'
];

export const validateRoom = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { nombre, bloque, capacidadPcs, estado } = req.body;

  const isValidRoom =
    typeof nombre === 'string' &&
    nombre.trim() !== '' &&
    typeof bloque === 'string' &&
    bloque.trim() !== '' &&
    Number.isInteger(capacidadPcs) &&
    capacidadPcs >= 0 &&
    (
      estado === undefined ||
      (
        typeof estado === 'string' &&
        validStatuses.includes(estado.toUpperCase() as RoomStatus)
      )
    );

  if (!isValidRoom) {
    res.status(400).json({
      success: false,
      message: 'Los datos del aula son inválidos.'
    });
    return;
  }

  next();
};
