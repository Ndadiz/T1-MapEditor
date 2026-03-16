import AppRouter from "./routers/AppRouter";
// ВРЕМЕННО: убрана проверка авторизации для тестирования без сервера
// import authStore from "./providers/store/userStore";
// import { observer } from "mobx-react-lite";
// import { useCheckMe } from "@shared/api/auth/checkMe";
// import CircularProgress from "@mui/material/CircularProgress";
// import ServerStatus from "@shared/ui/ServerStatus";


const App = () => {
  // ВРЕМЕННО: убрана проверка авторизации для тестирования без сервера
  // const { data, isLoading, error } = useCheckMe();

  // if (isLoading) {
  //   return (
  //     <ServerStatus>
  //       <CircularProgress />
  //     </ServerStatus>
  //   );
  // }

  // if (error) {
  //   console.log("Ошибка проверки авторизации:", error.message);
  //   authStore.setIsAuth(false);
  // } else if (data?.valid === true) {
  //   authStore.setIsAuth(true);
  // } else {
  //   authStore.setIsAuth(false);
  // }

  return <AppRouter />;
};


export default App;
