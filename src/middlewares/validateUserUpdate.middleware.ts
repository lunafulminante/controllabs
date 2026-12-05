import { Request, Response, NextFunction } from 'express';

export const validateUserUpdate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (
    typeof body !== 'object' ||
    body === null ||
    Array.isArray(body)
  ) {
    res.status(400).json({
      success: false,
      error: 'Los datos de actualización deben ser un objeto.'
    });
    return;
  }

  const user = body as Record<string, unknown>;
  const allowedFields = ['name', 'email', 'role'];
  const fields = Object.keys(user);

  if (
    fields.length === 0 ||
    fields.some(field => !allowedFields.includes(field))
  ) {
    res.status(400).json({
      success: false,
      error: 'Debes enviar al menos un campo válido: name, email o role.'
    });
    return;
  }

  if (
    user.name !== undefined &&
    (typeof user.name !== 'string' || user.name.trim() === '')
  ) {
    res.status(400).json({
      success: false,
      error: 'El nombre debe ser un texto no vacío.'
    });
    return;
  }

  if (
    user.email !== undefined &&
    (
      typeof user.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)
    )
  ) {
    res.status(400).json({
      success: false,
      error: 'El correo electrónico no tiene un formato válido.'
    });
    return;
  }

  if (
    user.role !== undefined &&
    (typeof user.role !== 'string' || user.role.trim() === '')
  ) {
    res.status(400).json({
      success: false,
      error: 'El rol debe ser un texto no vacío.'
    });
    return;
  }

  next();
};