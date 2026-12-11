import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, Home as HomeIcon, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  const dashboardPath =
    user?.role === 'CUSTOMER'
      ? '/customer/dashboard'
      : user?.role === 'WORKER'
        ? '/worker/dashboard'
        : '/admin/dashboard';

  const navLinks = [
    { to: '/services', label: 'Services' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/become-worker', label: 'Become a Worker' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#142B4A] text-white shadow-sm">
              <HomeIcon className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#142B4A]">
                Kaam<span className="text-[#2878E5]">Connect</span>
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition ${
                    isActive ? 'text-[#2878E5]' : 'text-slate-600 hover:text-[#142B4A]'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link to={dashboardPath} className="kc-btn-primary">
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="kc-btn-outline">
                  Log In
                </Link>
                <Link to="/register" className="kc-btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden space-y-3">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2 border-t border-slate-100">
              {user ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="kc-btn-primary w-full"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="kc-btn-outline w-full"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="kc-btn-primary w-full"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-[#142B4A] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 text-white font-extrabold text-lg">
                <HomeIcon className="h-5 w-5 text-[#F59E0B]" />
                KaamConnect
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Find Work. Get Help. Get It Done. Connecting Indian households with trusted local professionals.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Platform</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li><Link to="/services" className="hover:text-white">Services</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
                <li><Link to="/become-worker" className="hover:text-white">Become a Worker</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Company</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li><Link to="/about" className="hover:text-white">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
                <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
                <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Serving India</h4>
              <p className="mt-3 text-sm text-slate-400">
                Mumbai • Bengaluru • Delhi NCR • Pune • Hyderabad • Chennai
              </p>
              <p className="mt-2 text-xs text-slate-400">Support: support@kaamconnect.in</p>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-700/60 pt-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} KaamConnect Technologies Pvt. Ltd. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
