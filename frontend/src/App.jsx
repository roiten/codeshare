import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LoginPage } from './features/login/LoginPage';
import { RepositoriesPage } from './features/repositories/RepositoriesPage';
import { tokenStorage } from './shared/utils/tokenStorage';
import { AssignedReview } from './features/review/view/AssignedReview/AssignedReview';
import { ReviewPatchPage } from './features/review/ReviewPatchPage';
import { MyReviewsPage } from './features/review/MyReviewsPage';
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
            element={<RepositoriesPage mode="patches" />}
          />
          <Route
            path="/repositories/:repositoryId/review-request"
            element={<RepositoriesPage mode="review-request" />}
          />
          <Route path="/reviews/my" element={<MyReviewsPage />} />
          <Route path="/reviews/assigned" element={<AssignedReview />} />
          <Route path="/reviews/assigned/:reviewId" element={<ReviewPatchPage />} />
          <Route path="/review" element={<Navigate to="/reviews/assigned" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/repositories" replace />} />
    </Routes>
  );
}

export default App;
