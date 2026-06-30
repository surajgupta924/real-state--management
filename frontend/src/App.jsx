import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchUser } from './store/slices/authSlice';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage from './pages/public/HomePage';
import PropertiesPage from './pages/public/PropertiesPage';
import PropertyDetailsPage from './pages/public/PropertyDetailsPage';
import EMICalculatorPage from './pages/public/EMICalculatorPage';
import ComparePage from './pages/public/ComparePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import BuyerDashboard from './pages/buyer/BuyerDashboard';
import WishlistPage from './pages/buyer/WishlistPage';
import InquiriesPage from './pages/buyer/InquiriesPage';
import BuyerVisitsPage from './pages/buyer/VisitsPage';
import BuyerComparePage from './pages/buyer/ComparePage';

import AgentDashboard from './pages/agent/AgentDashboard';
import AgentPropertiesPage from './pages/agent/AgentPropertiesPage';
import PropertyFormPage from './pages/agent/PropertyFormPage';
import AgentLeadsPage from './pages/agent/AgentLeadsPage';
import AgentVisitsPage from './pages/agent/AgentVisitsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminPropertiesPage from './pages/admin/AdminPropertiesPage';
import AdminLeadsPage from './pages/admin/AdminLeadsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';

import NotificationsPage from './pages/shared/NotificationsPage';
import ProfilePage from './pages/shared/ProfilePage';

const AppInitializer = ({ children }) => {
  const dispatch = useDispatch();
  useEffect(() => {
    if (localStorage.getItem('accessToken')) {
      dispatch(fetchUser());
    } else {
      dispatch(fetchUser()).catch(() => {});
    }
  }, [dispatch]);
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AppInitializer>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="properties" element={<PropertiesPage />} />
            <Route path="properties/:id" element={<PropertyDetailsPage />} />
            <Route path="emi-calculator" element={<EMICalculatorPage />} />
            <Route path="compare" element={<ComparePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          <Route path="buyer" element={<ProtectedRoute roles={['buyer']}><DashboardLayout role="buyer" /></ProtectedRoute>}>
            <Route index element={<BuyerDashboard />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="inquiries" element={<InquiriesPage />} />
            <Route path="visits" element={<BuyerVisitsPage />} />
            <Route path="compare" element={<BuyerComparePage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="agent" element={<ProtectedRoute roles={['agent']}><DashboardLayout role="agent" /></ProtectedRoute>}>
            <Route index element={<AgentDashboard />} />
            <Route path="properties" element={<AgentPropertiesPage />} />
            <Route path="properties/new" element={<PropertyFormPage />} />
            <Route path="properties/:id/edit" element={<PropertyFormPage />} />
            <Route path="leads" element={<AgentLeadsPage />} />
            <Route path="visits" element={<AgentVisitsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout role="admin" /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="properties" element={<AdminPropertiesPage />} />
            <Route path="leads" element={<AdminLeadsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>
        </Routes>
      </AppInitializer>
    </BrowserRouter>
  );
}

export default App;
