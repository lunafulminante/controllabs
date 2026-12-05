
export type DeviceType =
  | 'COMPUTADOR'
  | 'MOUSE'
  | 'TECLADO'
  | 'CARGADOR'
  | 'TELEVISOR'
  | 'CONTROL_TV';

export interface ICreateDeviceDTO {
  placaSena: string;
  codigoActivo: string;
  tipo: DeviceType;
  roomId: string;
  estado?: string;
}

export interface IUpdateDeviceDTO {
  placaSena?: string;
  codigoActivo?: string;
  tipo?: DeviceType;
  roomId?: string;
  estado?: string;
}
