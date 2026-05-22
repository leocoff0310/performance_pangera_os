"use client";
import Link from "next/link";
import { useState } from "react";

export function Shell({ children, activeRoute }: { children: React.ReactNode; activeRoute?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Dashboard", route: "dashboard" },
    { href: "/table", label: "Table", route: "table" },
    { href: "/milestones", label: "Milestones", route: "milestones" },
    { href: "/journal", label: "Journal", route: "journal" },
    { href: "/actuals", label: "Actuals", route: "actuals" },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 md:px-10 pt-6 md:pt-8 pb-10">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
            <div className="w-6 h-6 md:w-7 md:h-7 rounded-full flex-shrink-0"
              style={{ background: "radial-gradient(circle at 35% 35%, #D6DEC2, #A8B89C 70%, #7A8B6E)" }} />
            <div className="text-[19px] md:text-[22px] serif italic leading-none">
              Pangera
              <span className="hidden md:inline ml-2 text-[11px] font-sans not-italic text-muted tracking-wider uppercase align-middle">
                Performance OS
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <Link key={item.href} href={item.href}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  activeRoute === item.route ? "bg-ink text-white" : "text-ink-2 hover:bg-white/40"
                }`}>
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="md:hidden icon-btn"
            aria-label="Menu"
          >
            {menuOpen ? (
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path d="M1 1L14 14M14 1L1 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path d="M1 3.5H14M1 7.5H14M1 11.5H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            )}
          </button>
        </div>

        {/* Mobile dropdown menu */}
        {menuOpen && (
          <div className="md:hidden bg-white/80 backdrop-blur-md rounded-2xl border border-black/5 p-2 mb-5 shadow-sm">
            {navItems.map(item => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}
                className={`flex items-center px-4 py-3 rounded-xl text-[15px] transition-colors ${
                  activeRoute === item.route
                    ? "bg-ink text-white"
                    : "text-ink-2 active:bg-black/5"
                }`}>
                {item.label}
              </Link>
            ))}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
