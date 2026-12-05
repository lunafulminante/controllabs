import { Request, Response, NextFunction } from 'express';
import { DomainError } from '../errors/domain.error';

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'type' in err &&
    err.type === 'entity.parse.failed'
  ) {
    res.status(400).json({
      success: false,
      error: 'El cuerpo JSON está malformado.'
    });
    return;
  }
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    'constraint' in err &&
    err.code === '23505' &&
    err.constraint === 'users_email_unique'
  ) {
    res.status(409).json({
      success: false,
      code: 'CONFLICT',
      error: 'Ya existe un usuario registrado con ese correo.'
    });
    return;
  }
  if (
  typeof err === 'object' &&
  err !== null &&
  'code' in err &&
  'constraint' in err &&
  err.code === '23505' &&
  err.constraint === 'equipment_placa_sena_key'
 ) {
  res.status(409).json({
    success: false,
    code: 'CONFLICT',
    error: 'Ya existe un equipo registrado con esa placa SENA.'
  });
  return;
}
  if (err instanceof DomainError) {
    const statusCode = {
      VALIDATION_ERROR: 400,
      NOT_FOUND: 404,
      CONFLICT: 409
    }[err.code];

   res.status(statusCode).json({
  success: false,
  code: err.code,
  error: err.message
});
    return;
  }

  console.error('Error interno del servidor:', err);

  res.status(500).json({
    status: 'error',
    message: 'Error interno del servidor en ControlLabs',
    timestamp: new Date().toISOString()
  });
};