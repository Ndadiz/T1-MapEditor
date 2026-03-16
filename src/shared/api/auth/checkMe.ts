import { useQuery } from "@tanstack/react-query";
import { check } from ".";
import type { checkResponse } from "@entities/model/types";

export const useCheckMe = () => {
  return useQuery< checkResponse, Error>({
    queryKey: ['me'],
    queryFn: check,
  });
};