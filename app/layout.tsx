import type { Metadata } from 'next';
import {
  Cinzel,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Syne,
} from 'next/font/google';
import './globals.css';
import { MotionProvider } from '@/components/MotionProvider';
import { ScrollProgress } from '@/components/ScrollProgress';
import { InteractiveField } from '@/components/InteractiveField';
import { CustomCursor } from '@/components/CustomCursor';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-cinzel',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Prakasa Mitran U — Portfolio',
  description:
    'B.E. Computer Science & Engineering — Portfolio of Prakasa Mitran U.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${syne.variable} ${jetbrainsMono.variable} ${cinzel.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg)] text-[var(--fg)] font-sans antialiased dot-grid">
        <MotionProvider>
          <ScrollProgress />
          <InteractiveField />
          <CustomCursor />
          <div className="relative z-10">{children}</div>
        </MotionProvider>
      </body>
    </html>
  );
}
