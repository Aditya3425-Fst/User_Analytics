import Link from "next/link";
import { useRouter } from "next/router";

export default function Layout({ children }) {
  const router = useRouter();

  const navItems = [
    { href: "/", label: "Sessions", icon: "👥" },
    { href: "/heatmap", label: "Heatmap", icon: "🔥" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="bg-brand-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📊</span>
            <div>
              <h1 className="text-lg font-bold leading-tight">CausalFunnel Analytics</h1>
              <p className="text-brand-100 text-xs">User Behavior Dashboard</p>
            </div>
          </div>

          <nav className="flex gap-1">
            {navItems.map((item) => {
              const active = router.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-white text-brand-800"
                      : "text-brand-100 hover:bg-brand-700"
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="text-center py-4 text-slate-400 text-xs border-t border-slate-200">
        CausalFunnel Analytics · Built with Next.js &amp; MongoDB
      </footer>
    </div>
  );
}
