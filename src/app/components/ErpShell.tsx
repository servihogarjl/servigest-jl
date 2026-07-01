"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "Dashboard", href: "/", icon: "▣" },
  { label: "Clientes", href: "/clientes", icon: "◫" },
  { label: "Operarios", href: "/operarios", icon: "◎" },
  { label: "Agenda", href: "/agenda", icon: "◷" },
  { label: "Expedientes", href: "/expedientes", icon: "▤" },
  { label: "Servicios", href: "/servicios", icon: "◌" },
  { label: "Fotografías", href: "/fotos", icon: "◍" },
  { label: "Informes", href: "/informes", icon: "◐" },
  { label: "Configuración", href: "/configuracion", icon: "⚙" },
];

export function ErpShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 flex-col border-r border-slate-800 bg-slate-900/95 p-6 lg:flex">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">ServiGest JL</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">ERP profesional</h1>
            <p className="mt-2 text-sm text-slate-400">Gestión integral de reparaciones del hogar.</p>
          </div>
          <nav className="space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? "bg-cyan-500/15 text-cyan-300" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <p className="text-sm font-semibold text-white">Sistema operativo</p>
            <p className="mt-1 text-sm text-slate-400">Todos los módulos conectados.</p>
          </div>
        </aside>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
