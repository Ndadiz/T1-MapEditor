import { useQuery } from "@tanstack/react-query";
import { fetchObjects} from "@shared/api/maps";
import type { MapObject} from "@entities/model/types";

export const useGetObjects = () => {
  return useQuery< MapObject[], Error>({
    queryKey: ['objects'],
    queryFn: fetchObjects,
  });
};