import {
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Chip,
  Box,
  Button,
} from "@mui/material";
import { observer } from "mobx-react-lite";
import { useState, useEffect } from "react";
import React from "react";
import officeStore from "app/providers/store/office";

type AddTag = {
  labels: string;
  openTagModal: boolean;
  setOpenTagModal: React.Dispatch<React.SetStateAction<boolean>>;
  objectId: string;
};

const TagModal = observer(
  ({ labels, openTagModal, setOpenTagModal, objectId }: AddTag) => {
    console.log(`Теги в addTag ${labels}`);

    const processLabels = (labelsString: string) => {
      return labelsString
        .split(",")
        .map((tag) => {
          const trimmedTag = tag.trim();
          if (trimmedTag.length === 0) return trimmedTag;
          return trimmedTag.charAt(0).toUpperCase() + trimmedTag.slice(1);
        })
        .filter((tag) => tag.length > 0);
    };

    const initialLabels = processLabels(labels);

    const [labelList, setLabelList] = useState<string[]>(initialLabels);
    const [inputValue, setInputValue] = useState<string>(
      initialLabels.join(", ")
    );

    useEffect(() => {
      if (openTagModal) {
        const processedLabels = processLabels(labels);
        setLabelList(processedLabels);
        setInputValue(processedLabels.join(", "));
      }
    }, [openTagModal, labels]);

    const handleAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setInputValue(value);

      const newLabels = value
        .split(",")
        .map((tag) => {
          const trimmedTag = tag.trim();
          if (trimmedTag.length === 0) return trimmedTag;
          return trimmedTag.charAt(0).toUpperCase() + trimmedTag.slice(1);
        })
        .filter((tag) => tag.length > 0);

      setLabelList(newLabels);
    };

    const handleDelete = (tagToDelete: string) => {
      const newLabelList = labelList.filter((tag) => tag !== tagToDelete);
      setLabelList(newLabelList);
      setInputValue(newLabelList.join(", "));
    };

    return (
      <Dialog
        open={openTagModal}
        onClose={() => {
          setOpenTagModal(false);
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Редактирование атрибутов объекта</DialogTitle>
        <DialogContent>
          <Typography>Запишите все атрибуты через запятую</Typography>

          <TextField
            label="Атрибуты"
            value={inputValue}
            onChange={handleAdd}
            fullWidth
            multiline
            rows={2}
            sx={{ mt: 2, mb: 2 }}
          />

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
            {labelList.map((tag, index) => (
              <Chip
                key={index}
                label={tag}
                onDelete={() => handleDelete(tag)}
                sx={{
                  bgcolor: "primary.main",
                  color: "white",
                }}
              />
            ))}
          </Box>
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
            <Button onClick={() => setOpenTagModal(false)}>Отмена</Button>
            <Button
              onClick={() => {
                officeStore.setObjectLabels(objectId, labelList.join(", "));
                setOpenTagModal(false);
              }}
              variant="contained"
            >
              Сохранить
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }
);

export default TagModal;
