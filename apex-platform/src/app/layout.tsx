import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { QueryProvider } from '@/components/layout/QueryProvider';
import { Toaster } from 'sonner';
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: 'Apex Investment Syndicate Platform',
  description: 'Institutional-grade investment syndicate management — governance, finance, elections, and compliance.',
  keywords: ['investment', 'syndicate', 'governance', 'finance', 'Uganda'],
  icons: { icon: '/icons/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("font-sans antialiased")}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <QueryProvider>
            {children}
            <Toaster richColors position="top-right" />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
