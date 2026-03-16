import officeStore from "app/providers/store/office";
import { useEffect } from "react";
import { useFloorImage } from "@widgets/user-edit/getUseFloorImage";

export const useCurrentFloorUpdater = (floorId: string | null, enabled: boolean = true) => {
  const { data: floorImageData, isLoading, isError, error } = useFloorImage(floorId, enabled);

  // Логирование состояния запроса
  useEffect(() => {
    console.log('=== Floor Image Query Status ===');
    console.log('floorId:', floorId);
    console.log('enabled:', enabled);
    console.log('isLoading:', isLoading);
    console.log('isError:', isError);
    console.log('error:', error);
    console.log('floorImageData:', floorImageData);
    
    if (floorImageData) {
      console.log('floorImageData type:', typeof floorImageData);
      console.log('floorImageData keys:', Object.keys(floorImageData));
      console.log('floorImageData.fileBlob:', floorImageData.fileBlob);
      
      if (floorImageData.fileBlob) {
        console.log('fileBlob type:', typeof floorImageData.fileBlob);
        console.log('fileBlob constructor:', floorImageData.fileBlob.constructor.name);
        console.log('fileBlob instanceof File:', floorImageData.fileBlob instanceof File);
        console.log('fileBlob instanceof Blob:', floorImageData.fileBlob instanceof Blob);
        console.log('fileBlob size:', floorImageData.fileBlob.size);
        console.log('fileBlob type:', floorImageData.fileBlob.type);
        
        if (floorImageData.fileBlob instanceof File) {
          console.log('File name:', floorImageData.fileBlob.name);
          console.log('File lastModified:', floorImageData.fileBlob.lastModified);
        }
      }
    }
  }, [floorId, enabled, isLoading, isError, error, floorImageData]);

  useEffect(() => {
    console.log('=== Processing Floor Image Data ===');
    
    if (!floorId) {
      console.log('No floorId provided, skipping update');
      return;
    }
    
    if (!floorImageData) {
      console.log('No floorImageData received, skipping update');
      return;
    }
    
    if (!floorImageData.fileBlob) {
      console.log('No fileBlob in floorImageData, skipping update');
      return;
    }

    console.log('Processing floor update for floorId:', floorId);
    console.log('Current officeStore floors:', officeStore.floors);
    
    const currentFloors = [...officeStore.floors];
    console.log('Current floors copy:', currentFloors);
    
    // Находим индекс этажа по ID
    const floorIndex = currentFloors.findIndex(floor => {
      const match = floor.id === floorId;
      console.log(`Comparing floor.id=${floor.id} with floorId=${floorId}, match:`, match);
      return match;
    });
    
    console.log('Found floor index:', floorIndex);
    
    if (floorIndex !== -1) {
      console.log('Updating floor at index:', floorIndex);
      
      // Обновляем найденный этаж
      const updatedFloor = {
        ...currentFloors[floorIndex],
        ...floorImageData,
        file: floorImageData.fileBlob,
      };
      
      console.log('Updated floor data:', updatedFloor);
      currentFloors[floorIndex] = updatedFloor;
      
      officeStore.setFloors(currentFloors);
      console.log(`✅ Floor ${floorId} updated with image:`, floorImageData);
    } else {
      console.log(`❌ Floor with id ${floorId} not found in store`);
      console.log('Available floor IDs:', currentFloors.map(f => f.id));
    }
  }, [floorImageData, floorId]);

  // Очистка URL при размонтировании
  useEffect(() => {
    return () => {
      if (floorImageData?.imageUrl) {
        console.log('Cleaning up imageUrl:', floorImageData.imageUrl);
        URL.revokeObjectURL(floorImageData.imageUrl);
      }
    };
  }, [floorImageData?.imageUrl]);

  return {
    isLoading,
    isError,
    error,
    floorImageData
  };
};