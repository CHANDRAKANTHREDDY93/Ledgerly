import { create } from 'zustand';

type Theme = 'light' | 'dark';

const initial = (localStorage.getItem('theme') as Theme) ?? 
                (matchMedia('(prefer-color-scheme: dark)').matches ? 'dark' : 'light');

document.documentElement.dataset.theme = initial;

interface ThemeState {
    theme: Theme;
    toggle: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
    theme: initial,
    toggle: () => {
        const next = get().theme === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        localStorage.setItem('theme', next);
        set({ theme: next })
    }
}));