import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Send, MessageSquare } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { MessageItem } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { formatDateTime } from '../../lib/format';

interface Thread {
  id: string;
  job: { id: string; title: string; area: string; city: string };
  customer: { user: { id: string; name: string } };
  worker: { user: { id: string; name: string } };
  messages: MessageItem[];
}

export function MessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeBookingId = searchParams.get('booking') || '';
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');

  const { data: threads, isLoading } = useQuery({
    queryKey: ['message-threads'],
    queryFn: async () => {
      const res = await api.get<{ threads: Thread[] }>('/messages/threads');
      return res.data.threads;
    },
  });

  useEffect(() => {
    if (!activeBookingId && threads && threads.length > 0) {
      setSearchParams({ booking: threads[0].id });
    }
  }, [activeBookingId, threads, setSearchParams]);

  const { data: chatData } = useQuery({
    queryKey: ['booking-messages', activeBookingId],
    enabled: Boolean(activeBookingId),
    refetchInterval: 5000,
    queryFn: async () => {
      const res = await api.get<{ messages: MessageItem[] }>(
        `/messages/booking/${activeBookingId}`
      );
      return res.data;
    },
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeBookingId) return;
    try {
      await api.post(`/messages/booking/${activeBookingId}`, { content: text.trim() });
      setText('');
      queryClient.invalidateQueries({ queryKey: ['booking-messages', activeBookingId] });
      queryClient.invalidateQueries({ queryKey: ['message-threads'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-[#142B4A]">Messages</h1>
      <div className="kc-card grid md:grid-cols-12 min-h-[520px] overflow-hidden">
        {/* Threads */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 p-3 space-y-1.5 overflow-y-auto">
          {!threads?.length ? (
            <div className="p-6 text-center text-sm text-slate-500">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 text-slate-300" />
              Messaging unlocks once a booking is confirmed.
            </div>
          ) : (
            threads.map((t) => {
              const otherName =
                user?.role === 'CUSTOMER' ? t.worker.user.name : t.customer.user.name;
              const active = t.id === activeBookingId;
              return (
                <button
                  key={t.id}
                  onClick={() => setSearchParams({ booking: t.id })}
                  className={`w-full text-left rounded-xl p-3 transition ${
                    active ? 'bg-[#EBF3FE] border border-[#2878E5]/30' : 'hover:bg-slate-50'
                  }`}
                >
                  <p className="font-bold text-sm text-[#142B4A] truncate">{otherName}</p>
                  <p className="text-xs text-[#2878E5] truncate">{t.job.title}</p>
                  {t.messages[0] && (
                    <p className="text-xs text-slate-500 truncate mt-1">{t.messages[0].content}</p>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Chat window */}
        <div className="md:col-span-8 flex flex-col">
          {activeBookingId ? (
            <>
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[430px] bg-[#F7F9FC]">
                {(chatData?.messages ?? []).map((m) => {
                  const mine = m.senderId === user?.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                          mine
                            ? 'bg-[#142B4A] text-white'
                            : 'bg-white text-[#202B3C] border border-slate-200'
                        }`}
                      >
                        <p>{m.content}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            mine ? 'text-slate-300' : 'text-slate-400'
                          }`}
                        >
                          {formatDateTime(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {chatData?.messages.length === 0 && (
                  <p className="text-center text-sm text-slate-400 py-12">
                    Start the conversation! Coordinate arrival time and job details here.
                  </p>
                )}
              </div>

              <form onSubmit={handleSend} className="border-t border-slate-200 p-3 flex gap-2 bg-white">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type a message..."
                  className="kc-input"
                />
                <button type="submit" className="kc-btn-primary px-4">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              Select a confirmed booking to view messages.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
