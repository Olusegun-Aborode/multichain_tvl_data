'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard/overview', label: 'Overview' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div
      className="min-h-screen font-mono flex flex-col"
      style={{ background: 'var(--background)', color: 'var(--foreground)' }}
    >
      {/* Top Navigation Bar */}
      <nav style={{ borderBottom: '1px solid var(--border)', background: 'var(--panel-header)' }}>
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 flex items-center justify-between h-10">
          <div className="flex items-center gap-3">
            <img src="/branding/icon.png" alt="Datum Labs" width={22} height={22} className="rounded-sm" />
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>|</span>
            <span
              className="text-[10px] uppercase tracking-[0.15em]"
              style={{ color: 'var(--text-muted)' }}
            >
              DeFi TVL Dashboard
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] rounded transition-colors"
                    style={{
                      color: isActive ? 'var(--accent-orange)' : 'var(--text-muted)',
                      background: isActive ? 'rgba(255, 107, 53, 0.08)' : 'transparent',
                      borderBottom: isActive ? '1px solid var(--accent-orange)' : '1px solid transparent',
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <span
              className="inline-flex items-center gap-1.5 text-[10px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: 'var(--accent-green)' }}
              />
              LIVE
            </span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-5">{children}</div>
      </main>

      {/* Status Bar */}
      <div
        className="h-2"
        style={{
          borderTop: '1px solid var(--border)',
          background: 'var(--panel-header)',
        }}
      />
    </div>
  );
}
