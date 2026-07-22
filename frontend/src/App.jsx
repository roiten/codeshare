import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LoginPage } from './features/login/LoginPage';
import { RepositoriesPage } from './features/repositories/RepositoriesPage';
import { tokenStorage } from './shared/utils/tokenStorage';
import { ReviewPage } from './features/review/ReviewPage';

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

      <Route element={<ProtectedRoute />}>
        <Route path="/review" element={<ReviewPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/repositories" replace />} />
    </Routes>
  );
}

export default App;
