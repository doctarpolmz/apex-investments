import { AppLayout } from '@/components/layout/AppLayout';

// Shared layout for all modules that share the sidebar
export default function ModuleLayout({ children }: { children: React.ReactNode }) {
  return <AppLayout>{children}</AppLayout>;
}
