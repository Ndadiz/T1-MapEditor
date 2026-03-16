import { useQuery } from "@tanstack/react-query";
import { fetchOffices } from "@shared/api/maps";
import type { Office } from "@entities/model/types";

export const useGetMaps = () => {
  return useQuery< Office[], Error>({
    queryKey: ['offices'],
    queryFn: fetchOffices,
  });
};