import { create } from 'zustand';
import client from '../api/client';

export interface MatchResult {
  score: number; // 0-100
  matchedSkills: string[];
  missingSkills: string[];
  tailoredBullets: string[];
  mode: string; // "llm" | "deterministic"
}

interface MatchState {
  jd: string;
  result: MatchResult | null;
  loading: boolean;
  error: string | null;
  copied: boolean;

  setJd: (jd: string) => void;
  analyze: () => Promise<void>;
  copyBullets: () => Promise<void>;
}

let copiedTimer: ReturnType<typeof setTimeout> | undefined;

export const useMatchStore = create<MatchState>((set, get) => ({
  jd: '',
  result: null,
  loading: false,
  error: null,
  copied: false,

  setJd: (jd) => set({ jd }),

  analyze: async () => {
    const jd = get().jd.trim();
    if (!jd) {
      set({ error: 'Paste a job description first.' });
      return;
    }
    set({ loading: true, error: null, copied: false });
    try {
      const { data } = await client.post<MatchResult>('/api/jobs/match', { jdText: jd });
      set({
        result: {
          score: Math.max(0, Math.min(100, Math.round(data.score ?? 0))),
          matchedSkills: data.matchedSkills ?? [],
          missingSkills: data.missingSkills ?? [],
          tailoredBullets: data.tailoredBullets ?? [],
          mode: data.mode ?? 'deterministic',
        },
        loading: false,
      });
    } catch (e: any) {
      const status = e?.response?.status;
      set({
        loading: false,
        error:
          status === 404
            ? 'Upload your resume first, then analyze.'
            : 'Could not analyze this job description. Please try again.',
      });
    }
  },

  copyBullets: async () => {
    const bullets = get().result?.tailoredBullets ?? [];
    if (bullets.length === 0) return;
    try {
      await navigator.clipboard.writeText(bullets.map((b) => `• ${b}`).join('\n'));
      set({ copied: true, error: null });
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => set({ copied: false }), 2000);
    } catch {
      set({ error: 'Could not copy to the clipboard.' });
    }
  },
}));