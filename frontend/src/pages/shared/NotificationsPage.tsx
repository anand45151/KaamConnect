import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { NotificationItem } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { formatDateTime } from '../../lib/format';

export function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications-list'],
    queryFn: async () => {
      const res = await api.get<{ notifications: NotificationItem[]; unreadCount: number }>(
        '/notifications'
      );
      return res.data;
    },
  });

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    queryClient.invalidateQueries({ queryKey: ['notifications-list'] });
    queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
  };

  const markOneRead = async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    queryClient.invalidateQueries({ queryKey: ['notifications-list'] });
    queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
  };

  if (isLoading) return <LoadingSpinner />;

  const list = data?.notifications ?? [];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#142B4A]">Notifications</h1>
          <p className="text-sm text-slate-600">{data?.unreadCount ?? 0} unread alerts</p>
        </div>
        {(data?.unreadCount ?? 0) > 0 && (
          <button onClick={markAllRead} className="kc-btn-outline text-xs">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="Notifications about job applications, bookings, messages, and reviews will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markOneRead(n.id)}
              className={`kc-card p-4 flex items-start justify-between gap-4 transition ${
                !n.isRead ? 'border-l-4 border-l-[#2878E5] bg-blue-50/30' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-[#EEF3F9] p-2 text-[#2878E5]">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#142B4A]">{n.title}</h3>
                  <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{formatDateTime(n.createdAt)}</p>
                </div>
              </div>
              {n.link && (
                <Link to={n.link} className="text-xs font-semibold text-[#2878E5] shrink-0 hover:underline">
                  View →
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
