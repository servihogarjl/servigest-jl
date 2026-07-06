"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ErpShell } from "../components/ErpShell";
import { useErp } from "../providers";

type AgendaView = "diaria" | "semanal";

const isTimeValue = (value?: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || "");

const parseFlexibleDate = (value?: string) => {
  if (!value) return null;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [day, month, year] = value.split("/");
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const toDayKey = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;

const getMinutesFromTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const formatMinutesAsTime = (totalMinutes: number) => {
  const normalized = ((totalMinutes % (24 * 60)) + (24 * 60)) % (24 * 60);
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

const getWeekStart = (date: Date) => {
  const next = new Date(date);
  const weekday = next.getDay();
  const diff = weekday === 0 ? -6 : 1 - weekday;
  next.setDate(next.getDate() + diff);
  next.setHours(0, 0, 0, 0);
  return next;
};

const formatDayLabel = (date: Date) =>
  new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "2-digit", month: "2-digit" }).format(date);

const getAgendaColor = (state: string, priority?: string) => {
  if (priority === "Alta") return "border-red-500/40 bg-red-500/10 text-red-200";
  if (state === "En camino") return "border-amber-500/40 bg-amber-500/10 text-amber-200";
  if (state === "Cerrado" || state === "Finalizado") return "border-emerald-500/40 bg-emerald-500/10 text-emerald-200";
  if (state === "Asignado") return "border-sky-500/40 bg-sky-500/10 text-sky-200";
  return "border-slate-700 bg-slate-800/60 text-slate-200";
};

const getAgendaStateLabel = (state: string, priority?: string) => {
  if (priority === "Alta") return "Urgente";
  if (state === "Cerrado") return "Finalizado";
  return state;
};

export default function OperariosPage() {
  const { operarios, expedientes, appointments, updateOperario } = useErp();
  const [agendaView, setAgendaView] = useState<AgendaView>("diaria");
  const [agendaDate, setAgendaDate] = useState(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  });

  if (!operarios.length) {
    return (
      <ErpShell>
        <main className="p-6 lg:p-8">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">No hay operarios registrados.</p>
          </section>
        </main>
      </ErpShell>
    );
  }

  const [activeOperario, setActiveOperario] = useState(operarios[0]);
  const [form, setForm] = useState({
    name: activeOperario.name,
    specialty: activeOperario.specialty,
    availability: activeOperario.availability,
    phone: activeOperario.phone,
    email: activeOperario.email,
    notes: activeOperario.notes,
  });

  const weekDays = useMemo(() => {
    const start = getWeekStart(agendaDate);
    return Array.from({ length: 7 }).map((_, index) => {
      const value = new Date(start);
      value.setDate(start.getDate() + index);
      value.setHours(0, 0, 0, 0);
      return value;
    });
  }, [agendaDate]);

  const agendaCards = useMemo(() => {
    return expedientes
      .filter((expediente) => expediente.operarioId === activeOperario.id || expediente.operario === activeOperario.name)
      .map((expediente) => {
        const appointment = appointments.find(
          (item) =>
            item.expedienteId === expediente.id &&
            (item.operarioId === activeOperario.id || !item.operarioId)
        );

        const fallbackActuacion = expediente.actuaciones?.[0];
        const startTime = isTimeValue(appointment?.time)
          ? (appointment?.time as string)
          : isTimeValue(expediente.visitTime)
            ? (expediente.visitTime as string)
            : isTimeValue(fallbackActuacion?.hora)
              ? fallbackActuacion.hora
              : "09:00";
        const endTime = formatMinutesAsTime(getMinutesFromTime(startTime) + 90);

        const date =
          parseFlexibleDate(appointment?.date) ||
          parseFlexibleDate(expediente.visitDate) ||
          new Date(agendaDate);
        date.setHours(0, 0, 0, 0);

        return {
          id: expediente.id,
          date,
          dayKey: toDayKey(date),
          startTime,
          endTime,
          insured: expediente.insured,
          address: expediente.address,
          company: expediente.company,
          phone: expediente.phone,
          state: expediente.state,
          priority: expediente.priority,
        };
      })
      .sort((a, b) => {
        if (a.dayKey !== b.dayKey) return a.dayKey.localeCompare(b.dayKey);
        return a.startTime.localeCompare(b.startTime);
      });
  }, [activeOperario.id, activeOperario.name, agendaDate, appointments, expedientes]);

  const dayCards = useMemo(() => {
    const dayKey = toDayKey(agendaDate);
    return agendaCards.filter((item) => item.dayKey === dayKey);
  }, [agendaCards, agendaDate]);

  const saveOperario = () => {
    const updated = { ...activeOperario, ...form };
    updateOperario(updated);
    setActiveOperario(updated);
  };

  const renderAgendaCard = (card: (typeof agendaCards)[number]) => (
    <article key={`${card.id}-${card.dayKey}-${card.startTime}`} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-cyan-300">{card.startTime} - {card.endTime}</p>
        <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getAgendaColor(card.state, card.priority)}`}>
          {getAgendaStateLabel(card.state, card.priority)}
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold text-white">{card.id} · {card.insured}</p>
      <p className="mt-1 text-xs text-slate-400">◈ {card.company}</p>
      <p className="mt-1 text-xs text-slate-400">⌂ {card.address}</p>
      <p className="mt-1 text-xs text-slate-400">☏ {card.phone || "Sin teléfono"}</p>
      <div className="mt-3 flex justify-end">
        <Link
          href={`/expedientes/${card.id}`}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
        >
          Abrir expediente
        </Link>
      </div>
    </article>
  );

  const shiftAgendaDate = (days: number) => {
    setAgendaDate((current) => {
      const next = new Date(current);
      next.setDate(next.getDate() + days);
      next.setHours(0, 0, 0, 0);
      return next;
    });
  };

  return (
    <ErpShell>
      <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-400">Módulo operativo</p>
            <h2 className="text-xl font-semibold text-white">Operarios</h2>
          </div>
        </div>
      </header>

      <main className="p-6 lg:p-8">
        <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">Ficha del operario</h3>
            <div className="mt-4 space-y-3">
              {operarios.map((operario) => (
                <button key={operario.id} onClick={() => { setActiveOperario(operario); setForm({ name: operario.name, specialty: operario.specialty, availability: operario.availability, phone: operario.phone, email: operario.email, notes: operario.notes }); }} className={`w-full rounded-2xl border px-4 py-3 text-left ${activeOperario.id === operario.id ? "border-cyan-500/40 bg-cyan-500/10" : "border-slate-800 bg-slate-950/70"}`}>
                  <p className="font-semibold text-white">{operario.name}</p>
                  <p className="text-sm text-slate-400">{operario.specialty}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Perfil operativo</p>
                <h3 className="text-lg font-semibold text-white">{activeOperario.name}</h3>
              </div>
              <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">{activeOperario.availability}</span>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="text-sm text-slate-300">
                <span className="mb-1 block text-slate-500">Nombre</span>
                <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </label>
              <label className="text-sm text-slate-300">
                <span className="mb-1 block text-slate-500">Especialidad</span>
                <input value={form.specialty} onChange={(event) => setForm((current) => ({ ...current, specialty: event.target.value }))} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
              </label>
              <label className="text-sm text-slate-300">
                <span className="mb-1 block text-slate-500">Disponibilidad</span>
                <select value={form.availability} onChange={(event) => setForm((current) => ({ ...current, availability: event.target.value as any }))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  <option>Disponible</option>
                  <option>Ocupado</option>
                  <option>Vacaciones</option>
                </select>
              </label>
              <label className="text-sm text-slate-300">
                <span className="mb-1 block text-slate-500">Teléfono</span>
                <input value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </label>
              <label className="text-sm text-slate-300">
                <span className="mb-1 block text-slate-500">Email</span>
                <input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </label>
            </div>
            <label className="mt-4 block text-sm text-slate-300">
              <span className="mb-1 block text-slate-500">Notas</span>
              <textarea value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} rows={4} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            </label>
            <div className="mt-4 flex justify-end">
              <button onClick={saveOperario} className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400">Guardar operario</button>
            </div>
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-slate-400">Agenda operativa</p>
                  <p className="text-base font-semibold text-white">{activeOperario.name}</p>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-1">
                  <button
                    onClick={() => setAgendaView("diaria")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${agendaView === "diaria" ? "bg-cyan-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}`}
                  >
                    Vista diaria
                  </button>
                  <button
                    onClick={() => setAgendaView("semanal")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${agendaView === "semanal" ? "bg-cyan-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}`}
                  >
                    Vista semanal
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button onClick={() => shiftAgendaDate(agendaView === "diaria" ? -1 : -7)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">Anterior</button>
                <button onClick={() => setAgendaDate(new Date())} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">Hoy</button>
                <button onClick={() => shiftAgendaDate(agendaView === "diaria" ? 1 : 7)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">Siguiente</button>
              </div>

              {agendaView === "diaria" ? (
                <div className="mt-4 space-y-3">
                  <p className="text-xs text-slate-400">{formatDayLabel(agendaDate)}</p>
                  {dayCards.length ? dayCards.map((card) => renderAgendaCard(card)) : (
                    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/80 px-3 py-4 text-sm text-slate-400">
                      No hay expedientes asignados para este día.
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  {weekDays.map((day) => {
                    const dayKey = toDayKey(day);
                    const cards = agendaCards.filter((item) => item.dayKey === dayKey);
                    return (
                      <div key={dayKey} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-slate-400">{formatDayLabel(day)}</p>
                        <div className="mt-2 space-y-2">
                          {cards.length ? cards.map((card) => renderAgendaCard(card)) : (
                            <p className="rounded-lg border border-dashed border-slate-700 bg-slate-950/70 px-2 py-2 text-xs text-slate-500">
                              Sin agenda.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">Azul · Asignado</div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">Amarillo · En camino</div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">Verde · Finalizado</div>
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">Rojo · Urgente</div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </ErpShell>
  );
}
