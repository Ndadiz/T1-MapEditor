import type { Floor } from "@entities/model/types";

interface FloorData {
  id: string; 
  floorNumber: number;
}

interface OfficeStore {
  floors: Floor[]; 
}

interface AddImageMutation {
  mutateAsync: (variables: { floorId: string; formData: FormData }) => Promise<unknown>;
}

export const uploadFloorImages = async (
   data:{ floors: FloorData[] },
  officeStore: OfficeStore,
  addImage: AddImageMutation
) => {
  const serverFloors = data.floors;
  const storeFloors = officeStore.floors;

  const results = await Promise.allSettled(
    storeFloors.map(async (storeFloor) => {
      // Обрабатываем только этажи, у которых есть файл
      if (!storeFloor.file) {
        console.log(`Нет файла для этажа ${storeFloor.floorNumber}, пропускаем`);
        return Promise.resolve();
      }

      // Находим соответствующий этаж с сервера по номеру этажа
      const serverFloor = serverFloors.find(
        floor => floor.floorNumber === storeFloor.floorNumber
      );

      if (!serverFloor) {
        console.warn(`Этаж ${storeFloor.floorNumber} не найден на сервере`);
        return Promise.resolve();
      }

      const formData = new FormData();
      formData.append("name", `Floor ${storeFloor.floorNumber}`);
      formData.append("file", storeFloor.file);

      try {
        console.log(`Загружаем изображение для этажа ${storeFloor.floorNumber}, floorId: ${serverFloor.id}`);
        const result = await addImage.mutateAsync({
          floorId: String(serverFloor.id),
          formData: formData,
        });
        console.log(`Успешно загружено изображение для этажа ${storeFloor.floorNumber}`);
        return result;
      } catch (error) {
        console.error(`Ошибка загрузки изображения для этажа ${storeFloor.floorNumber}:`, error);
        throw error;
      }
    })
  );

  const failedUploads = results.filter(result => result.status === "rejected");

  if (failedUploads.length > 0) {
    console.error(`Не удалось загрузить ${failedUploads.length} изображений`);
    alert(`Не удалось загрузить ${failedUploads.length} изображений`);
  } else {
    console.log('Все изображения успешно загружены');
  }

  return failedUploads.length === 0;
};
