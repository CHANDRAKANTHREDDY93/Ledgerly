import { AlertTriangle, Check, CheckCircle2, Copy, Loader2, Sparkles, XCircle } from 'lucide-react';
import { useMatchStore } from '../../store/useMatchStore';

const card =
  'rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900';
const input =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 ' +
  'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 ' +
  'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500';
const primaryBtn =
  'inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors ' +
  'hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ' +
  'disabled:cursor-not-allowed disabled:opacity-60';
const secondaryBtn =
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 ' +
  'transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ' +
  'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700';

function scoreLabel(score: number) {
  if (score >= 75) return { text: 'Strong match', cls: 'text-emerald-700 dark:text-emerald-400' };
  if (score >= 50) return { text: 'Fair match', cls: 'text-amber-700 dark:text-amber-400' };
  return { text: 'Weak match', cls: 'text-red-700 dark:text-red-400' };
}

export default function MatchCard() {
  const jd = useMatchStore((s) => s.jd);
  const result = useMatchStore((s) => s.result);
  const loading = useMatchStore((s) => s.loading);
  const error = useMatchStore((s) => s.error);
  const copied = useMatchStore((s) => s.copied);
  const setJd = useMatchStore((s) => s.setJd);
  const analyze = useMatchStore((s) => s.analyze);
  const copyBullets = useMatchStore((s) => s.copyBullets);

  const label = result ? scoreLabel(result.score) : null;

  return (
    <div className={`${card} mx-auto mb-4 flex max-w-3xl flex-col gap-4`}>
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Job match</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Paste a job description to see how your profile matches.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="jd" className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Job description
        </label>
        <textarea
          id="jd"
          rows={8}
          className={`${input} resize-y leading-relaxed`}
          placeholder="Paste the full job description here"
          value={jd}
          onChange={(e) => setJd(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void analyze()} disabled={loading || !jd.trim()} className={primaryBtn}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          {loading ? 'Analyzing…' : 'Analyze'}
        </button>
        {error && (
          <span role="alert" className="inline-flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            {error}
          </span>
        )}
      </div>

      {result && label && (
        <>
          <hr className="border-slate-200 dark:border-slate-700" />

          <section aria-label="Match score" className="flex flex-col gap-2">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold leading-none text-slate-900 dark:text-slate-100">
                {result.score}%
              </span>
              <span className={`text-sm font-semibold ${label.cls}`}>{label.text}</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={result.score}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
            >
              <div className="h-full rounded-full bg-blue-600" style={{ width: `${result.score}%` }} />
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Matched skills <span className="font-normal text-slate-600 dark:text-slate-400">({result.matchedSkills.length})</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {result.matchedSkills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {s}
                </span>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Missing skills <span className="font-normal text-slate-600 dark:text-slate-400">({result.missingSkills.length})</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {result.missingSkills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {s}
                </span>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Tailored resume bullets</h3>
              {result.tailoredBullets.length > 0 && (
                <button type="button" onClick={() => void copyBullets()} className={secondaryBtn} aria-label="Copy all bullets">
                  {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            {result.tailoredBullets.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {result.tailoredBullets.map((b, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm leading-relaxed text-slate-900 dark:border-slate-700 dark:text-slate-100"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Score only for now — tailored bullets switch on once the LLM key is added.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}