import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import client from '../../api/client';
import { useThemeStore } from '../../store/themeStore';

export interface WorkAuthOption {
  value: string;
  label: string;
  needsSponsorship: boolean;
}

interface WorkAuthResponse {
  country: string;
  source: 'STATIC' | 'LLM' | 'FALLBACK';
  options: WorkAuthOption[];
}

const COUNTRIES: Array<[string, string]> = [
  ['US', 'United States'],
  ['GB', 'United Kingdom'],
  ['IN', 'India'],
  ['CA', 'Canada'],
];

// Same lists as the backend static map. API-down fallback only.
const FALLBACK: Record<string, WorkAuthOption[]> = {
  US: [
    { value: 'CITIZEN', label: 'US Citizen', needsSponsorship: false },
    { value: 'GREEN_CARD', label: 'Green Card', needsSponsorship: false },
    { value: 'H1B', label: 'H-1B (needs sponsorship)', needsSponsorship: true },
    { value: 'H4_EAD', label: 'H-4 EAD', needsSponsorship: false },
    { value: 'F1_OPT', label: 'F-1 OPT', needsSponsorship: true },
    { value: 'STEM_OPT', label: 'STEM OPT', needsSponsorship: true },
    { value: 'DAY1_CPT', label: 'Day 1 CPT', needsSponsorship: true },
    { value: 'TN', label: 'TN', needsSponsorship: true },
    { value: 'OTHER', label: 'Other', needsSponsorship: false },
  ],
  GB: [
    { value: 'BRITISH_CITIZEN', label: 'British Citizen', needsSponsorship: false },
    { value: 'SETTLED_STATUS_ILR', label: 'Settled Status / ILR', needsSponsorship: false },
    { value: 'SKILLED_WORKER_SPONSOR', label: 'Skilled Worker (needs sponsorship)', needsSponsorship: true },
    { value: 'GRADUATE_VISA', label: 'Graduate Visa', needsSponsorship: false },
    { value: 'DEPENDANT', label: 'Dependant', needsSponsorship: false },
    { value: 'STUDENT', label: 'Student', needsSponsorship: false },
    { value: 'OTHER', label: 'Other', needsSponsorship: false },
  ],
  IN: [
    { value: 'INDIAN_CITIZEN', label: 'Indian Citizen', needsSponsorship: false },
    { value: 'OCI', label: 'OCI', needsSponsorship: false },
    { value: 'NRI', label: 'NRI', needsSponsorship: false },
    { value: 'OTHER', label: 'Other', needsSponsorship: false },
  ],
  CA: [
    { value: 'CANADIAN_CITIZEN', label: 'Canadian Citizen', needsSponsorship: false },
    { value: 'PERMANENT_RESIDENT', label: 'Permanent Resident', needsSponsorship: false },
    { value: 'WORK_PERMIT_SPONSOR', label: 'Work Permit (needs sponsorship)', needsSponsorship: true },
    { value: 'PGWP', label: 'PGWP', needsSponsorship: false },
    { value: 'SPOUSAL_OPEN_WORK_PERMIT', label: 'Spousal Open Work Permit', needsSponsorship: false },
    { value: 'STUDENT', label: 'Student', needsSponsorship: false },
    { value: 'OTHER', label: 'Other', needsSponsorship: false },
  ],
};

const GENERIC: WorkAuthOption[] = [
  { value: 'CITIZEN', label: 'Citizen', needsSponsorship: false },
  { value: 'PERMANENT_RESIDENT', label: 'Permanent Resident', needsSponsorship: false },
  { value: 'WORK_PERMIT_SPONSOR', label: 'Work Permit (needs sponsorship)', needsSponsorship: true },
  { value: 'STUDENT_POST_STUDY', label: 'Student / Post-study', needsSponsorship: false },
  { value: 'OTHER', label: 'Other', needsSponsorship: false },
];

function detectCountry(): string {
  const saved = localStorage.getItem('ledgerly-country');
  if (saved && /^[A-Z]{2}$/.test(saved)) return saved;
  try {
    const region = new Intl.Locale(navigator.language).region;
    if (region === 'UK') return 'GB';
    if (region && /^[A-Z]{2}$/.test(region)) return region;
  } catch {
    // fall through to US
  }
  return 'US';
}

interface Props {
  value: string;
  onChange: (value: string, option: WorkAuthOption | undefined, country: string) => void;
  /** Controlled country (profile card). Omit for uncontrolled/detected mode. */
  country?: string;
  onCountryChange?: (country: string) => void;
}

export default function WorkAuthorizationSelect({
  value,
  onChange,
  country: controlledCountry,
  onCountryChange,
}: Props) {
  const [detectedCountry, setDetectedCountry] = useState<string>(detectCountry);
  const country = controlledCountry ?? detectedCountry;
  const isDark = useThemeStore((s) => s.theme === 'dark');
  const { data, isError, isLoading } = useQuery<WorkAuthResponse>({
    queryKey: ['work-auth', country],
    queryFn: async () =>
      (await client.get<WorkAuthResponse>('/api/jobs/work-authorization', {
        params: { country },
      })).data,
    staleTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });

  const apiOptions = data?.options && data.options.length > 0 ? data.options : null;
  // Fallback only when the API is down/empty — while loading, show a
  // disabled "Loading…" select instead of silently using static options.
  const options = apiOptions ?? (isLoading ? [] : (FALLBACK[country] ?? GENERIC));
  const usingFallback = !apiOptions && !isLoading;

  const countryOptions = COUNTRIES.some(([code]) => code === country)
    ? COUNTRIES
    : [...COUNTRIES, [country, country] as [string, string]];

  const selectClass =
  'h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none [color-scheme:light] focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/30 disabled:cursor-wait disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:[color-scheme:dark]';

  return (
      <div className={isDark ? 'dark' : ''}>
        <div className="grid gap-3 sm:grid-cols-2">
        <select
          aria-label="Country"
          value={country}
          onChange={(e) => {
            const next = e.target.value;
            if (controlledCountry === undefined) setDetectedCountry(next);
            localStorage.setItem('ledgerly-country', next);
            onCountryChange?.(next);
            onChange('', undefined, next);
          }}
          className={selectClass}
        >
          {countryOptions.map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>

        <select
          aria-label="Work authorization status"
          value={value}
          disabled={isLoading}
          onChange={(e) =>
            onChange(
              e.target.value,
              options.find((o) => o.value === e.target.value),
              country,
            )
          }
          className={selectClass}
        >
          <option value="">{isLoading ? 'Loading…' : 'Select your status'}</option>
          {value && !options.some((o) => o.value === value) && (
            <option value={value}>{value}</option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

      {usingFallback && (
        <span role="status" className="text-xs text-slate-500 sm:col-span-2 dark:text-slate-400">
          Showing standard options{isError ? ' (could not reach server)' : ''}
        </span>
      )}
        </div>
      </div>
  );
}
