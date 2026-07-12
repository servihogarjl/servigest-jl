"use client";

import Link from "next/link";
import type { ChangeEvent, FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { useErp } from "../providers";

const navigation = [
  { label: "Dashboard", href: "/", icon: "▣" },
  { label: "Expedientes", href: "/expedientes", icon: "▤", active: true },
  { label: "Clientes", href: "/clientes", icon: "◫" },
  { label: "Operarios", href: "/operarios", icon: "◎" },
  { label: "Agenda", href: "/agenda", icon: "◷" },
  { label: "Servicios", href: "/servicios", icon: "◌" },
  { label: "Fotografías", href: "/fotos", icon: "◍" },
  { label: "Informes", href: "/informes", icon: "◐" },
  { label: "Configuración", href: "/configuracion", icon: "⚙" },
];

const stateOptions = [
  "Todos",
  "Nuevo",
  "Llamar asegurado",
  "Asignado",
  "En camino",
  "En domicilio",
  "Pendiente fotos",
  "Pendiente presupuesto",
  "Pendiente autorización",
  "Cerrado",
];

const oficioOptions = ["Todos", "Fontanería", "Desatrancos", "Instalador autorizado de gas", "Gas traza", "Calderas"];

const companyOptions = ["Todos", "HomeServe", "Workasistencia", "Particular"];

const stateVisuals: Record<string, { badgeClass: string; progressClass: string; progress: number }> = {
  Nuevo: { badgeClass: "bg-sky-500/10 text-sky-300 border border-sky-500/30", progressClass: "bg-sky-400", progress: 12 },
  "Llamar asegurado": { badgeClass: "bg-indigo-500/10 text-indigo-300 border border-indigo-500/30", progressClass: "bg-indigo-400", progress: 24 },
  Asignado: { badgeClass: "bg-cyan-500/10 text-cyan-300 border border-cyan-500/30", progressClass: "bg-cyan-400", progress: 38 },
  "En camino": { badgeClass: "bg-amber-500/10 text-amber-300 border border-amber-500/30", progressClass: "bg-amber-400", progress: 52 },
  "En domicilio": { badgeClass: "bg-orange-500/10 text-orange-300 border border-orange-500/30", progressClass: "bg-orange-400", progress: 66 },
  "Pendiente fotos": { badgeClass: "bg-fuchsia-500/10 text-fuchsia-300 border border-fuchsia-500/30", progressClass: "bg-fuchsia-400", progress: 78 },
  "Pendiente presupuesto": { badgeClass: "bg-violet-500/10 text-violet-300 border border-violet-500/30", progressClass: "bg-violet-400", progress: 84 },
  "Pendiente autorización": { badgeClass: "bg-rose-500/10 text-rose-300 border border-rose-500/30", progressClass: "bg-rose-400", progress: 92 },
  Cerrado: { badgeClass: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30", progressClass: "bg-emerald-400", progress: 100 },
};

const getPriorityBadgeClass = (priority?: string) => {
  if (priority === "Alta") return "bg-rose-500/10 text-rose-300 border border-rose-500/30";
  if (priority === "Baja") return "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30";
  return "bg-amber-500/10 text-amber-300 border border-amber-500/30";
};

const parseFlexibleDate = (value?: string) => {
  if (!value) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [day, month, year] = value.split("/");
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatLastUpdate = (date: Date | null) => {
  if (!date) return "Sin actualizaciones";

  const diffMs = new Date().getTime() - date.getTime();
  const diffMinutes = Math.max(1, Math.floor(diffMs / 60000));

  if (diffMinutes < 60) return `Hace ${diffMinutes} min`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `Hace ${diffDays} d`;

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

const getLastUpdateDate = (expediente: {
  visitDate?: string;
  actuaciones?: Array<{ fecha?: string }>;
}) => {
  const actuacionesDates = (expediente.actuaciones || [])
    .map((actuacion) => parseFlexibleDate(actuacion.fecha))
    .filter((value): value is Date => Boolean(value));

  const visitDate = parseFlexibleDate(expediente.visitDate);
  const allDates = visitDate ? [...actuacionesDates, visitDate] : actuacionesDates;

  if (!allDates.length) return null;
  return new Date(Math.max(...allDates.map((item) => item.getTime())));
};


export default function ExpedientesPage() {
  const { expedientes, addExpediente, operarios } = useErp();
  const [serverExpedientes, setServerExpedientes] = useState(expedientes);
  const [stateFilter, setStateFilter] = useState("Todos");
  const [oficioFilter, setOficioFilter] = useState("Todos");
  const [companyFilter, setCompanyFilter] = useState("Todos");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    company: "HomeServe",
    expedienteNumber: "",
    insured: "",
    address: "",
    postalCode: "",
    city: "",
    province: "",
    phone: "",
    phone2: "",
    email: "",
    oficio: "Fontanería",
    operario: operarios[0]?.name ?? "",
    state: "Nuevo",
    visitDate: "",
    visitTime: "",
    priority: "Media",
    notes: "",
  });

  useEffect(() => {
    setServerExpedientes(expedientes);
  }, [expedientes]);

  const filteredExpedientes = useMemo(() => {
    return serverExpedientes.filter((expediente) => {
      const matchesState = stateFilter === "Todos" || expediente.state === stateFilter;
      const matchesOficio = oficioFilter === "Todos" || expediente.oficio === oficioFilter;
      const matchesCompany = companyFilter === "Todos" || expediente.company === companyFilter;
      return matchesState && matchesOficio && matchesCompany;
    });
  }, [companyFilter, oficioFilter, stateFilter, serverExpedientes]);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = {
      company: formData.company,
      expedienteNumber: formData.expedienteNumber,
      insured: formData.insured,
      address: formData.address,
      postalCode: formData.postalCode,
      city: formData.city,
      province: formData.province,
      phone: formData.phone,
      phone2: formData.phone2,
      email: formData.email,
      oficio: formData.oficio,
      operario: formData.operario,
      operarioId: operarios.find((item) => item.name === formData.operario)?.id,
      state: formData.state,
      visitDate: formData.visitDate,
      visitTime: formData.visitTime,
      priority: formData.priority,
      notes: formData.notes,
    };

    addExpediente(payload);

    const response = await fetch("/api/expedientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      setServerExpedientes((current) => [
        {
          id: data.expediente.id,
          company: data.expediente.company,
          insured: data.expediente.insured,
          address: data.expediente.address,
          postalCode: data.expediente.postalCode,
          city: data.expediente.city,
          province: data.expediente.province,
          phone: data.expediente.phone,
          phone2: data.expediente.phone2,
          email: data.expediente.email,
          oficio: data.expediente.oficio,
          operario: data.expediente.operario,
          operarioId: data.expediente.operarioId,
          state: data.expediente.state,
          visitDate: data.expediente.visitDate,
          visitTime: data.expediente.visitTime,
          priority: data.expediente.priority,
          notes: data.expediente.notes,
          actuaciones: [],
          photos: [],
          presupuesto: "Pendiente",
          informes: "Pendiente",
          facturacion: "Sin emitir",
        },
        ...current,
      ]);
    }

    setIsFormOpen(false);
    setFormData({
      company: "HomeServe",
      expedienteNumber: "",
      insured: "",
      address: "",
      postalCode: "",
      city: "",
      province: "",
      phone: "",
      phone2: "",
      email: "",
      oficio: "Fontanería",
      operario: operarios[0]?.name ?? "",
      state: "Nuevo",
      visitDate: "",
      visitTime: "",
      priority: "Media",
      notes: "",
    });
  };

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
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  item.active
                    ? "bg-cyan-500/15 text-cyan-300"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <p className="text-sm font-semibold text-white">Estado del sistema</p>
            <p className="mt-1 text-sm text-slate-400">Todos los expedientes listos para revisar.</p>
            <div className="mt-3 h-2 rounded-full bg-slate-800">
              <div className="h-2 w-5/6 rounded-full bg-emerald-500" />
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-400">Módulo operativo</p>
                <h2 className="text-xl font-semibold text-white">Expedientes</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(true)}
                  className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Nuevo expediente
                </button>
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
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg shadow-slate-950/40">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-sm text-slate-400">Listado de expedientes</p>
                  <h3 className="text-lg font-semibold text-white">Seguimiento operativo</h3>
                </div>
                <div className="flex flex-col gap-3 md:flex-row">
                  <select
                    value={stateFilter}
                    onChange={(event) => setStateFilter(event.target.value)}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
                  >
                    {stateOptions.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  <select
                    value={oficioFilter}
                    onChange={(event) => setOficioFilter(event.target.value)}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
                  >
                    {oficioOptions.map((oficio) => (
                      <option key={oficio} value={oficio}>
                        {oficio}
                      </option>
                    ))}
                  </select>
                  <select
                    value={companyFilter}
                    onChange={(event) => setCompanyFilter(event.target.value)}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
                  >
                    {companyOptions.map((company) => (
                      <option key={company} value={company}>
                        {company}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {filteredExpedientes.map((expediente) => (
                  <article key={expediente.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow-lg shadow-slate-950/30 transition hover:border-slate-700">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-cyan-300">{expediente.id}</p>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${stateVisuals[expediente.state]?.badgeClass || "bg-slate-800 text-slate-200 border border-slate-700"}`}>
                            {expediente.state}
                          </span>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getPriorityBadgeClass(expediente.priority)}`}>
                            Prioridad {expediente.priority || "Media"}
                          </span>
                        </div>

                        <h4 className="mt-3 truncate text-lg font-semibold text-white">{expediente.insured}</h4>

                        <div className="mt-3 grid gap-2 text-sm text-slate-300 md:grid-cols-2 xl:grid-cols-3">
                          <p className="flex items-center gap-2 rounded-lg bg-slate-900/80 px-2.5 py-2">
                            <span className="text-slate-500">◈</span>
                            <span className="truncate">{expediente.company}</span>
                          </p>
                          <p className="flex items-center gap-2 rounded-lg bg-slate-900/80 px-2.5 py-2">
                            <span className="text-slate-500">◎</span>
                            <span className="truncate">{expediente.operario || "Sin asignar"}</span>
                          </p>
                          <p className="flex items-center gap-2 rounded-lg bg-slate-900/80 px-2.5 py-2">
                            <span className="text-slate-500">◷</span>
                            <span>{expediente.visitDate || "Sin fecha"}</span>
                          </p>
                          <p className="flex items-center gap-2 rounded-lg bg-slate-900/80 px-2.5 py-2">
                            <span className="text-slate-500">☏</span>
                            <span className="truncate">{expediente.phone || "Sin teléfono"}</span>
                          </p>
                          <p className="flex items-center gap-2 rounded-lg bg-slate-900/80 px-2.5 py-2 md:col-span-2 xl:col-span-2">
                            <span className="text-slate-500">⌂</span>
                            <span className="truncate">{expediente.address || "Sin dirección"}</span>
                          </p>
                        </div>
                      </div>

                      <div className="grid w-full gap-3 text-sm sm:grid-cols-3 xl:w-[360px] xl:grid-cols-1">
                        <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                          <p className="text-xs text-slate-500">Fotografías</p>
                          <p className="mt-1 text-lg font-semibold text-white">{expediente.photos?.length || 0}</p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                          <p className="text-xs text-slate-500">Actuaciones</p>
                          <p className="mt-1 text-lg font-semibold text-white">{expediente.actuaciones?.length || 0}</p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                          <p className="text-xs text-slate-500">Última actualización</p>
                          <p className="mt-1 text-sm font-medium text-slate-200">{formatLastUpdate(getLastUpdateDate(expediente))}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-3">
                      <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                        <span>Progreso del expediente</span>
                        <span>{stateVisuals[expediente.state]?.progress ?? 0}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${stateVisuals[expediente.state]?.progressClass || "bg-slate-500"}`}
                          style={{ width: `${stateVisuals[expediente.state]?.progress ?? 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
                      <span className="text-xs text-slate-500">Oficio: <span className="text-slate-300">{expediente.oficio}</span></span>
                      <Link
                        href={`/expedientes/${expediente.id}`}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                      >
                        Ver detalle
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>

      {isFormOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-6 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-slate-950/70">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">Alta rápida</p>
                <h3 className="text-xl font-semibold text-white">Nuevo expediente</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Compañía</span>
                <select
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                >
                  <option value="HomeServe">HomeServe</option>
                  <option value="Workasistencia">Workasistencia</option>
                  <option value="Particular">Particular</option>
                </select>
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Nº expediente</span>
                <input
                  name="expedienteNumber"
                  value={formData.expedienteNumber}
                  onChange={handleChange}
                  placeholder="Ej. 2054"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Asegurado</span>
                <input
                  name="insured"
                  value={formData.insured}
                  onChange={handleChange}
                  required
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Dirección</span>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Código postal</span>
                <input
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Población</span>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Provincia</span>
                <input
                  name="province"
                  value={formData.province}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Teléfono 1</span>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Teléfono 2</span>
                <input
                  name="phone2"
                  value={formData.phone2}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Email</span>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Oficio</span>
                <select
                  name="oficio"
                  value={formData.oficio}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                >
                  <option value="Fontanería">Fontanería</option>
                  <option value="Desatrancos">Desatrancos</option>
                  <option value="Instalador autorizado de gas">Instalador autorizado de gas</option>
                  <option value="Gas traza">Gas traza</option>
                  <option value="Calderas">Calderas</option>
                </select>
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Operario asignado</span>
                <select
                  name="operario"
                  value={formData.operario}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                >
                  {operarios.map((operario) => (
                    <option key={operario.id} value={operario.name}>
                      {operario.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Fecha de visita</span>
                <input
                  name="visitDate"
                  type="date"
                  value={formData.visitDate}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Hora de visita</span>
                <input
                  name="visitTime"
                  type="time"
                  value={formData.visitTime}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Estado</span>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                >
                  {stateOptions.filter((item) => item !== "Todos").map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                <span>Prioridad</span>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                >
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </label>

              <label className="flex flex-col gap-2 text-sm text-slate-300 md:col-span-2">
                <span>Observaciones</span>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={4}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                />
              </label>

              <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Guardar expediente
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
