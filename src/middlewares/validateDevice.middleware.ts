
import { Request, Response, NextFunction } from 'express';
import { ICreateDeviceDTO } from '../dtos/device.dto';

const validDeviceTypes = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
];

const isCreateDeviceDTO = (
  value: unknown
): value is ICreateDeviceDTO => {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const device = value as Record<string, unknown>;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  return (
    typeof device.placaSena === 'string' &&
    device.placaSena.trim() !== '' &&
    typeof device.codigoActivo === 'string' &&
    device.codigoActivo.trim() !== '' &&
    typeof device.tipo === 'string' &&
    validDeviceTypes.includes(device.tipo) &&
    typeof device.roomId === 'string' &&
    uuidRegex.test(device.roomId) &&
    (
      device.estado === undefined ||
      (
        typeof device.estado === 'string' &&
        device.estado.trim() !== ''
      )
    )
  );
};

export const validateDevicePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateDeviceDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Los datos del equipo son inválidos.'
    });
    return;
  }

  next();
};
