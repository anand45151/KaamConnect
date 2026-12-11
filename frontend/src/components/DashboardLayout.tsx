import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  Users,
  History,
  MessageSquare,
  Bell,
  UserCircle,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  ClipboardList,
  CheckSquare,
  IndianRupee,
  ShieldCheck,
  FolderKanban,
  Star,
  AlertTriangle,
  BarChart3,
  Home as HomeIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CUSTOMER_NAV: NavItem[] = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/create-job', label: 'Post a New Job', icon: PlusCircle },
  { to: '/customer/jobs', label: 'My Jobs', icon: Briefcase },
  { to: '/customer/applications', label: 'Worker Applications', icon: ClipboardList },
  { to: '/customer/find-workers', label: 'Find Workers', icon: Users },
  { to: '/customer/bookings', label: 'Booking History', icon: History },
  { to: '/customer/messages', label: 'Messages', icon: MessageSquare },
  { to: '/customer/notifications', label: 'Notifications', icon: Bell },
  { to: '/customer/profile', label: 'My Profile', icon: UserCircle },
  { to: '/customer/settings', label: 'Settings', icon: Settings },
];

const WORKER_NAV: NavItem[] = [
  { to: '/worker/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/worker/jobs', label: 'Available Jobs', icon: Search },
  { to: '/worker/applications', label: 'My Applications', icon: ClipboardList },
  { to: '/worker/accepted-jobs', label: 'My Accepted Jobs', icon: CheckSquare },
  { to: '/worker/history', label: 'Work History', icon: History },
  { to: '/worker/earnings', label: 'Earnings', icon: IndianRupee },
  { to: '/worker/messages', label: 'Messages', icon: MessageSquare },
  { to: '/worker/notifications', label: 'Notifications', icon: Bell },
  { to: '/worker/profile', label: 'My Profile', icon: UserCircle },
  { to: '/worker/verification', label: 'Verification', icon: ShieldCheck },
  { to: '/worker/settings', label: 'Settings', icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/verifications', label: 'Worker Verification', icon: ShieldCheck },
  { to: '/admin/jobs', label: 'Job Management', icon: Briefcase },
  { to: '/admin/categories', label: 'Category Management', icon: FolderKanban },
  { to: '/admin/reviews', label: 'Reviews Management', icon: Star },
  { to: '/admin/complaints', label: 'Complaints', icon: AlertTriangle },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems =
    user?.role === 'CUSTOMER'
      ? CUSTOMER_NAV
      : user?.role === 'WORKER'
        ? WORKER_NAV
        : ADMIN_NAV;

  const { data: notifData } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: async () => {
      const res = await api.get<{ unreadCount: number }>('/notifications');
      return res.data;
    },
    refetchInterval: 20000,
    enabled: Boolean(user),
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const notificationsPath =
    user?.role === 'CUSTOMER'
      ? '/customer/notifications'
      : user?.role === 'WORKER'
        ? '/worker/notifications'
        : '/admin/dashboard';

  return (
    <div className="min-h-screen flex bg-[#F7F9FC]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-[#142B4A] text-white transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2878E5]">
              <HomeIcon className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">
              Kaam<span className="text-[#F59E0B]">Connect</span>
            </span>
          </Link>
          <button
            className="lg:hidden text-slate-300 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
            {user?.role} Portal
          </p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">{user?.name}</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#2878E5] text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-500 hidden sm:inline">
              Find Work. Get Help. Get It Done.
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user?.role !== 'ADMIN' && (
              <Link
                to={notificationsPath}
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <Bell className="h-5 w-5" />
                {(notifData?.unreadCount ?? 0) > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[11px] font-bold text-white">
                    {notifData?.unreadCount}
                  </span>
                )}
              </Link>
            )}
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#142B4A] text-xs font-bold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-semibold text-[#142B4A] hidden sm:inline">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
