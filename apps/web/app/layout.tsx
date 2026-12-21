import type { Metadata, Viewport } from 'next';
import { Cinzel, Mulish, Alegreya_Sans, Open_Sans } from 'next/font/google';
import '../styles/globals.css';
import { GlobalNavbar } from '../components/GlobalNavbar';
import { GlobalFooter } from '../components/GlobalFooter';
import { AppTelemetryAndFeedback } from '../components/AppTelemetryAndFeedback';
import { AuthGate } from '../components/AuthGate';
import { SunlitBackground } from '../components/SunlitBackground';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-cinzel',
});

const mulish = Mulish({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mulish',
});

const alegreyaSans = Alegreya_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-alegreya-sans',
});

const openSans = Open_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-open-sans',
});

export const metadata: Metadata = {
  title: 'AI Gurukul 2.0 – Ancient Wisdom for Modern Life',
  description:
    'Production-grade Vedic intelligence platform: AI Guidance, Ayurveda Diagnostics, Vedic Knowledge Graph, Sacred RAG, and Interactive Quizzes.',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FAF6EC',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${mulish.variable} ${alegreyaSans.variable} ${openSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('aigurukul_theme_v1')==='dark'){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}`,
          }}
        />
      </head>
      <body style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', maxWidth: '100vw', overflowX: 'hidden', position: 'relative' }} suppressHydrationWarning>
        <SunlitBackground />
        <GlobalNavbar />
        <main style={{ flex: 1, width: '100%', overflowX: 'hidden' }}>
          <AuthGate>{children}</AuthGate>
        </main>
        <AppTelemetryAndFeedback />
        <GlobalFooter />
      </body>
    </html>
  );
}
