import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import {
  Button,
  CircularProgress,
  Typography,
  useMediaQuery,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Box from "@mui/material/Box";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import { useGetMaps } from "./getMaps";
import type { Office } from "@entities/model/types";
import ServerStatus from "@shared/ui/ServerStatus";
import { useMemo } from "react";
import { deleteOffice } from "@shared/api/maps";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@shared/lib/query";

export default function MapList() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { data: officeData, isLoading, error } = useGetMaps();
  const deleteMutation = useMutation({
    mutationFn: deleteOffice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offices"] });
    },
  });

  const handleRemove = (
    event: React.MouseEvent<HTMLButtonElement>,
    id: string
  ) => {
    event.stopPropagation();
    deleteMutation.mutate(id);
  };

  const offices: Office[] = useMemo(() => {
    return Array.isArray(officeData)
      ? officeData
      : Object.values(officeData || {});
  }, [officeData]);
  if (isLoading)
    return (
      <ServerStatus>
        <CircularProgress />
      </ServerStatus>
    );
  if (error) return <ServerStatus>Error: {error.message}</ServerStatus>;

  // Верстка карточек для мобильной версии
  const renderMobileCards = () => (
    <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
      {offices.length > 0 ? (
        offices.map((office) => (
          <Paper key={office.id} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {office.name || "Без названия"}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Адрес: {office.address || "Без адреса"}
            </Typography>
            <Box display="flex" justifyContent="flex-end" gap={1}>
              <Button
                variant="contained"
                size="small"
                color="primary"
                onClick={() => navigate(`map/${office.id}`)}
                sx={{ minWidth: "auto", padding: "6px" }}
              >
                <EditIcon fontSize="small" />
              </Button>
              <Button
                variant="contained"
                size="small"
                color="error"
                onClick={(e) => {
                  if (office.id) {
                    handleRemove(e, office.id);
                  }
                }}
                sx={{ minWidth: "auto", padding: "6px" }}
              >
                <DeleteIcon fontSize="small" />
              </Button>
            </Box>
          </Paper>
        ))
      ) : (
        <Typography align="center" sx={{ mt: 4 }}>
          Нет доступных карт
        </Typography>
      )}
    </Box>
  );

  return (
    <>
      {isMobile ? (
        renderMobileCards()
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            maxWidth: { md: "100%", xs: "950px", sm: "950px" },
            margin: "auto",
          }}
        >
          <Table sx={{ minWidth: 650 }} aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell>Id</TableCell>
                <TableCell align="right">Название офиса</TableCell>
                <TableCell align="right">Адрес</TableCell>
                <TableCell align="right">Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {offices.length > 0 ? (
                offices.map((office) => (
                  <TableRow
                    key={office.id}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell component="th" scope="row">
                      {office.id || "N/A"}
                    </TableCell>
                    <TableCell align="right">
                      {office.name || "Без названия"}
                    </TableCell>
                    <TableCell align="right">
                      {office.address || "Без адреса"}
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" justifyContent="flex-end" gap={1}>
                        <Button
                          variant="contained"
                          size="small"
                          color="primary"
                          onClick={() => navigate(`map/${office.id}`)}
                          sx={{ minWidth: "auto", padding: "6px" }}
                        >
                          <EditIcon fontSize="small" />
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          color="error"
                          onClick={(e) => {
                            if (office.id) {
                              handleRemove(e, office.id);
                            }
                          }}
                          sx={{ minWidth: "auto", padding: "6px" }}
                        >
                          <DeleteIcon fontSize="small" />
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    Нет доступных карт
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
}
