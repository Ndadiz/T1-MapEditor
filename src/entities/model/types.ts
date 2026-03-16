export interface Office {
    id?: string,
    name:string,
    address:string,
    description?:string,
}

export interface BaseMarker {
  id?: string;
  x: number;
  y: number;
  type: string;
  label: string;
  isLocal?: boolean;
  createdAt?:string
}

export interface WallMarker extends BaseMarker {
  type: 'wall';
  points: { x: number; y: number }[]; // точки полигона стены
  endPoint: { x: number; y: number }; // конечная точка
  thickness?: number; // толщина стены
}

export type Marker = BaseMarker | WallMarker;

export interface Floor  {
  id: string;
  floorNumber: number;
  objects: Marker[];
  file?: Blob | null;
}

export interface MapObject {
  id: string;
  name: string;
  icon: string;
}

export interface AuthData {
    username: string,
    password: string,
    role?: string
    data?: string[]
}

export interface LoginResponse {
  refreshToken: string;
}

export interface checkResponse{
  valid: boolean;
}