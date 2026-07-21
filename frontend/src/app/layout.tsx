import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { ToastProvider } from '@/components/providers/toast-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LayoutShell } from '@/components/layout/layout-shell';
import '../styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Complejo Alpha - Plataforma Corporativa de Servicios Digitales',
  description: 'Plataforma integral de servicios digitales: Streaming, Hosting, Academia, Pronósticos y más.',
  keywords: ['streaming', 'hosting', 'academia', 'pronósticos', 'servicios digitales'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <TooltipProvider delayDuration={200}>
              <ToastProvider>
                <LayoutShell>{children}</LayoutShell>
              </ToastProvider>
            </TooltipProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
