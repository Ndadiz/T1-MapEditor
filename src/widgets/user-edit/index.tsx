import { useParams, useLocation, useNavigate } from "react-router-dom";
import EditMap from "@features/edit-map";
import type { Floor, Office } from "@entities/model/types";
import { observer } from "mobx-react-lite";
import officeStore from "app/providers/store/office";
import { addFloorImage, createOffice, updateOffice, type createResponse } from "@shared/api/maps";
import { useMutation } from "@tanstack/react-query";
import { useGetOfficeById } from "./getOfficeById";
import ServerStatus from "@shared/ui/ServerStatus";
import { CircularProgress } from "@mui/material";
import { useEffect } from "react";
import { uploadFloorImages } from "./uploadFloorImages";
import { queryClient } from "@shared/lib/query";

interface OfficeData {
  name: string;
  address: string;
  floors: Omit<Floor, "id">[];
}

const MapEditor = observer(() => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isCreate = location.pathname.endsWith("/create");
  const isDraw = location.pathname.endsWith("/draw");
  const navigate = useNavigate();
  const {
    data: officeData,
    isLoading,
    error,
  } = useGetOfficeById(id || "", !isCreate && !!id);

  const createMutationOffice = useMutation({
    mutationFn: createOffice,
    onSuccess: async (data) => {
      try {
        const allUploaded = await uploadFloorImages(
          data,
          officeStore,
          addImage
        );

        if (allUploaded) {
          alert("Офис успешно создан!");
        } else {
          alert("Офис создан, но не все изображения загружены");
        }

        navigate("/");
      } catch (error) {
        console.error("Ошибка при создании офиса:", error);
        alert("Произошла ошибка при создании данных");
      }
    },
    onError: (error) => {
      console.error("Ошибка при сохранении офиса:", error);
      alert("Не удалось создать офис");
    },
  });

  const addImage = useMutation<
    void,
    Error,
    { floorId: string; formData: FormData }
>({
    mutationFn: addFloorImage,
    onSuccess: () => {
        console.log('Изображение успешно загружено');
        queryClient.invalidateQueries({ queryKey: ['office'] });
        queryClient.invalidateQueries({ queryKey: ['floor-image'] });
    },
    onError: (error) => {
        console.error('Ошибка загрузки изображения:', error);
    }
});

  const updateMutation = useMutation<
    createResponse,
    Error,
    { id: string; office: Office }
  >({
    mutationFn: ({ id, office }) => updateOffice(id, office),
    onSuccess: async (data) => {
      try {
        const allUploaded = await uploadFloorImages(
          data,
          officeStore,
          addImage
        );

        if (allUploaded) {
          alert("Офис успешно создан!");
        } else {
          alert("Офис обновлён, но не все изображения загружены");
        }

        navigate("/");
      } catch (error) {
        console.error("Ошибка при обновлении офиса:", error);
        alert("Произошла ошибка при обновлении данных");
      }
    },
    onError: (error) => {
      console.error("Ошибка при сохранении офиса:", error);
      alert("Не удалось обновить офис");
    },
  });

  useEffect(() => {
    if (!isCreate && officeData) {
      // Обновляем основную информацию офиса
      officeStore.setName(officeData.name);
      officeStore.setAddress(officeData.address);
      officeStore.setFloors(officeData.floors);
    }

    // Инициализация для режима создания
    if (isCreate) {
      officeStore.setName("");
      officeStore.setAddress("");
      officeStore.setFloors([
        { id: `floor-${Date.now()}`, floorNumber: 1, objects: [], file: null },
      ]);
    }
  }, [isCreate, officeData]);

  if (!isCreate) {
    if (isLoading) {
      return (
        <ServerStatus>
          <CircularProgress />
        </ServerStatus>
      );
    }

    if (error) {
      return <ServerStatus>Error: {error.message}</ServerStatus>;
    }
  }
  /**
   * 
   * Формируем данные для обновления, так как не нужно передавать на сервер локальный id
   * 
   */
  const prepareOfficeData = (): OfficeData => ({
  name: officeStore.name,
  address: officeStore.address,
  floors: officeStore.floors.map((floor) => {
    const { id, floorNumber, objects } = floor;
    const baseFloor = {
      floorNumber,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      objects: objects.map(({ id: objId, createdAt, ...obj }) => {
        
        if (typeof objId === 'number') {
          return { ...obj, id: objId };
        }
        return obj;
      }),
    };

    
    if (typeof id === 'number') {
      return { ...baseFloor, id };
    }

    
    return baseFloor;
  }),
});

  const handleSave = async () => {
    let data: OfficeData;
    if (isCreate) {
      data = {
        name: officeStore.name,
        address: officeStore.address,
        floors: officeStore.getFloors,
      };
      console.log(`Имя Офиса: ${officeStore.name}`);
      console.log(`Адрес: ${officeStore.address}`);
      console.log(`Этажи: ${officeStore.floors}`);
      createMutationOffice.mutate(data);
    } else {
      data = prepareOfficeData();
      if (!id) return;
      updateMutation.mutate({ id: id, office: data });
    }
  };

  const handleCancel = () => {
    navigate("/");
  };

  return (
    <EditMap
      onSave={handleSave}
      onCancel={handleCancel}
      isDraw={isDraw}
      isCreate={isCreate}
    />
  );
});
export default MapEditor;
