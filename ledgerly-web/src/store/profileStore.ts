import { create } from 'zustand';
import client from '../api/client';

export type TabKey = 'personal' | 'education' | 'experience' | 'skills';
export type ListKey = 'education' | 'experience' | 'skills';

export type PersonalKey =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'city'
  | 'state'
  | 'zip'
  | 'linkedinUrl'
  | 'usStatus';

export interface Profile {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  zip: string;
  linkedinUrl: string;
  usStatus: string;
  educationJson: string;
  experienceJson: string;
  skillsJson: string;
  profileConfirmed: boolean;
}

export const EMPTY: Profile = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  state: '',
  zip: '',
  linkedinUrl: '',
  usStatus: '',
  educationJson: '[]',
  experienceJson: '[]',
  skillsJson: '[]',
  profileConfirmed: false,
};

/* ---------- helpers ---------- */
export function parseJsonList(json?: string): unknown[] {
  try {
    const value = JSON.parse(json || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export const toLines = (items: unknown[]) => items.map((i) => JSON.stringify(i)).join('\n');

export function parseLines(text: string): { items: unknown[]; badLines: number[] } {
  const items: unknown[] = [];
  const badLines: number[] = [];
  text?.split('\n')?.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) return;
    try {
      items.push(JSON.parse(line));
    } catch {
      badLines.push(idx + 1);
    }
  });
  return { items, badLines };
}

const LIST_KEYS: ListKey[] = ['education', 'experience', 'skills'];

/* ---------- store ---------- */
interface ProfileState {
  form: Profile;
  lines: Record<ListKey, string>;
  tab: TabKey;
  loading: boolean;
  saving: boolean;
  error: string | null;
  notice: string | null;

  load: () => Promise<void>;
  setField: (key: PersonalKey, value: string) => void;
  setLines: (key: ListKey, text: string) => void;
  setTab: (tab: TabKey) => void;
  save: () => Promise<void>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  form: EMPTY,
  lines: { education: '', experience: '', skills: '' },
  tab: 'personal',
  loading: true,
  saving: false,
  error: null,
  notice: null,

  load: async () => {
    set({ loading: true, error: null, notice: null });
    try {
      const { data } = await client.get<Profile>('/api/jobs/profile');
      set({
        form: { ...EMPTY, ...data },
        lines: {
          education: toLines(parseJsonList(data.educationJson)),
          experience: toLines(parseJsonList(data.experienceJson)),
          skills: toLines(parseJsonList(data.skillsJson)),
        },
        loading: false,
      });
    } catch {
      set({
        loading: false,
        error: 'Could not load your profile. Refresh the page to try again.',
      });
    }
  },

  setField: (key, value) => set((s) => ({ form: { ...s.form, [key]: value }, notice: null })),

  setLines: (key, text) => set((s) => ({ lines: { ...s.lines, [key]: text }, notice: null })),

  setTab: (tab) => set({ tab }),

  save: async () => {
    const { form, lines } = get();
    set({ error: null, notice: null });

    const parsed = {
      education: parseLines(lines.education),
      experience: parseLines(lines.experience),
      skills: parseLines(lines.skills),
    };
    const invalid = LIST_KEYS.find((k) => parsed[k].badLines.length > 0);
    if (invalid) {
      set({
        tab: invalid,
        error: `Fix the invalid JSON on line ${parsed[invalid].badLines[0]} of ${invalid} before saving.`,
      });
      return;
    }

    const payload: Profile = {
      ...form,
      educationJson: JSON.stringify(parsed.education.items),
      experienceJson: JSON.stringify(parsed.experience.items),
      skillsJson: JSON.stringify(parsed.skills.items),
      profileConfirmed: true,
    };

    set({ saving: true });
    try {
      await client.put('/api/jobs/profile', payload);
      set({ form: payload, saving: false, notice: 'Profile saved.' });
    } catch {
      set({
        saving: false,
        error: 'Could not save your profile. Check your connection and try again.',
      });
    }
  },
}));