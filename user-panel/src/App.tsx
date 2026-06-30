import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout/AppLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { ToastContainer } from './components/Toast/ToastContainer';
import { DashboardPage } from './pages/DashboardPage/DashboardPage';
import { CreateRequestPage } from './pages/CreateRequestPage/CreateRequestPage';
import { LoginPage } from './pages/LoginPage/LoginPage';
import { RequestsPage } from './pages/RequestsPage/RequestsPage';

function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="requests/new" element={<CreateRequestPage />} />
            <Route path="requests" element={<RequestsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
