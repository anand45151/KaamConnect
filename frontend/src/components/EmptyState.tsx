import { Inbox } from 'lucide-react';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="kc-card flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="mb-4 rounded-2xl bg-[#EEF3F9] p-4 text-[#142B4A]">
        <Inbox className="h-8 w-8" />
      </div>
      <h3 className="text-base font-bold text-[#142B4A]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
