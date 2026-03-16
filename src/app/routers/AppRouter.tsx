import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { privateRoutes } from "./routes";
// ВРЕМЕННО: убрана проверка авторизации для тестирования без сервера
// import { publicRoutes } from "./routes";
// import Admin from "@pages/admin";
// import MapList from "@widgets/maps-list";
// import { observer } from "mobx-react-lite";
// import authStore from "app/providers/store/userStore";

const AppRouter = () => {
  return (
    <Router>
      <Routes>
        {/* ВРЕМЕННО: убрана проверка авторизации для тестирования без сервера */}
        <>
          {privateRoutes.map(route => (
            <Route
              key={route.path}
              path={route.path}
              element={route.element}
            />
          ))}
          {/* Редирект на /map/create для тестирования без сервера */}
          <Route path="/" element={<Navigate to="/map/create" replace />} />
          <Route path="*" element={<Navigate to="/map/create" replace />} />
        </>
      </Routes>
    </Router>
  );
}

export default AppRouter
