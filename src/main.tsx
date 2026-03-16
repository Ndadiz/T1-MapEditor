import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "app/App.tsx";
import { createTheme, ThemeProvider } from "@mui/material";
import { typography } from "@shared/typography/index";
import './app/styles/styles.css'
import { queryClient } from "@shared/lib/query";
import { QueryClientProvider } from "@tanstack/react-query";
const myTheme = createTheme({
  typography,
  colorSchemes: {
    light: {
      palette: {
        mode: "light",
        background: {
          default: "#ffff",
          paper: "#ECF2F9",
        },
        primary: {
          main: "#1281e2",
        },
        secondary: {
          main: "#C7F1FF",
        },
      },
    },
  },
});
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={myTheme}>
      <QueryClientProvider client={queryClient}>
      <App />
      </QueryClientProvider>
    </ThemeProvider>{" "}
  </StrictMode>
);
