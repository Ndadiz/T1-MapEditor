import type { AuthData, checkResponse, LoginResponse } from "@entities/model/types";
import {$host} from "..";

export const registration = async (data: AuthData ): Promise<AuthData> => {
  return await $host.post(`/auth/login`, data);
}

export const login = async (data: AuthData ): Promise<LoginResponse> => {
  const response =  await $host.post(`/auth/login`, data, {
    headers: {
      'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    }
  });
  
  return response.data
}


export const check = async (): Promise<checkResponse> => {
  const response = await $host.get(`/auth/check`);
  return response.data
}

export const logout = async () => {
  return await $host.post(`/auth/logout`);
}