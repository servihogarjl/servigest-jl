const stats = [
  { title: "Servicios activos", value: "128", detail: "+12% vs semana anterior", accent: "from-cyan-500 to-sky-600" },
  { title: "Citas hoy", value: "24", detail: "8 pendientes de confirmación", accent: "from-emerald-500 to-lime-600" },
  { title: "Ingresos del mes", value: "€8.420", detail: "Objetivo: €10.000", accent: "from-violet-500 to-fuchsia-600" },
  { title: "Clientes fidelizados", value: "346", detail: "96% satisfechos", accent: "from-amber-500 to-orange-600" },
];

const navigation = [
  { label: "Dashboard", icon: "▣", active: true },
  { label: "Expedientes", icon: "▤" },
  { label: "Clientes", icon: "◫" },
  { label: "Operarios", icon: "◎" },
  { label: "Agenda", icon: "◷" },
  { label: "Servicios", icon: "◌", children: ["Fontanería", "Desatrancos", "Gas", "Calderas"] },
  { label: "Fotografías", icon: "◍" },
  { label: "Informes", icon: "◐" },
  { label: "Configuración", icon: "⚙" },
];

const recentActivities = [
  { title: "Instalación de caldera", client: "María González", time: "09:30" },
  { title: "Desatasco de fregadero", client: "José Ruiz", time: "11:00" },
  { title: "Revisión de gas", client: "Ana López", time: "14:15" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 flex-col border-r border-slate-800 bg-slate-900/95 p-6 lg:flex">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">
              ServiGest JL
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-white">
              ERP profesional
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Gestión integral de servicios del hogar.
            </p>
          </div>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <div key={item.label}>
                <button
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                    item.active
                      ? "bg-cyan-500/15 text-cyan-300"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-base">{item.icon}</span>
                    {item.label}
                  </span>
                  {item.children ? <span className="text-xs text-slate-500">▾</span> : null}
                </button>
                {item.children ? (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.children.map((child) => (
                      <p key={child} className="rounded-lg px-3 py-1.5 text-sm text-slate-500">
                        {child}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <p className="text-sm font-semibold text-white">Estado del sistema</p>
            <p className="mt-1 text-sm text-slate-400">
              Todo listo para operar con tu equipo.
            </p>
            <div className="mt-3 h-2 rounded-full bg-slate-800">
              <div className="h-2 w-4/5 rounded-full bg-emerald-500" />
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-400">Bienvenido de nuevo</p>
                <h2 className="text-xl font-semibold text-white">Panel de control</h2>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-400">
                  <span className="mr-2">⌕</span>
                  Buscar cliente o servicio
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500/20 font-semibold text-cyan-300">
                    JL
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Juan López</p>
                    <p className="text-xs text-slate-400">Administrador</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="p-6 lg:p-8">
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <article
                  key={stat.title}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-slate-950/40"
                >
                  <div className={`h-1.5 rounded-full bg-gradient-to-r ${stat.accent}`} />
                  <p className="mt-4 text-sm text-slate-400">{stat.title}</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{stat.value}</p>
                  <p className="mt-2 text-sm text-slate-500">{stat.detail}</p>
                </article>
              ))}
            </section>

            <section className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Actividad reciente</p>
                    <h3 className="text-lg font-semibold text-white">Próximas intervenciones</h3>
                  </div>
                  <button className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
                    Ver agenda
                  </button>
                </div>
                <div className="mt-6 space-y-4">
                  {recentActivities.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
                    >
                      <div>
                        <p className="font-medium text-white">{item.title}</p>
                        <p className="text-sm text-slate-400">{item.client}</p>
                      </div>
                      <div className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">
                        {item.time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm text-slate-400">Servicios destacados</p>
                  <ul className="mt-4 space-y-3 text-sm text-slate-300">
                    <li className="rounded-lg bg-slate-950/60 px-3 py-2">Fontanería</li>
                    <li className="rounded-lg bg-slate-950/60 px-3 py-2">Desatrancos</li>
                    <li className="rounded-lg bg-slate-950/60 px-3 py-2">Instalador autorizado de gas</li>
                    <li className="rounded-lg bg-slate-950/60 px-3 py-2">Gas traza y calderas</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6">
                  <p className="text-sm text-emerald-200">Resumen del día</p>
                  <p className="mt-2 text-2xl font-semibold text-white">14 tareas completadas</p>
                  <p className="mt-2 text-sm text-emerald-100/80">
                    Tu equipo está al día con la agenda y los expedientes.
                  </p>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
