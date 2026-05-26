import React from 'react';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

export const metadata = {
  title: 'Aura Trend – AI Fashion Forecaster',
  description: 'AI-powered fashion trend forecasting for South Asian markets.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="aurora-bg" aria-hidden="true" />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
