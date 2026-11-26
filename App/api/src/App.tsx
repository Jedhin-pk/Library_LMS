import { Suspense } from "react";
import { BrowserRouter, Navigate, useRoutes } from "react-router-dom";
import { authRoutes } from "./features/auth/routes";
import { dashBoardRoutes } from "./features/dashboard/routes";

const routes = [
  { path: "/", element: <Navigate to="/dashboard" replace /> },
  ...authRoutes,
  ...dashBoardRoutes,
  { path: "*", element: <Navigate to="/dashboard" replace /> },
];

const AppRoutes = () => {
  return useRoutes(routes);
};

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<div>Loading...</div>}>
        <AppRoutes />
      </Suspense>
    </BrowserRouter>
  );
};

export default App;



