import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { useState, useRef } from "react";
import slugify from 'slugify';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { svgToDataUrl } from "@shared/lib/svgToDataUrl";
import { createObject } from "@shared/api/maps";
import { useMutation } from "@tanstack/react-query";
import type { MapObject } from "@entities/model/types";
import { queryClient } from "@shared/lib/query";


type AddCustomObjectProps = {
  openAddCustomObject: boolean;
  setOpenAddCustomObject: React.Dispatch<React.SetStateAction<boolean>>;
};

const AddCustomObject = ({
  openAddCustomObject,
  setOpenAddCustomObject,
}: AddCustomObjectProps) => {
  const [objectName, setObjectName] = useState("");
  const [slug, setSlug] = useState("");
  const [svgContent, setSvgContent] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createMutationObject = useMutation({
      mutationFn: createObject,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['objects'] });
        setOpenAddCustomObject(false);
    }
    });
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setObjectName(name);
    
    // Генерируем slug с помощью slugify и переводим в верхний регистр
    const generatedSlug = slugify(name, {
      lower: false,          
      strict: true,          
      locale: 'ru'           
    }).toUpperCase(); 
    
    setSlug(generatedSlug);
  };

  const handleSvgFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSvgContent(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleSave = () => {
    console.log({ objectName, slug, svgContent });

    const data: MapObject = {
        id: slug,
        name: objectName,
        icon: svgContent
    }

    createMutationObject.mutate(data)
    setOpenAddCustomObject(false);
    setObjectName("");
    setSlug("");
    setSvgContent("");
  };

  const handleCancel = () => {
    setOpenAddCustomObject(false);
    setObjectName("");
    setSlug("");
    setSvgContent("");
  };

  return (
    <Dialog
      open={openAddCustomObject}
      onClose={handleCancel}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>Добавление нового объекта</DialogTitle>
      <DialogContent>
        <Box sx={{ pl: 2, pt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          {/* Поле для имени объекта */}
          <TextField
            label="Имя объекта"
            value={objectName}
            onChange={handleNameChange}
            fullWidth
            required
          />

          <TextField
            label="Slug"
            value={slug}
            InputProps={{
              readOnly: true,
              endAdornment: slug && (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => navigator.clipboard.writeText(slug)}
                    edge="end"
                  >
                    <ContentCopyIcon />
                  </IconButton>
                </InputAdornment>
              )
            }}
            fullWidth
            helperText="Генерируется автоматически из имени объекта"/>

          {/* Поле для загрузки SVG */}
          <Box>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleSvgFileChange}
              accept=".svg,image/svg+xml"
              style={{ display: 'none' }}
            />
            <Button
              variant="outlined"
              onClick={() => fileInputRef.current?.click()}
              fullWidth
            >
              {svgContent ? "Заменить SVG" : "Загрузить SVG файл"}
            </Button>
            
            {svgContent && (
              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                <img 
                  src={svgToDataUrl(svgContent)} 
                  alt="SVG Preview" 
                  style={{ maxWidth: '100px', height: 'auto' }}
                />
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions
        sx={{ display: "flex", justifyContent: "flex-end", mt: 2, px: 3, pb: 2 }}
      >
        <Button onClick={handleCancel}>Отмена</Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={!objectName.trim() || !svgContent}
        >
          Сохранить
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddCustomObject;