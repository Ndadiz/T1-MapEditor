import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import FormLabel from "@mui/material/FormLabel";
import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { login } from "@shared/api/auth/index";
import type { AuthData } from "@entities/model/types";
import { observer } from "mobx-react-lite";
import authStore from "app/providers/store/userStore";
import axios from "axios";
/**
 * Производит вход в административную панель
 */
const Login = observer(() => {
const navigate = useNavigate();
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState("");
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState("");
  const [authError, setAuthError] = React.useState<string | null>(null);

  const auth = useMutation({
    mutationFn: login,
    onSuccess: () => {
      authStore.setIsAuth(true);
      navigate("/");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
      // Ошибка от сервера (400, 401, 500 и т.д.)
      const serverError = error.response?.data?.error || "Ошибка авторизации";
      console.error("Ошибка при авторизации:", serverError);
      
      // Покажем пользователю
      setAuthError(serverError);
    } else {
      // Другая ошибка (сетевая, например)
      console.error("Ошибка при авторизации:", error.message);
    }
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (emailError || passwordError) {
      return;
    }
    const formData = new FormData(event.currentTarget);
    const username = formData.get("email");
    const password = formData.get("password");

    if (typeof username !== "string" || typeof password !== "string") {
      console.error("Invalid form data");
      return;
    }
    const authData: AuthData = {
      username,
      password,
    };
    auth.mutate(authData);
  };

  const validateInputs = () => {
    const email = document.getElementById("email") as HTMLInputElement;
    const password = document.getElementById("password") as HTMLInputElement;

    let isValid = true;

    if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
      setEmailError(true);
      setEmailErrorMessage("Пожалуйста введите подходящий эл. адрес");
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage("");
    }

    if (!password.value || password.value.length < 5) {
      setPasswordError(true);
      setPasswordErrorMessage(
        "Пароль должен состоять длинной минимум из 5 символов"
      );
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage("");
    }

    return isValid;
  };
  return (
    <Box
      sx={(theme) => ({
        backgroundColor: theme.palette.background.default,
        padding: "25px",
        borderRadius: "15px",
        width: {
          xs: "100%",
          sm: "100%",
          md: "30%",
        },
        margin: "0 auto",
        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1);",
      })}
    >
      <Typography
        component="h1"
        variant="h4"
        sx={{ width: "100%", fontSize: "clamp(2rem, 10vw, 2.15rem)" }}
      >
        Вход
      </Typography>
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          gap: 2,
        }}
      >
        {authError && (
          <Typography color="error" sx={{ mt: 2 }}>
            {authError == 'Invalid password'? 'Неправильный пароль': 'Введенный пользователь не найден'}
          </Typography>
        )}
        <FormControl>
          <FormLabel htmlFor="email">Email</FormLabel>
          <TextField
            error={emailError}
            helperText={emailErrorMessage}
            id="email"
            type="email"
            name="email"
            placeholder="your@email.com"
            autoComplete="email"
            autoFocus
            required
            fullWidth
            variant="outlined"
            color={emailError ? "error" : "primary"}
            sx={{
              fontSize: 16,
            }}
          />
        </FormControl>
        <FormControl>
          <FormLabel htmlFor="password">Пароль</FormLabel>
          <TextField
            error={passwordError}
            helperText={passwordErrorMessage}
            name="password"
            placeholder="••••••"
            type="password"
            id="password"
            autoComplete="current-password"
            autoFocus
            required
            fullWidth
            variant="outlined"
            color={passwordError ? "error" : "primary"}
            sx={{
              fontSize: 16,
            }}
          />
        </FormControl>
        <Button
          type="submit"
          fullWidth
          variant="contained"
          onClick={validateInputs}
          sx={{
            fontSize: 16,
          }}
        >
          Войти
        </Button>
      </Box>
    </Box>
  );
})

export  default Login
