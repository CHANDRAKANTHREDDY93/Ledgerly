export default function GateBadge({ status, reason }: { status?: string | null; reason?: string | null }) {

  if (!status)
    return
        (<span className="text-slate-400">—</span>);

  const cls = status === 'PASS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';

  return (
    <span title={reason ?? ''} className={`cursor-help rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
