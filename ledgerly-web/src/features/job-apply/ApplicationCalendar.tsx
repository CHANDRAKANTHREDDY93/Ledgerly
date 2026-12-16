import { useEffect, useMemo, useState } from 'react';
import client from '../../api/client';
import { useThemeStore } from '../../store/themeStore';

type CalendarDay = { date: string; count: number };
type CalendarResponse = { monthCount: number; days: CalendarDay[] };

const CARD = 'rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900';

const NAV_BTN =
  'h-11 min-w-11 cursor-pointer rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800';

// Busier days get a stronger blue.
function shade(count: number) {
  if (count >= 5) return 'bg-blue-600 text-white dark:bg-blue-700';
  if (count >= 3) return 'bg-blue-200 text-blue-950 dark:bg-blue-900 dark:text-white';
  if (count >= 1) return 'bg-blue-50 text-blue-950 dark:bg-blue-950 dark:text-white';
  return 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100';
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function ApplicationCalendar({
  onSelectDay,
}: {
  onSelectDay?: (date: string) => void;
}) {
  const isDark = useThemeStore((s) => s.theme === 'dark');
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [data, setData] = useState<CalendarResponse>({ monthCount: 0, days: [] });
  const [selected, setSelected] = useState<string | null>(() =>
    new Date().toLocaleDateString('en-CA'),
  );
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setError('');
    setData({ monthCount: 0, days: [] }); // don't show the previous month's numbers
    client
      .get<CalendarResponse>('/api/jobs/calendar', {
        params: { month: monthKey(cursor) },
      })
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load calendar');
      });
    return () => {
      cancelled = true;
    };
  }, [cursor]);

  const days = (data?.days ?? []).map((d: any) => ({
    date: d.date ?? d.day,
    count: d.count ?? 0,
  })).filter((d: any) => d.date);

  const counts = useMemo(() => new Map((days??[])?.map((d) => [d.date, d.count])), [days]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
    ),
  ];

  const activeDays = (days ?? []).filter(d => d.count > 0);
  const toDate = (iso?: string) => {
        const [y = 0, m = 1, d = 1] = iso?.split('-')?.map(Number) ?? [];
        return new Date(y, m - 1, d);
  };

  const best = activeDays.reduce<CalendarDay | null>(
    (top, d) => (!top || d.count > top.count ? d : top),
    null,
  );
  // Parsed by hand: new Date('2026-12-15') is UTC and can show the day before.
  const stats = [
    { label: 'This month', value: data.monthCount },
    { label: 'Active days', value: activeDays.length },
    {
      label: 'Best day',
      value: best
        ? toDate(best.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : '—',
    },
  ];
  // Only show the panel for a day in the month on screen.
  const shown = selected?.startsWith(monthKey(cursor)) ? selected : null;

  const move = (delta: number) => {
    setSelected(null);
    setCursor(new Date(year, month + delta, 1));
  };

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="flex flex-col gap-4 text-slate-900 dark:text-slate-100">
        <dl className="grid grid-cols-3 gap-2 sm:gap-4">
          {stats.map((x) => (
            <div key={x.label} className={`${CARD} p-3 sm:px-5 sm:py-4`}>
              <dt className="text-xs text-slate-500 dark:text-slate-400">{x.label}</dt>
              <dd className="mt-1 text-xl font-bold sm:text-2xl">{x.value}</dd>
            </div>
          ))}
        </dl>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
          <section className={`${CARD} p-3 sm:p-5`}>
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => move(-1)}
                className={NAV_BTN}
              >
                ←
              </button>
              <h2 className="text-lg font-semibold">
                {cursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })}
              </h2>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => move(1)}
                className={NAV_BTN}
              >
                →
              </button>
            </div>

            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500 sm:gap-2 dark:text-slate-400">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {cells.map((date, i) => {
                if (date === null) return <div key={`blank-${i}`} />;
                const count = counts.get(date) ?? 0;
                return (
                  <button
                    key={date}
                    type="button"
                    aria-label={`${date}: ${count} applications`}
                    aria-pressed={selected === date}
                    onClick={() => {
                      setSelected(date);
                      onSelectDay?.(date);
                    }}
                    className={`flex h-12 cursor-pointer flex-col items-start justify-between rounded-lg border px-1.5 py-1 hover:border-blue-400 sm:h-[68px] sm:px-2.5 sm:py-2 ${shade(count)} ${
                      selected === date
                        ? 'border-blue-600 ring-2 ring-blue-400'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className="text-xs">{Number(date.slice(8))}</span>
                    {count > 0 && <span className="text-sm font-bold sm:text-xl">{count}</span>}
                  </button>
                );
              })}
            </div>
          </section>

          <aside className={`${CARD} p-5`}>
            {shown ? (
              <>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {toDate(shown).toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
                <p className="mt-2 text-4xl font-bold">{counts.get(shown) ?? 0}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">applications sent</p>
              </>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Select a day to see its applications.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
