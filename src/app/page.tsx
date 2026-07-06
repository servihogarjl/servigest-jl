"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useErp } from "./providers";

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

const parseFlexibleDate = (value?: string) => {
  if (!value) return null;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [day, month, year] = value.split("/").map(Number);
    const parsed = new Date(year, month - 1, day);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const startOfDay = (value: Date) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" }).format(value);

const isPendingState = (state: string) =>
  state.includes("Pendiente") || state === "Nuevo" || state === "Llamar asegurado" || state === "Asignado";

export default function Home() {
  const { expedientes, operarios, appointments } = useErp();
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchWrapperRef = useRef<HTMLDivElement | null>(null);

  const dashboard = useMemo(() => {
    const today = startOfDay(new Date());

    const abiertos = expedientes.filter((item) => item.state !== "Cerrado");
    const cerrados = expedientes.filter((item) => item.state === "Cerrado");
    const pendientes = expedientes.filter((item) => isPendingState(item.state));
    const urgencias = expedientes.filter((item) => item.priority === "Alta");

    const todayAppointments = appointments.filter((item) => {
      const date = parseFlexibleDate(item.date);
      return date ? startOfDay(date).getTime() === today.getTime() : false;
    });

    const activeOperarioIds = new Set(
      abiertos.map((item) => item.operarioId).filter((value): value is string => Boolean(value))
    );
    const operariosActivos = operarios.filter(
      (item) => item.availability !== "Vacaciones" && (item.availability === "Ocupado" || activeOperarioIds.has(item.id))
    );

    const visitasFromAppointments = appointments
      .map((item) => {
        const date = parseFlexibleDate(item.date);
        if (!date) return null;

        return {
          id: item.id,
          fecha: date,
          time: item.time || "--:--",
          title: item.title,
          expedienteId: item.expedienteId,
        };
      })
      .filter((value): value is { id: string; fecha: Date; time: string; title: string; expedienteId?: string } => Boolean(value))
      .filter((item) => startOfDay(item.fecha).getTime() >= today.getTime())
      .sort((a, b) => a.fecha.getTime() - b.fecha.getTime() || a.time.localeCompare(b.time))
      .slice(0, 6)
      .map((item) => {
        const expediente = expedientes.find((row) => row.id === item.expedienteId);
        return {
          id: item.id,
          fechaLabel: formatDate(item.fecha),
          time: item.time,
          title: item.title,
          insured: expediente?.insured || "Sin asegurado",
          company: expediente?.company || "Sin compañía",
          address: expediente?.address || "Sin dirección",
        };
      });

    const recentActivity = expedientes
      .flatMap((expediente) =>
        (expediente.actuaciones || []).map((actuacion, index) => ({
          id: `${expediente.id}-${index}`,
          expedienteId: expediente.id,
          insured: expediente.insured,
          operario: actuacion.usuario,
          description: actuacion.descripcion,
          date: parseFlexibleDate(actuacion.fecha),
          hora: actuacion.hora || "--:--",
          priority: expediente.priority,
        }))
      )
      .sort((a, b) => {
        const at = a.date ? a.date.getTime() : 0;
        const bt = b.date ? b.date.getTime() : 0;
        return bt - at;
      })
      .slice(0, 6)
      .map((item) => ({
        ...item,
        dateLabel: item.date ? formatDate(item.date) : "Sin fecha",
      }));

    const alertas = [
      `${urgencias.length} urgencias activas pendientes de cierre.`,
      `${pendientes.length} expedientes requieren seguimiento operativo.`,
      `${Math.max(0, todayAppointments.length - operariosActivos.length)} servicios de hoy sin cobertura confirmada.`,
    ];

    const productividad = expedientes.length
      ? Math.round((cerrados.length / expedientes.length) * 100)
      : 0;

    return {
      abiertos: abiertos.length,
      cerrados: cerrados.length,
      pendientes: pendientes.length,
      urgencias: urgencias.length,
      serviciosHoy: todayAppointments.length,
      operariosActivos: operariosActivos.length,
      proximasVisitas: visitasFromAppointments,
      actividadReciente: recentActivity,
      alertas,
      productividad,
      resumenHoy: `${todayAppointments.length} servicios planificados y ${urgencias.length} urgencias activas.`,
    };
  }, [appointments, expedientes, operarios]);

  const kpis = [
    {
      title: "Expedientes abiertos",
      value: dashboard.abiertos,
      icon: "▤",
      detail: "Casos en gestión",
      cardClass: "border-cyan-500/20",
      chipClass: "bg-cyan-500/10 text-cyan-300",
    },
    {
      title: "Expedientes cerrados",
      value: dashboard.cerrados,
      icon: "◉",
      detail: "Finalizados",
      cardClass: "border-emerald-500/20",
      chipClass: "bg-emerald-500/10 text-emerald-300",
    },
    {
      title: "Expedientes pendientes",
      value: dashboard.pendientes,
      icon: "◌",
      detail: "Requieren acción",
      cardClass: "border-amber-500/20",
      chipClass: "bg-amber-500/10 text-amber-300",
    },
    {
      title: "Urgencias",
      value: dashboard.urgencias,
      icon: "▲",
      detail: "Prioridad alta",
      cardClass: "border-rose-500/20",
      chipClass: "bg-rose-500/10 text-rose-300",
    },
    {
      title: "Servicios de hoy",
      value: dashboard.serviciosHoy,
      icon: "◷",
      detail: "Agenda diaria",
      cardClass: "border-sky-500/20",
      chipClass: "bg-sky-500/10 text-sky-300",
    },
    {
      title: "Operarios activos",
      value: dashboard.operariosActivos,
      icon: "◎",
      detail: "Equipo en ruta",
      cardClass: "border-violet-500/20",
      chipClass: "bg-violet-500/10 text-violet-300",
    },
  ];

  const searchResults = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return [];

    return expedientes
      .filter((item) => {
        const searchable = [
          item.id,
          item.insured,
          item.phone,
          item.address,
          item.company,
          item.operario,
          item.city,
          item.province,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchable.includes(query);
      })
      .slice(0, 8);
  }, [expedientes, searchTerm]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!searchWrapperRef.current) return;
      if (!searchWrapperRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 flex-col border-r border-slate-800 bg-slate-900/95 p-6 lg:flex">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">ServiGest JL</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">ERP profesional</h1>
            <p className="mt-2 text-sm text-slate-400">Gestión integral de servicios del hogar.</p>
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
            <p className="text-sm font-semibold text-white">Productividad del día</p>
            <p className="mt-1 text-sm text-slate-400">Cierre estimado de jornada: {dashboard.productividad}%</p>
            <div className="mt-3 h-2 rounded-full bg-slate-800">
              <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${dashboard.productividad}%` }} />
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-400">Resumen del día</p>
                <h2 className="text-xl font-semibold text-white">Dashboard operativo</h2>
                <p className="mt-1 text-sm text-slate-500">{dashboard.resumenHoy}</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <div ref={searchWrapperRef} className="relative w-full max-w-full sm:w-[430px]">
                  <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-300">
                    <span className="flex h-5 w-5 items-center justify-center text-slate-500">⌕</span>
                    <input
                      value={searchTerm}
                      onChange={(event) => {
                        setSearchTerm(event.target.value);
                        setShowSearchResults(true);
                      }}
                      onFocus={() => setShowSearchResults(true)}
                      placeholder="Buscar por expediente, asegurado, dirección, compañía u operario..."
                      className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                    />
                    {searchTerm ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm("");
                          setShowSearchResults(false);
                        }}
                        className="rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                      >
                        Limpiar
                      </button>
                    ) : null}
                  </div>

                  {showSearchResults && searchTerm.trim() ? (
                    <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-slate-950/70">
                      {searchResults.length ? (
                        <div className="max-h-[420px] overflow-y-auto">
                          {searchResults.map((item) => (
                            <Link
                              key={item.id}
                              href={`/expedientes/${item.id}`}
                              onClick={() => setShowSearchResults(false)}
                              className="block border-b border-slate-800 px-4 py-3 transition-colors hover:bg-slate-800/80"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-cyan-300">{item.id}</p>
                                <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300">
                                  {item.state}
                                </span>
                              </div>
                              <p className="mt-1 text-sm font-medium text-white">{item.insured}</p>
                              <p className="mt-1 text-xs text-slate-400">⌂ {item.address || "Sin dirección"}</p>
                              <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                                <span>◈ {item.company || "Sin compañía"}</span>
                                <span>◎ {item.operario || "Sin operario"}</span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="px-4 py-4 text-sm text-slate-400">Sin resultados</p>
                      )}
                    </div>
                  ) : null}
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500/20 font-semibold text-cyan-300">JL</div>
                  <div>
                    <p className="text-sm font-semibold text-white">Juan López</p>
                    <p className="text-xs text-slate-400">Administrador</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="p-6 lg:p-8">
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {kpis.map((kpi) => (
                <article key={kpi.title} className={`rounded-2xl border ${kpi.cardClass} bg-slate-900 p-5 shadow-lg shadow-slate-950/40`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-400">{kpi.title}</p>
                      <p className="mt-2 text-3xl font-semibold text-white">{kpi.value}</p>
                      <p className="mt-2 text-xs text-slate-500">{kpi.detail}</p>
                    </div>
                    <span className={`rounded-xl px-2.5 py-1 text-sm font-semibold ${kpi.chipClass}`}>{kpi.icon}</span>
                  </div>
                </article>
              ))}
            </section>

            <section className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
              <div className="space-y-6">
                <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-400">Próximas visitas</p>
                      <h3 className="text-lg font-semibold text-white">Agenda de intervenciones</h3>
                    </div>
                    <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                      {dashboard.proximasVisitas.length} programadas
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {dashboard.proximasVisitas.length ? (
                      dashboard.proximasVisitas.map((item) => (
                        <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white">{item.title}</p>
                            <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                              {item.fechaLabel} · {item.time}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-300">{item.insured}</p>
                          <p className="mt-1 text-xs text-slate-500">◈ {item.company}</p>
                          <p className="mt-1 text-xs text-slate-500">⌂ {item.address}</p>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-4 text-sm text-slate-500">
                        No hay próximas visitas registradas.
                      </p>
                    )}
                  </div>
                </article>

                <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-400">Actividad reciente</p>
                      <h3 className="text-lg font-semibold text-white">Últimas actuaciones</h3>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {dashboard.actividadReciente.length ? (
                      dashboard.actividadReciente.map((activity) => (
                        <div key={activity.id} className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white">{activity.description}</p>
                            <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                              {activity.dateLabel} · {activity.hora}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">Expediente {activity.expedienteId} · {activity.insured}</p>
                          <p className="mt-1 text-xs text-slate-500">Operario: {activity.operario}</p>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-4 text-sm text-slate-500">
                        No hay actividad reciente registrada.
                      </p>
                    )}
                  </div>
                </article>
              </div>

              <div className="space-y-6">
                <article className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6">
                  <p className="text-sm font-semibold text-rose-200">Alertas importantes</p>
                  <ul className="mt-4 space-y-2 text-sm text-rose-100/90">
                    {dashboard.alertas.map((alert, index) => (
                      <li key={index} className="rounded-lg border border-rose-400/20 bg-rose-900/20 px-3 py-2">
                        {alert}
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6">
                  <p className="text-sm font-semibold text-emerald-200">Productividad del día</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{dashboard.productividad}%</p>
                  <p className="mt-2 text-sm text-emerald-100/80">Expedientes cerrados sobre el total de casos registrados.</p>
                  <div className="mt-4 h-2 rounded-full bg-emerald-900/40">
                    <div className="h-2 rounded-full bg-emerald-400" style={{ width: `${dashboard.productividad}%` }} />
                  </div>
                </article>

                <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm text-slate-400">Resumen ejecutivo</p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2">
                      <p className="text-xs text-slate-500">Abiertos</p>
                      <p className="text-lg font-semibold text-white">{dashboard.abiertos}</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2">
                      <p className="text-xs text-slate-500">Cerrados</p>
                      <p className="text-lg font-semibold text-white">{dashboard.cerrados}</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2">
                      <p className="text-xs text-slate-500">Urgencias</p>
                      <p className="text-lg font-semibold text-white">{dashboard.urgencias}</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2">
                      <p className="text-xs text-slate-500">Operarios activos</p>
                      <p className="text-lg font-semibold text-white">{dashboard.operariosActivos}</p>
                    </div>
                  </div>
                </article>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
