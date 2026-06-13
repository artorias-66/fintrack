'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton, useUser } from '@clerk/nextjs';

const navItems = [
  { href: '/dashboard', icon: '⬡', label: 'Dashboard' },
  { href: '/transactions', icon: '↕', label: 'Transactions' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">💎</div>
        <div>
          <div className="sidebar-logo-text">FinTrack</div>
          <span className="sidebar-logo-sub">Finance Dashboard</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--outline)', padding: '0 16px', marginBottom: '8px' }}>
          Menu
        </p>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`sidebar-nav-item ${pathname === item.href || pathname.startsWith(item.href) ? 'active' : ''}`}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px' }}>
          <UserButton />
          <div>
            <div className="sidebar-user-name">{user?.firstName || 'Welcome'} {user?.lastName || ''}</div>
            <div className="sidebar-user-role" style={{ fontSize: '11px', color: 'var(--outline)' }}>
              {user?.primaryEmailAddress?.emailAddress || 'Personal Account'}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
