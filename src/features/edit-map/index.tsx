import {
  Box,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Button,
  ListItemButton,
  FormControl,
  Select,
  MenuItem,
  Snackbar,
  Alert,
} from "@mui/material";
import { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ImageDrop from "@shared/ui/image-drop";
import type { Floor } from "@entities/model/types";
import { observer } from "mobx-react-lite";
import officeStore from "app/providers/store/office";
import SvgMap from "@widgets/svg-map";
import { SvgDrawMap } from "@features/svg-draw-map";
import { useFloorImage } from "@widgets/user-edit/getUseFloorImage";
import Instruction from "@shared/ui/instruction";
import AddCustomObject from "@features/add-custom-object";
import { useGetObjects } from "./useGetObjects";
import { useMutation } from "@tanstack/react-query";
import  { deleteObject } from "@shared/api/maps";
import { queryClient } from "@shared/lib/query";

interface MapObject {
  id: string;
  name: string;
  icon: string;
}

interface EditMapProps {
  onSave: () => void;
  onCancel: () => void;
  isDraw: boolean;
  isCreate: boolean;
}

const EditMap = observer(
  ({ onSave, onCancel, isDraw, isCreate }: EditMapProps) => {
    const [selectedObjectType, setSelectedObjectType] = useState<string | null>(
      null
    );
    const [currentFloor, setCurrentFloor] = useState<Floor>(() => {
      return (
        officeStore.floors[0] || {
          id: `floor-${Date.now() - 1}`,
          floorNumber: 1,
          object: [],
          file: null,
        }
      );
    });
    console.log(`[DEBUG] Текущий этаж:`, currentFloor);

    const [isDeleteMode, setIsDeleteMode] = useState(false);
    const toggleDeleteMode = () => {
      setSelectedObjectType(null);
      setIsDeleteMode((prev) => !prev);
    };
    const [open, setOpen] = useState(false);
    const [openAddCustomObject, setOpenAddCustomObject] = useState(false);

    const defaultMapObjects: MapObject[] = [
      { id: "PLACE", name: "Место", icon: "/icons/marker.svg" },
      { id: "PRINTER", name: "Принтер", icon: "/icons/printer.svg" },
    ];

    const { data: serverMapObjects, isLoading, isError } = useGetObjects();

    const mapObjects = serverMapObjects && serverMapObjects.length > 0 
      ? serverMapObjects 
      : defaultMapObjects;

    const drawTools: MapObject[] = [
      { id: "wall", name: "Стена", icon: "/icons/wall.svg" },
    ];
    const deleteObjectMutation = useMutation({
      mutationFn: deleteObject,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["objects"] });
      },
    });
    // Состояние для Snackbar
    const [snackbar, setSnackbar] = useState({
      open: false,
      message: '',
      severity: 'success' as 'success' | 'error' | 'warning' | 'info',
    });

    // Показ Snackbar
    const showSnackbar = (message: string, severity: 'success' | 'error' | 'warning' | 'info' = 'info') => {
      setSnackbar({
        open: true,
        message,
        severity,
      });
    };
    
    // Используем хук для получения изображения текущего этажа
    const {
      data: floorImageData,
      isLoading: isImageLoading,
      isError: imageError,
    } = useFloorImage(currentFloor?.id || "", !isCreate);

    console.log(
      `[DEBUG] useFloorImage hook вызван для floorId: ${currentFloor?.id || ""}`
    );
    console.log(`[DEBUG] useFloorImage результат:`, {
      floorImageData,
      isImageLoading,
      imageError,
    });

    // Эффект для автоматической загрузки изображения этажа
    useEffect(() => {
      if (
        floorImageData &&
        floorImageData.fileBlob &&
        !isImageLoading &&
        !currentFloor?.file
      ) {
        handleFileUpload(floorImageData.fileBlob);
      } else {
        console.log(`[DEBUG] Условия НЕ выполнены:`);
        console.log(`[DEBUG] - floorImageData существует:`, !!floorImageData);
        console.log(
          `[DEBUG] - floorImageData.fileBlob существует:`,
          !!(floorImageData && floorImageData.fileBlob)
        );
        console.log(`[DEBUG] - не загружается:`, !isImageLoading);
        console.log(`[DEBUG] - файл отсутствует:`, !currentFloor?.file);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [floorImageData, isImageLoading, currentFloor?.file]);

    const handleDeleteMarker = (objectId: string) => {
      const updatedFloors = officeStore.floors.map((floor) => {
        if (floor.id === currentFloor.id) {
          const filteredObjects = floor.objects.filter(
            (object) => object.id !== objectId
          );
          return {
            ...floor,
            objects: filteredObjects,
          };
        }
        return floor;
      });

      officeStore.setFloors(updatedFloors);
    };

    useEffect(() => {
      if (officeStore.floors.length > 0) {
        const stillExists = officeStore.floors.find(
          (f) => f.id === currentFloor.id
        );
        if (stillExists) {
          setCurrentFloor(stillExists);
        } else {
          setCurrentFloor(officeStore.floors[0]);
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [officeStore.floors, currentFloor.id]);

    const handleAddFloor = () => {
      console.log(`[DEBUG] Добавление нового этажа`);
      const maxFloorNumber = officeStore.floors.reduce(
        (max, floor) => Math.max(max, floor.floorNumber),
        0
      );
      const newFloor: Floor = {
        id: `floor-${Date.now()}`,
        floorNumber: maxFloorNumber + 1,
        objects: [],
        file: null,
      };
      console.log(`[DEBUG] Создан новый этаж:`, newFloor);
      officeStore.addFloor(newFloor);
      setCurrentFloor(newFloor);
    };

    const handleDeleteFloor = (floorId: string) => {
      console.log(`[DEBUG] Удаление этажа с id: ${floorId}`);
      if (officeStore.floors.length > 1) {
        officeStore.removeFloor(floorId);
        if (currentFloor.id === floorId) {
          console.log(
            `[DEBUG] Удален текущий этаж, устанавливаем первый этаж как текущий`
          );
          setCurrentFloor(officeStore.floors[0]);
        }
      } else {
        console.log(`[DEBUG] Невозможно удалить последний этаж`);
      }
    };

    const handleFloorChange = (floorId: string) => {
      console.log(`[DEBUG] Смена этажа на id: ${floorId}`);
      const floor = officeStore.getFloorById(floorId);
      console.log(`[DEBUG] Найден этаж:`, floor);
      if (floor) {
        setCurrentFloor(floor);
      }
    };

    const handleSelectObjectType = (type: string) => {
      console.log(`[DEBUG] Выбор типа объекта: ${type}`);
      setSelectedObjectType(type === selectedObjectType ? null : type);
      setIsDeleteMode(false);
    };

    const handleFileUpload = (uploadedFile: Blob) => {
      console.log(`[DEBUG] handleFileUpload вызван с файлом:`, uploadedFile);
      console.log(`[DEBUG] Тип файла:`, uploadedFile.type);
      console.log(`[DEBUG] Размер файла:`, uploadedFile.size);
      console.log(`[DEBUG] Текущий этаж для обновления:`, currentFloor.id);
      officeStore.updateFloorFile(currentFloor.id, uploadedFile);
    };

    const shouldShowImageDrop = () => {
      const result = !currentFloor?.file;
      console.log(`[DEBUG] shouldShowImageDrop: ${result}`);
      console.log(`[DEBUG] - currentFloor?.file:`, currentFloor?.file);
      return result;
    };

    const hideSnackbar = () => {
      setSnackbar(prev => ({ ...prev, open: false }));
    };
    const handleRemove = (id: string) => {
      deleteObjectMutation.mutate(id);
    }
    // Обработка ошибок загрузки
    useEffect(() => {
      if (isError) {
        showSnackbar('Ошибка загрузки объектов. Попробуйте обновить страницу.', 'error');
      }
    }, [isError]);
    console.log(`[DEBUG] Рендер компонента:`);
    console.log(`[DEBUG] - isDraw:`, isDraw);
    console.log(`[DEBUG] - shouldShowImageDrop():`, shouldShowImageDrop());
    console.log(`[DEBUG] - currentFloor:`, currentFloor);
    console.log(`[DEBUG] - mapObjects:`, mapObjects);
    console.log(`[DEBUG] - serverMapObjects:`, serverMapObjects);
    console.log(`[DEBUG] - isLoading:`, isLoading);
    console.log(`[DEBUG] - isError:`, isError);

    return (
      <Box sx={{ display: "flex", height: "100%" }}>
        {/* Левая панель */}
        <Box
          sx={{
            width: 300,
            borderRight: "1px solid #ddd",
            p: 2,
            bgcolor: "#fff",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" gutterBottom>
              Управление этажами
            </Typography>

            <Box sx={{ display: "flex", mb: 2, alignItems: "center" }}>
              {/* Список этажей */}
              <FormControl fullWidth size="small">
                <Select
                  value={currentFloor.id}
                  onChange={(e) => handleFloorChange(e.target.value)}
                  displayEmpty
                  sx={{
                    borderRadius: 1,
                    "& .MuiSelect-select": {
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    },
                  }}
                >
                  {officeStore.floors.map((floor) => (
                    <MenuItem
                      key={floor.id}
                      value={floor.id}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Box>
                        <Typography variant="body1">
                          Этаж {floor.floorNumber}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {floor.objects.length} маркеров
                        </Typography>
                      </Box>
                      {floor.floorNumber !== 1 && (
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFloor(floor.id);
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Кнопка добавления этажа */}
              <IconButton onClick={handleAddFloor} color="primary" size="small">
                <AddIcon />
              </IconButton>
            </Box>
            <Divider sx={{ my: 2 }} />

            {/* Объекты */}
            <Typography variant="h6" gutterBottom>
              Объекты
            </Typography>
            <List dense>
              {mapObjects.map((obj) => (
                <ListItem key={obj.id} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    selected={selectedObjectType === obj.id}
                    onClick={() => handleSelectObjectType(obj.id)}
                    sx={{
                      borderRadius: 1,
                      cursor: "pointer",
                      "&.Mui-selected": {
                        bgcolor: "primary.main",
                        color: "white",
                      },
                    }}
                  >
                    <img
                      src={obj.icon}
                      alt={obj.name}
                      width={24}
                      height={24}
                      style={{ marginRight: 8 }}
                    />
                    <ListItemText primary={obj.name} />
                  </ListItemButton>
                  <Button
                          variant="contained"
                          size="small"
                          color="error"
                          onClick={() => {
                            if (obj.id) {
                              handleRemove(obj.id);
                            }
                          }}
                          sx={{ minWidth: "auto", padding: "6px" }}
                        >
                          <DeleteIcon fontSize="small" />
                        </Button>
                </ListItem>
              ))}
            </List>

            <Box sx={{ mt: 1 }}>
              <Button
                size="small"
                fullWidth
                variant="outlined"
                onClick={() => setOpenAddCustomObject(true)}
              >
                Добавить свой объект
              </Button>
            </Box>

            {isDraw && (
              <>
                {/* Инструменты для рисования */}
                <Typography variant="h6" gutterBottom>
                  Инструменты для рисования
                </Typography>
                <List dense>
                  {drawTools.map((obj) => (
                    <ListItem key={obj.id} disablePadding sx={{ mb: 0.5 }}>
                      <ListItemButton
                        selected={selectedObjectType === obj.id}
                        onClick={() => handleSelectObjectType(obj.id)}
                        sx={{
                          borderRadius: 1,
                          cursor: "pointer",
                          "&.Mui-selected": {
                            bgcolor: "primary.main",
                            color: "white",
                          },
                        }}
                      >
                        <img
                          src={obj.icon}
                          alt={obj.name}
                          width={24}
                          height={24}
                          style={{ marginRight: 8 }}
                        />
                        <ListItemText primary={obj.name} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </>
            )}
            {/* Информация */}
            <Box sx={{ mt: 2, p: 1, bgcolor: "white", borderRadius: 1 }}>
              <Typography variant="body2">
                <strong>Текущий этаж:</strong> {currentFloor?.floorNumber}
              </Typography>
              <Typography variant="body2">
                <strong>Маркеров:</strong> {currentFloor?.objects.length || 0}
              </Typography>
              {selectedObjectType && (
                <Typography variant="body2" color="primary">
                  Выбран:{" "}
                  {mapObjects.find((o) => o.id === selectedObjectType)?.name}
                </Typography>
              )}
              <Box sx={{ mt: 1 }}>
                <Button
                  variant={isDeleteMode ? "contained" : "outlined"}
                  size="small"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={toggleDeleteMode}
                  fullWidth
                >
                  {isDeleteMode ? "Отмена" : "Режим удаления"}
                </Button>
              </Box>
              <Box sx={{ mt: 1 }}>
                <Button
                  size="small"
                  fullWidth
                  variant="outlined"
                  onClick={() => setOpen(true)}
                >
                  Инструкция по управлению
                </Button>
              </Box>
            </Box>
          </Box>

          {/* Кнопки */}
          <Box sx={{ mt: "auto", pt: 2, display: "flex", gap: 1 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={onSave}
              fullWidth
              disabled={isLoading}
            >
              Сохранить
            </Button>
            <Button
              variant="outlined"
              onClick={onCancel}
              fullWidth
              sx={{ border: "1px solid red", color: "red" }}
            >
              Отмена
            </Button>
          </Box>
        </Box>

        {/* Правая часть */}
        <Box sx={{ flex: 1, p: 2, display: "flex", flexDirection: "column" }}>
          {/* Поля офиса */}
          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <TextField
              label="Название офиса"
              value={officeStore.name}
              onChange={(e) => officeStore.setName(e.target.value)}
              fullWidth
            />
            <TextField
              label="Адрес офиса"
              value={officeStore.address}
              onChange={(e) => officeStore.setAddress(e.target.value)}
              fullWidth
            />
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography variant="h6">Карта этажа</Typography>
          </Box>
          <AddCustomObject openAddCustomObject={openAddCustomObject} setOpenAddCustomObject={setOpenAddCustomObject} />
          <Instruction open={open} setOpen={setOpen} />
          {isDraw ? (
            <SvgDrawMap
              mapObjects={mapObjects}
              selectedObjectType={selectedObjectType}
              currentFloor={currentFloor}
              isDeleteMode={isDeleteMode}
              handleDeleteMarker={handleDeleteMarker}
            />
          ) : shouldShowImageDrop() ? (
            <ImageDrop onFileUpload={handleFileUpload} />
          ) : (
            <SvgMap
              mapObjects={mapObjects}
              selectedObjectType={selectedObjectType}
              currentFloor={currentFloor}
              isDeleteMode={isDeleteMode}
              handleDeleteMarker={handleDeleteMarker}
            />
          )}
        </Box>
        <Box sx={{ display: "flex", height: "100%" }}>
          
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={hideSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={hideSnackbar}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
      </Box>
    );
  }
);

export default EditMap;