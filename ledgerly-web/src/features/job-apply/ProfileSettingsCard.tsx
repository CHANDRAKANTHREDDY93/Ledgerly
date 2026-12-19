import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import client from '../../api/client';
import { useThemeStore } from '../../store/themeStore';
import WorkAuthorizationSelect from './WorkAuthorizationSelect';

interface CandidateProfile {
  minSalary?: number | null;
  blockedCompanies?: string | null;
  matchThreshold?: number | null;
  autoApply?: boolean;
  usStatus?: string | null;
  country?: string | null;
  noticePeriod?: string | null;
  acceptedLocations?: string | null;
  eeoGender?: string | null;
  eeoRace?: string | null;
  eeoVeteran?: string | null;
  eeoDisability?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  [key: string]: unknown;
}

type Opt = [value: string, label: string];

type TextField = {
  key: string; label: string; value: string; set: (v: string) => void;
  group: 'top' | 'bottom';
  type?: 'text' | 'number'; min?: number; max?: number;
  placeholder?: string; wide?: boolean;
  autoComplete?: string; inputMode?: 'numeric' | 'text';
};

export default function ProfileSettingsCard() {
  const queryClient = useQueryClient();
  const isDark = useThemeStore((s) => s.theme === 'dark');
  const dirty = useRef(false);
  const { data } = useQuery({
    queryKey: ['candidate-profile'],
    queryFn: async () => (await client.get<CandidateProfile>('/api/jobs/profile')).data,
    staleTime: 5 * 60 * 1000,
  });
  const [minSalary, setMinSalary] = useState('');
  const [blocked, setBlocked] = useState('');
  const [threshold, setThreshold] = useState('60');
  const [autoApply, setAutoApply] = useState(false);
  const [usStatus, setUsStatus] = useState('');
  const [country, setCountry] = useState('US');
  const [noticePeriod, setNoticePeriod] = useState('');
  const [acceptedLocations, setAcceptedLocations] = useState('');
  const [eeoGender, setEeoGender] = useState('');
  const [eeoRace, setEeoRace] = useState('');
  const [eeoDisability, setEeoDisability] = useState('');
  const [eeoVeteran, setEeoVeteran] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [zip, setZip] = useState('');

  const FIELDS: TextField[] = [
  { key: 'minSalary', group: 'top', label: 'Minimum salary', value: minSalary, set: setMinSalary, type: 'number', min: 0, placeholder: '150000' },
  { key: 'threshold', group: 'top', label: 'Match threshold %', value: threshold, set: setThreshold, type: 'number', min: 0, max: 100 },
  { key: 'blocked', group: 'top', label: 'Blocked companies (comma separated)', value: blocked, set: setBlocked, placeholder: 'Company A, Company B', wide: true },

  { key: 'city', group: 'bottom', label: 'Current location (city)', value: city, set: setCity, placeholder: 'Dallas', autoComplete: 'address-level2' },
  { key: 'state', group: 'bottom', label: 'State / region', value: stateCode, set: setStateCode, placeholder: 'TX', autoComplete: 'address-level1' },
  { key: 'zip', group: 'bottom', label: 'ZIP / postal code', value: zip, set: setZip, placeholder: '75201', autoComplete: 'postal-code' },
  { key: 'notice', group: 'bottom', label: 'Notice period', value: noticePeriod, set: setNoticePeriod, placeholder: '2 weeks' },
  { key: 'locations', group: 'bottom', label: 'Accepted locations (comma separated, blank = none confirmed)', value: acceptedLocations, set: setAcceptedLocations, placeholder: 'Hyderabad, Bengaluru', wide: true },
];

const PNS: Opt = ['PREFER_NOT_TO_SAY', 'Prefer not to say'];

const EEO: { key: string; label: string; value: string; set: (v: string) => void; options: Opt[] }[] = [
  { key: 'gender', label: 'Gender', value: eeoGender, set: setEeoGender,
    options: [['MALE', 'Male'], ['FEMALE', 'Female'], PNS] },
  { key: 'race', label: 'Race / ethnicity', value: eeoRace, set: setEeoRace,
    options: [
      ['ASIAN', 'Asian'],
      ['BLACK_OR_AFRICAN_AMERICAN', 'Black or African American'],
      ['HISPANIC_OR_LATINO', 'Hispanic or Latino'],
      ['WHITE', 'White'],
      ['NATIVE_HAWAIIAN_OR_PACIFIC_ISLANDER', 'Native Hawaiian or Pacific Islander'],
      ['AMERICAN_INDIAN_OR_ALASKA_NATIVE', 'American Indian or Alaska Native'],
      ['TWO_OR_MORE_RACES', 'Two or more races'],
      PNS,
    ] },
  { key: 'veteran', label: 'Veteran status', value: eeoVeteran, set: setEeoVeteran,
    options: [['NOT_PROTECTED_VETERAN', 'Not a protected veteran'], ['PROTECTED_VETERAN', 'Protected veteran'], PNS] },
  { key: 'disability', label: 'Disability status', value: eeoDisability, set: setEeoDisability,
    options: [['NO_DISABILITY', 'No disability'], ['HAS_DISABILITY', 'Has a disability'], PNS] },
];

  // Fill from server, but never wipe edits in progress if a refetch lands mid-typing.
  useEffect(() => {
    if (!data || dirty.current) return;
    setMinSalary(data.minSalary != null ? String(data.minSalary) : '');
    setBlocked(data.blockedCompanies ?? '');
    setThreshold(data.matchThreshold != null ? String(data.matchThreshold) : '60');
    setAutoApply(!!data.autoApply);
    setUsStatus(data.usStatus ?? '');
    setCountry(data.country ?? 'US');
    setNoticePeriod(data.noticePeriod ?? '');
    setAcceptedLocations(data.acceptedLocations ?? '');
	setStateCode(data?.state || '');
	setCity(data.city || '');
	setZip(data.zip || '');
  }, [data]);

  const edit = <T,>(setter: (v: T) => void) => (v: T) => {
    dirty.current = true;
    setter(v);
  };

  const save = useMutation({
    mutationFn: async () => {
      const t = threshold.trim() === '' ? 60 : Math.min(100, Math.max(0, Number(threshold)));
      const salary = minSalary.trim() === '' ? null : Math.max(0, Number(minSalary));
      return (await client.put('/api/jobs/profile', {
        ...data,
        minSalary: salary,
        blockedCompanies: blocked.trim(),
		state: stateCode || data?.state,
		city: city || data?.city,
		zip: zip || data?.zip,
        matchThreshold: t,
        autoApply,
        usStatus: usStatus || null,
        country: country || null,
        // Blank = clear. Backend stores null for blank (see pack §2),
        // so the form agent answers NEEDS_USER instead of using "".
        noticePeriod: noticePeriod.trim(),
        acceptedLocations: acceptedLocations.trim(),
        eeoGender,
        eeoRace,
        eeoVeteran,
        eeoDisability
      })).data;
    },
    onSuccess: () => {
      dirty.current = false;
      queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
    },
  });

  const renderField = (f: TextField) => (
	<label key={f.key} className={`${label} ${f.wide ? 'sm:col-span-2' : ''}`}>
		{f.label}
		<input
		type={f.type ?? 'text'}
		inputMode={f.type === 'number' ? 'numeric' : undefined}
		min={f.min}
		max={f.max}
		value={f.value}
		placeholder={f.placeholder}
		autoComplete={f.autoComplete}
		onChange={(e) => edit(f.set)(e.target.value)}
		className={input}
		/>
	</label>
	);

  const input =
  'mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:[color-scheme:dark]';

  const label = 'block text-xs font-medium text-slate-600 dark:text-slate-400';

	return (
		<div className={isDark ? 'dark' : ''}>
			<div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-700 dark:bg-slate-900">
			<h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Job preferences</h3>
			<p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
				Entered once, used for every application. Gates use these on every fetched job.
				Auto-approve only skips the approval click — gates still run.
			</p>

			<div className="mt-4 grid gap-4 sm:grid-cols-2">
				{FIELDS.filter((f) => f.group === 'top').map(renderField)}

				<div className={`${label} sm:col-span-2`}>
				Country (jobs must match) + work authorization
				<div className="mt-1">
					<WorkAuthorizationSelect
					value={usStatus}
					country={country}
					onCountryChange={(next) => edit(setCountry)(next)}
					onChange={(value) => edit(setUsStatus)(value)}
					/>
				</div>
				</div>
				{FIELDS.filter((f) => f.group === 'bottom').map(renderField)}

				<fieldset className="rounded-lg border border-slate-200 p-4 sm:col-span-2 dark:border-slate-700">
				<legend className="px-2 text-xs font-medium text-slate-600 dark:text-slate-400">
					Voluntary self-identification (EEO)
				</legend>
				<div className="grid gap-4 sm:grid-cols-2">
					{EEO.map((f) => (
					<label key={f.key} className={label}>
						{f.label}
						<select value={f.value} onChange={(e) => edit(f.set)(e.target.value)} className={input}>
						<option value="">Select</option>
						{f.options.map(([v, text]) => (
							<option key={v} value={v}>{text}</option>
						))}
						</select>
					</label>
					))}
				</div>
				</fieldset>

				<label className="flex min-h-11 items-center gap-2 text-sm text-slate-700 sm:col-span-2 dark:text-slate-200">
				<input
					type="checkbox"
					checked={autoApply}
					onChange={(e) => edit(setAutoApply)(e.target.checked)}
					className="h-4 w-4 accent-emerald-600"
				/>
				Auto-approve passing jobs
				</label>
			</div>

			<button
				type="button"
				onClick={() => save.mutate()}
				disabled={save.isPending}
				className="mt-4 h-11 w-full rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
			>
				{save.isPending ? 'Saving…' : 'Save preferences'}
			</button>

			{save.isSuccess && !dirty.current && (
				<p role="status" className="mt-2 text-sm text-emerald-600 dark:text-emerald-400">Saved.</p>
			)}
			{save.isError && (
				<p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
				Save failed. Check profile endpoint/DTO fields.
				</p>
			)}
			</div>
		</div>
	);
}
