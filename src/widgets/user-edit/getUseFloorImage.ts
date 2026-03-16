// hooks/useFloorImage.ts
import { getFloorInfo, getFloorImage } from "@shared/api/maps";
import { useQuery } from "@tanstack/react-query";

export const useFloorImage = (floorId: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["floor-image", floorId],
    queryFn: async () => {
      if (!floorId) return null;
      
      console.log("Загружаем этаж:", floorId);
      const floorArray = await getFloorInfo(floorId);
      const floorInfo = floorArray[0];
      
      if (floorInfo) {
        console.log("Загружаем картинку:", floorInfo.id);
        const blob = await getFloorImage(floorInfo.id);
        return {
          ...floorInfo,
          fileBlob: blob
        };
      }
      return null;
    },
    enabled: enabled && !!floorId,
    staleTime: 5 * 60 * 1000, // 5 минут
  });
};