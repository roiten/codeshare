import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LoginPage } from './features/login/LoginPage';
import { RepositoriesPage } from './features/repositories/RepositoriesPage';
import { tokenStorage } from './shared/utils/tokenStorage';
import { AssignedReview } from './features/review/view/AssignedReview/AssignedReview';
import { ReviewPatchPage } from './features/review/ReviewPatchPage';
import { MyReviewsPage } from './features/review/MyReviewsPage';
import { ReviewRequestPage } from './features/review/ReviewRequestPage';

import { AppLayout } from './shared/layout/AppLayout';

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

          <Route path="/reviews/my" element={<AssignedReview mode="my" />} />

          <Route
            path="/reviews/assigned"
            element={<AssignedReview mode="assigned" />}
          />
          <Route path="/reviews/:reviewId" element={<ReviewPatchPage />} />
          <Route
            path="/review/new/:repositoryId"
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
