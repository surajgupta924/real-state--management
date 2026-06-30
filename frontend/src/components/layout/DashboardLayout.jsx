import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard, Building2, Users, BarChart3, Bell, Heart,
  Calendar, MessageSquare, GitCompare, User, LogOut, Menu, X, Home,
} from 'lucide-react';
import { useState } from 'react';
import { logoutUser } from '../../store/slices/authSlice';
import Toast from '../common/Toast';

const buyerLinks = [
  { to: '/buyer', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/buyer/wishlist', icon: Heart, label: 'Wishlist' },
  { to: '/buyer/inquiries', icon: MessageSquare, label: 'Inquiries' },
  { to: '/buyer/visits', icon: Calendar, label: 'Visit Requests' },
  { to: '/buyer/compare', icon: GitCompare, label: 'Compare' },
  { to: '/buyer/notifications', icon: Bell, label: 'Notifications' },
  { to: '/buyer/profile', icon: User, label: 'Profile' },
];

const agentLinks = [
  { to: '/agent', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/agent/properties', icon: Building2, label: 'Properties' },
  { to: '/agent/leads', icon: Users, label: 'Leads' },
  { to: '/agent/visits', icon: Calendar, label: 'Visits' },
  { to: '/agent/notifications', icon: Bell, label: 'Notifications' },
  { to: '/agent/profile', icon: User, label: 'Profile' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/properties', icon: Building2, label: 'Properties' },
  { to: '/admin/leads', icon: MessageSquare, label: 'Leads' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/admin/notifications', icon: Bell, label: 'Notifications' },
];

const DashboardLayout = ({ role }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = role === 'admin' ? adminLinks : role === 'agent' ? agentLinks : buyerLinks;

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white border-r border-slate-200 transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-6">
          <Building2 className="h-7 w-7 text-primary-600" />
          <span className="font-bold text-slate-900">Smart Real Estate</span>
        </div>
        <nav className="p-4 space-y-1">
          {links.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
          <NavLink to="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Home className="h-5 w-5" /> Back to Site
          </NavLink>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 p-4">
          <div className="mb-3 px-3">
            <p className="text-sm font-medium text-slate-900">{user?.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-5 w-5" /> Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 lg:px-8">
          <button className="lg:hidden p-2" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold text-slate-900 capitalize">{role} Dashboard</h1>
        </header>
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
      <Toast />
    </div>
  );
};

export default DashboardLayout;
