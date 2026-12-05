
import { Request, Response, NextFunction } from 'express';
import { userService } from '../container';
import { ICreateUserDTO } from '../dtos/user.dto';
import { UserFilters, UserRole } from '../repositories/user.repository';

export class UserController {
  public static createUser = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await userService.createUser(req.body as ICreateUserDTO);

      res.status(201).json({
        success: true,
        message: 'Usuario creado correctamente.',
        data: user
      });
    } catch (error) {
      next(error);
    }
  };

  public static getUsersByFilter = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const filters: UserFilters = {};

      if (typeof req.query.role === 'string') {
        filters.role = req.query.role.toUpperCase() as UserRole;
      }

      if (typeof req.query.activo === 'string') {
        if (req.query.activo !== 'true' && req.query.activo !== 'false') {
          res.status(400).json({
            success: false,
            message: 'El filtro activo debe ser true o false.'
          });
          return;
        }

        filters.activo = req.query.activo === 'true';
      }

      const users = await userService.getUsers(filters);

      res.status(200).json({
        success: true,
        data: users
      });
    } catch (error) {
      next(error);
    }
  };

  public static getUserById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id ?? '');
      const user = await userService.getUserDetail(id);

      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateUser = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id ?? '');

      const user = await userService.updateUser(
        id,
        req.body as Partial<ICreateUserDTO>
      );

      res.status(200).json({
        success: true,
        message: 'Usuario actualizado correctamente.',
        data: user
      });
    } catch (error) {
      next(error);
    }
  };
  public static deactivateUser = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id ?? '');
      const user = await userService.deactivateUser(id);

      res.status(200).json({
        success: true,
        message: 'Usuario desactivado correctamente.',
        data: user
      });
    } catch (error) {
      next(error);
    }
  };
}
