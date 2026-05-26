import React from 'react';
import './globals.css';
import { ThemeProvider } from '@/lib/ThemeContext';

export const metadata = {
  title: 'Aura Trend – AI Fashion Forecaster',
  description: 'AI-powered fashion trend forecasting for South Asian markets. Know what will sell before you produce.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" />
        {/* Prevent flash of wrong theme */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            var t=localStorage.getItem('at-theme')||
              (window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
            document.documentElement.setAttribute('data-theme',t);
          })();
        ` }} />
      </head>
      <body suppressHydrationWarning>
        {/* Aurora animated background — always present */}
        <div className="aurora-bg" aria-hidden="true" />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
