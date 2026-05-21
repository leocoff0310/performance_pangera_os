import Link from "next/link";

export function Shell({ children, activeRoute }: { children: React.ReactNode; activeRoute?: string }) {
  const navItems = [
    { href: "/", label: "Dashboard", route: "dashboard" },
    { href: "/table", label: "Table", route: "table" },
    { href: "/milestones", label: "Milestones", route: "milestones" },
    { href: "/journal", label: "Journal", route: "journal" },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-[1440px] mx-auto px-10 pt-8 pb-10">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full"
              style={{ background: "radial-gradient(circle at 35% 35%, #D6DEC2, #A8B89C 70%, #7A8B6E)" }} />
            <div className="text-[22px] serif italic">
              Pangera<span className="ml-2 text-[11px] font-sans not-italic text-muted tracking-wider uppercase align-middle">Performance OS</span>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map(item => (
              <Link key={item.href} href={item.href}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  activeRoute === item.route
                    ? "bg-ink text-white"
                    : "text-ink-2 hover:bg-white/40"
                }`}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        {children}
      </div>
    </div>
  );
}
