'use client';
import { useTheme } from '@/lib/ThemeContext';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  showLabel?: boolean;
}

export function ThemeToggle({ showLabel }: ThemeToggleProps) {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'var(--text-secondary)', padding: '0.375rem 0.5rem',
        borderRadius: '0.5rem', transition: 'background 0.15s',
        fontFamily: 'inherit', fontSize: '0.8125rem', fontWeight: 600,
      }}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'none')}
    >
      <div
        className="theme-toggle"
        data-dark={String(isDark)}
        style={{ pointerEvents: 'none' }}
      />
      {showLabel && (
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {isDark ? <Moon size={14} /> : <Sun size={14} />}
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
}
