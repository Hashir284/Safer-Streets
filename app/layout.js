import { Manrope, Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui';
import { Preloader, PwaManager } from '@/components/chrome';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-space', display: 'swap' });

export const metadata = {
  title: {
    default: 'SafeRoute Karachi — Report. Respond. Protect.',
    template: '%s | SafeRoute Karachi',
  },
  description: 'Report road hazards, identify dangerous locations and help communities coordinate faster safety improvements across Karachi.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'SafeRoute Karachi' },
  openGraph: {
    title: 'SafeRoute Karachi — Safer Streets. Smarter Karachi.',
    description: 'Citizen hazard reporting, authority verification, field-team resolution and a live Karachi safety map.',
    type: 'website',
  },
};

export const viewport = {
  themeColor: '#111111',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} ${space.variable}`}>
      <body>
        <ToastProvider>
          <Preloader />
          {children}
          <PwaManager />
        </ToastProvider>
      </body>
    </html>
  );
}
