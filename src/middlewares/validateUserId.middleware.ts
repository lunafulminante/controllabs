
import { Request, Response, NextFunction } from 'express';

export const validateUserId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = String(req.params.id ?? '').trim();

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(id)) {
    res.status(400).json({
      success: false,
      error: 'El ID del usuario debe ser un UUID válido.'
    });
    return;
  }

  next();
};
