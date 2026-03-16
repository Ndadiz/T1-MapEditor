import { getFloorImage } from "@shared/api/maps";
import { useQueries } from "@tanstack/react-query";
import type { Floor } from "@entities/model/types";

export const useGetFloorFiles = (floors: Floor[] = [], enabled: boolean) => {
  return useQueries({
    queries: floors.map((floor) => ({
      queryKey: ['file', floor.id],
      queryFn: () => getFloorImage(floor.id),
      enabled: enabled && !!floor.id,
    }))
  });
};