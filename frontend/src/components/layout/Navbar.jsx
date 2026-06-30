import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Building2, Menu, X, Bell, GitCompare } from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const compareCount = useSelector((state) => state.compare.properties.length);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'agent' ? '/agent' : '/buyer';

  const links = [
    { to: '/', label: 'Home' },
    { to: '/properties', label: 'Properties' },
    { to: '/emi-calculator', label: 'EMI Calculator' },
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <Building2 className="h-8 w-8 text-primary-600" />
          <span className="text-lg font-bold text-slate-900 hidden sm:block">Smart Real Estate</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="text-sm font-medium text-slate-600 hover:text-primary-600 transition">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link to="/compare" className="relative p-2 text-slate-600 hover:text-primary-600">
            <GitCompare className="h-5 w-5" />
            {compareCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] text-white">
                {compareCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <>
              <Link to={`${dashboardPath}/notifications`} className="p-2 text-slate-600 hover:text-primary-600">
                <Bell className="h-5 w-5" />
              </Link>
              <Link
                to={dashboardPath}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-primary-600 hidden sm:block">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
              >
                Register
              </Link>
            </>
          )}

          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 px-4 py-3 space-y-2">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-slate-600"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
