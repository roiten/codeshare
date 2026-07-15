import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { LoginPage } from "./features/login";
import { RepositoriesPage } from "./features/repositories";
import { tokenStorage } from "./shared/utils/tokenStorage";

function ProtectedRoute() {
  const location = useLocation();

  if (!tokenStorage.get()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/repositories" element={<RepositoriesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/repositories" replace />} />
    </Routes>
  );
}

export default App;
