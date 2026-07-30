import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LoginPage } from '@/pages/login';
import { RepositoriesPage } from '@/pages/repositories';
import { tokenStorage } from '@/shared/utils/tokenStorage.ts';
import { ReviewsPage } from '@/pages/reviews';
import { ReviewPatchPage } from '@/pages/review-patch';
import { ReviewRequestPage } from '@/pages/review-request';
import { AppLayout } from '@/shared/layout/AppLayout.tsx';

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
        <Route element={<AppLayout />}>
          <Route path="/repositories" element={<RepositoriesPage />} />
          <Route
            path="/repositories/:repositoryId/patches"
            element={<RepositoriesPage />}
          />
          <Route path="/reviews/my" element={<ReviewsPage mode="my" />} />
          <Route
            path="/reviews/assigned"
            element={<ReviewsPage mode="assigned" />}
          />
          <Route path="/reviews/:reviewId" element={<ReviewPatchPage />} />
          <Route
            path="/review/new/:repositoryId"
            element={<ReviewRequestPage />}
          />
          <Route
            path="/review/edit/:repositoryId/:reviewId"
            element={<ReviewRequestPage />}
          />
          <Route
            path="/review"
            element={<Navigate to="/reviews/assigned" replace />}
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/repositories" replace />} />
    </Routes>
  );
}

export default App;
