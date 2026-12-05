
import { Request, Response, NextFunction } from 'express';
import { deviceService } from '../container';
import {
  ICreateDeviceDTO,
  IUpdateDeviceDTO,
  DeviceType
} from '../dtos/device.dto';
import { DeviceFilters } from '../repositories/device.repository';

export class DeviceController {

  public static createDevice = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const device = await deviceService.createDevice(
        req.body as ICreateDeviceDTO
      );

      res.status(201).json({
        success: true,
        data: device
      });
    } catch (error) {
      next(error);
    }
  };

  public static getDevicesByFilter = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const filters: DeviceFilters = {
        ...(typeof req.query.placaSena === 'string'
          ? { placaSena: req.query.placaSena }
          : {}),
        ...(typeof req.query.codigoActivo === 'string'
          ? { codigoActivo: req.query.codigoActivo }
          : {}),
        ...(typeof req.query.tipo === 'string'
          ? { tipo: req.query.tipo as DeviceType }
          : {}),
        ...(typeof req.query.roomId === 'string'
          ? { roomId: req.query.roomId }
          : {}),
        ...(typeof req.query.estado === 'string'
          ? { estado: req.query.estado }
          : {})
      };

      const devices = await deviceService.getDevices(filters);

      res.status(200).json({
        success: true,
        data: devices
      });
    } catch (error) {
      next(error);
    }
  };

  public static getDeviceById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = req.params.id;

      if (typeof id !== 'string') {
        res.status(400).json({
          success: false,
          error: 'El identificador del equipo no es válido.'
        });
        return;
      }

      const device = await deviceService.getDeviceDetail(id);

      res.status(200).json({
        success: true,
        data: device
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateDevice = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = req.params.id;

      if (typeof id !== 'string') {
        res.status(400).json({
          success: false,
          error: 'El identificador del equipo no es válido.'
        });
        return;
      }

      const device = await deviceService.updateDevice(
        id,
        req.body as IUpdateDeviceDTO
      );

      res.status(200).json({
        success: true,
        data: device
      });
    } catch (error) {
      next(error);
    }
  };
}
