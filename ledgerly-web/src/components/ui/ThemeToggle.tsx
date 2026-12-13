import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "../../store/themeStore";

export default function ThemeToggle() {
    const { theme, toggle } = useThemeStore();

    return (
        <button className="theme-toggle" onClick={toggle} aria-label="Toggle theme">
            { theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            { theme === 'light' ? 'Dark' : 'Light' }
        </button>
    );
}