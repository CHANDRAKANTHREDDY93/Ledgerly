import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/client';

// Place this file beside FetchJobsCard.tsx so '../../api/client' resolves
// the same way it does there.
//
// Country order: what the user picked last (localStorage) -> browser
// locale region (en-GB -> GB) -> US. There is no IP detection, so a UK
// user on an en-US browser picks United Kingdom once and it sticks.
// Changing country clears the status, so a US H1B value can never be
// saved against the UK list.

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

// Same lists as the backend static map. Used only if the API call fails,
// so the dropdown is never empty.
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
}

export default function WorkAuthorizationSelect({ value, onChange }: Props) {
  const [country, setCountry] = useState<string>(detectCountry);

  const { data, isError } = useQuery<WorkAuthResponse>({
    queryKey: ['work-auth', country],
    queryFn: async () =>
      (await api.get<WorkAuthResponse>('/api/jobs/work-authorization', {
        params: { country },
      })).data,
    staleTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });

  const options =
    data?.options && data.options.length > 0
      ? data.options
      : (FALLBACK[country] ?? GENERIC);

  const countryOptions = COUNTRIES.some(([code]) => code === country)
    ? COUNTRIES
    : [...COUNTRIES, [country, country] as [string, string]];

  const selectClass =
    'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

  return (
    <div className="flex flex-wrap gap-2">
      <select
        aria-label="Country"
        value={country}
        onChange={(e) => {
          const next = e.target.value;
          setCountry(next);
          localStorage.setItem('ledgerly-country', next);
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
        onChange={(e) =>
          onChange(
            e.target.value,
            options.find((o) => o.value === e.target.value),
            country,
          )
        }
        className={selectClass}
      >
        <option value="">Select your status</option>
        {value && !options.some((o) => o.value === value) && (
          <option value={value}>{value}</option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      {isError && (
        <span className="self-center text-xs text-slate-500 dark:text-slate-400">
          Showing standard options
        </span>
      )}
    </div>
  );
}
