import { createContext } from "react";

export interface User {
  setIsAuth: (isAuth: boolean) => void;
  isAuth: boolean,
}

export interface AuthContextType {
  user: User | null;
}

export const AuthContext = createContext<AuthContextType>({
  user: null, 
});