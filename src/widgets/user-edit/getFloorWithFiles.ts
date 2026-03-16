import { getFloorInfo, getFloorImage } from "@shared/api/maps";
import { useQueries } from "@tanstack/react-query";
import type { Floor } from "@entities/model/types";

export const useGetFloorsWithFiles = (floors: Floor[] = [], enabled: boolean) => {
  return useQueries({
    queries: floors.map((floor) => ({
      queryKey: ["floor-file", floor.id],
      queryFn: async () => {
        // 1. получаем инфо по этажу
        console.log("Id этажа", floor.id);
        const floorArray = await getFloorInfo(floor.id);
        const floorInfo = floorArray[0]
       console.log(floorInfo)
        // 2. качаем сам файл
        if (floorInfo) {
          console.log("Картинка", floorInfo.id);
          const blob = await getFloorImage(floorInfo.id);
          return { ...floorInfo, fileBlob: blob };
        }
        return floorInfo;
      },
      enabled: enabled && !!floor.id,
    })),
  });
};
