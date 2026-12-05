
import { Request, Response, NextFunction } from 'express';

export const validateDeviceId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = req.params.id;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof id !== 'string' || !uuidRegex.test(id)) {
    res.status(400).json({
      success: false,
      error: 'El identificador del equipo debe ser un UUID válido.'
    });
    return;
  }

  next();
};
