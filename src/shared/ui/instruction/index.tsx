import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
type InstructionProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};
import MiddleBtn from "@shared/ui/instruction/assets/middle-mouse-btn.svg?react";
import ZoomOut from "@shared/ui/instruction/assets/Zoom-out.svg?react";
import ZoomIn from "@shared/ui/instruction/assets/Zoom-in.svg?react";
import LeftClick from "@shared/ui/instruction/assets/Left-click.svg?react";
import DoubleLeftClick from "@shared/ui/instruction/assets/Left-DoubleClick.svg?react";

export default function Instruction({ open, setOpen }: InstructionProps) {
  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
      <DialogTitle>Управление в редакторе карты</DialogTitle>
      <DialogContent>
        <Box sx={{ pl: 2 }}>
          <Typography sx={{ display: "flex", alignItems: "center" }}>
            Зажмите <MiddleBtn width={70} height={70} /> для перемещение по
            карте
          </Typography>
          <Typography sx={{ display: "flex", alignItems: "center" }}>
            Выберите объект в панели слева и нажмите <LeftClick width={70} height={70} /> чтобы добавить объект на карту
          </Typography>
          <Typography sx={{ display: "flex", alignItems: "center" }}>
            Наведитесь на объект и нажмите <DoubleLeftClick width={70} height={70}/> чтобы добавить атрибуты объекту
          </Typography>
          <Typography sx={{ display: "flex", alignItems: "center" }}>
            <ZoomOut width={70} height={70} /> чтобы отдалить <ZoomIn  width={70} height={70}/> чтобы приблизить
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() => setOpen(false)}
          variant="contained"
          color="primary"
        >
          Закрыть
        </Button>
      </DialogActions>
    </Dialog>
  );
}
