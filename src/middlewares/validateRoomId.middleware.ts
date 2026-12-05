import { Request, Response, NextFunction } from 'express';

export const validateRoomId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = String(req.params.id ?? '').trim();

  const isValidUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  if (!isValidUUID) {
    res.status(400).json({
      success: false,
      message: 'El ID del aula debe ser un UUID válido.'
    });
    return;
  }

  next();
};
