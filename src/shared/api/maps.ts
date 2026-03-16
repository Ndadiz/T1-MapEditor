import type { Office, Floor, MapObject } from "@entities/model/types";
import { $host } from ".";

export const fetchOffices = async (): Promise<Office[]> => {
  const response =  await $host.get<Office[]>("/api/offices");
  return response.data;
};

export const fetchOneOffice = (id:string) => $host.get(`/api/offices/${id}`).then(res => res.data)

export type createResponse = Office & {
  floors: Floor[];
};
export const fetchObject = (id:string) => $host.get(`/api/objects/${id}`).then(res => res.data)

export const fetchObjects = async (): Promise<MapObject[]> => {
  const response = await $host.get("/api/objectType");
  return response.data
}

export const createOffice = async (office: Office): Promise<createResponse> => {
  const response =  await $host.post(`/api/offices`, office);
  return response.data
};
export type createFloorResponse = {
  floorId: string,
  floorNumber: number,
  description?: string
}

export const createFloor = async (officeId: string): Promise<createFloorResponse> => {
  const response =  await $host.post(`/api/office/${officeId}/floors`);
  return response.data
}

export const createObject = async (object: MapObject): Promise<MapObject> => {
  return await $host.post(`/api/objectType`, object)
}

export type updateResponse =  Omit<Office, "id"> & {
  floors: Floor[];
};

export const updateOffice = async (id:string, office: Office): Promise<createResponse> => {
  const response = await $host.patch(`/api/offices/${id}`, office);
  return response.data;
};

type addFloorImage = {
  floorId: string,
  formData: FormData
}

export const addFloorImage = async ({ floorId, formData }: addFloorImage) => {
  const response = await $host.post(`/api/floors/${floorId}/maps/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const deleteObject = async (id: string): Promise<void> => {
  await $host.delete(`/api/objectType/${id} `)
}

export const deleteOffice = async (id: string): Promise<void> => {
  await $host.delete(`/api/offices/${id}`);
};

export const getFloorImage = async(id: string): Promise<Blob> => {
  const response = await $host.get(`/api/maps/${id}/download`,{
    responseType: 'blob'
  });
  return response.data;
}

export const getFloorInfo = async(id: string) => {
  const response = await $host.get(`/api/floors/${id}/maps`);
  return response.data;
}


