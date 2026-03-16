import React, { useCallback, useState } from "react";
import { 
  Box, 
  Paper, 
  Typography, 
  IconButton, 
  Snackbar, 
  Alert 
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";

interface ImageDropProps {
  onFileUpload: (file: Blob) => void;
}

const ALLOWED_EXTENSIONS = ["png", "jpg", "jpeg", "svg"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export default function ImageDrop({ onFileUpload }: ImageDropProps) {
  const [dragOver, setDragOver] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error" as "error" | "warning" | "info" | "success"
  });

  const showSnackbar = (message: string, severity: "error" | "warning" | "info" | "success" = "error") => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const isFileAllowed = (file: File): boolean => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    return ext !== undefined && ALLOWED_EXTENSIONS.includes(ext);
  };

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragOver(false);
      const files = event.dataTransfer.files;
      if (files && files[0]) {
        const file = files[0];

        if (!isFileAllowed(file)) {
          showSnackbar("Недопустимый формат файла. Разрешены только: .png, .jpg, .jpeg, .svg");
          return;
        }

        if (file.size > MAX_FILE_SIZE) {
          showSnackbar("Файл слишком большой. Максимальный размер — 5 МБ");
          return;
        }

        onFileUpload(file);
      }
    },
    [onFileUpload]
  );

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files && files[0]) {
        const file = files[0];

        if (!isFileAllowed(file)) {
          showSnackbar("Недопустимый формат файла. Разрешены только: .png, .jpg, .jpeg, .svg");
          return;
        }

        if (file.size > MAX_FILE_SIZE) {
          showSnackbar("Файл слишком большой. Максимальный размер — 5 МБ");
          return;
        }

        onFileUpload(file);
      }
    },
    [onFileUpload]
  );

  return (
    <>
      <Paper
        variant="outlined"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border: dragOver ? "2px dashed #000" : "2px dashed #aaa",
          padding: 20,
          textAlign: "center",
          cursor: "pointer",
          background: dragOver ? "#eee" : "#fafafa",
        }}
      >
        <input
          accept=".png,.jpg,.jpeg,.svg"
          style={{ display: "none" }}
          id="raised-button-file"
          type="file"
          onChange={handleChange}
        />
        <label htmlFor="raised-button-file">
          <Box display="flex" flexDirection="column" alignItems="center">
            <IconButton color="primary" aria-label="upload picture" component="span">
              <CloudUploadIcon style={{ fontSize: 60 }} />
            </IconButton>
            <Typography>Перенести или нажмите чтобы добавить карту</Typography>
          </Box>
        </label>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}