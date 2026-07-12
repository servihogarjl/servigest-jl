"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ErpShell } from "../components/ErpShell";
import { useErp } from "../providers";

const views = ["Diario", "Semanal", "Mensual"] as const;

type View = (typeof views)[number];

const parseDate = (value: string) => {
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const startOfDay = (value: Date) => {
  const next = new Date(value);
  next.setHours(0, 0, 0, 0);
  return next;
};

const toInputDate = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const dayKey = (value: Date) => toInputDate(startOfDay(value));

const getWeekStart = (value: Date) => {
  const next = startOfDay(value);
  const weekday = next.getDay();
  const diff = weekday === 0 ? -6 : 1 - weekday;
  next.setDate(next.getDate() + diff);
  return next;
};

const formatDayHeader = (value: Date) =>
  new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "2-digit", month: "2-digit" }).format(value);

const formatMonthLabel = (value: Date) =>
  new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" }).format(value);

const getStateColor = (state: string) => {
  if (state === "En camino") return "border-amber-500/40 bg-amber-500/10 text-amber-200";
  if (state === "Asignado") return "border-sky-500/40 bg-sky-500/10 text-sky-200";
  if (state === "Cerrado") return "border-emerald-500/40 bg-emerald-500/10 text-emerald-200";
  return "border-slate-700 bg-slate-800/60 text-slate-200";
};

const getPriorityColor = (priority?: string) => {
  if (priority === "Alta") return "border-rose-500/40 bg-rose-500/10 text-rose-200";
  if (priority === "Baja") return "border-emerald-500/40 bg-emerald-500/10 text-emerald-200";
  return "border-violet-500/40 bg-violet-500/10 text-violet-200";
};

export default function AgendaPage() {
  const [view, setView] = useState<View>("Mensual");
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const { appointments, expedientes, operarios, clients, moveAppointment, assignOperarioToAppointment } = useErp();

  const appointmentsWithDetails = useMemo(() => {
    return appointments
      .reduce<Array<(typeof appointments)[number] & {
        parsedDate: Date;
        dayKey: string;
        expedienteId: string;
        insured: string;
        address: string;
        company: string;
        operarioName: string;
        state: string;
        priority: string;
      }>>((acc, appointment) => {
        const date = parseDate(appointment.date);
        if (!date) return acc;

        const expediente = expedientes.find((item) => item.id === appointment.expedienteId);
        const operario = operarios.find((item) => item.id === appointment.operarioId);
        const client = clients.find((item) => item.id === appointment.clientId);

        acc.push({
          ...appointment,
          parsedDate: startOfDay(date),
          dayKey: dayKey(date),
          expedienteId: appointment.expedienteId || expediente?.id || "",
          insured: expediente?.insured || client?.name || "Sin asegurado",
          address: expediente?.address || client?.address || "Sin dirección",
          company: expediente?.company || client?.company || "Sin compañía",
          operarioName: operario?.name || expediente?.operario || "Sin asignar",
          state: expediente?.state || "Asignado",
          priority: expediente?.priority || "Media",
        });

        return acc;
      }, [])
      .sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime() || a.time.localeCompare(b.time));
  }, [appointments, clients, expedientes, operarios]);

  const appointmentsByDay = useMemo(() => {
    return appointmentsWithDetails.reduce<Record<string, typeof appointmentsWithDetails>>((acc, item) => {
      acc[item.dayKey] = acc[item.dayKey] ? [...acc[item.dayKey], item] : [item];
      return acc;
    }, {});
  }, [appointmentsWithDetails]);

  const monthDays = useMemo(() => {
    const monthStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    const gridStart = getWeekStart(monthStart);

    return Array.from({ length: 42 }).map((_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      day.setHours(0, 0, 0, 0);
      return day;
    });
  }, [selectedDate]);

  const weekDays = useMemo(() => {
    const start = getWeekStart(selectedDate);
    return Array.from({ length: 7 }).map((_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      day.setHours(0, 0, 0, 0);
      return day;
    });
  }, [selectedDate]);

  const weekRangeLabel = useMemo(() => {
    if (!weekDays.length) return "";
    const first = weekDays[0];
    const last = weekDays[weekDays.length - 1];
    return `${formatDayHeader(first)} - ${formatDayHeader(last)}`;
  }, [weekDays]);

  const dailyAppointments = useMemo(() => {
    return appointmentsByDay[dayKey(selectedDate)] || [];
  }, [appointmentsByDay, selectedDate]);

  const weeklyAppointmentCount = useMemo(
    () => weekDays.reduce((acc, day) => acc + (appointmentsByDay[dayKey(day)]?.length || 0), 0),
    [appointmentsByDay, weekDays]
  );

  const monthlyAppointmentCount = useMemo(
    () =>
      appointmentsWithDetails.filter(
        (item) =>
          item.parsedDate.getMonth() === selectedDate.getMonth() &&
          item.parsedDate.getFullYear() === selectedDate.getFullYear()
      ).length,
    [appointmentsWithDetails, selectedDate]
  );

  const selectedDateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("es-ES", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(selectedDate),
    [selectedDate]
  );

  const handleMoveAppointment = (id: string) => {
    moveAppointment(id, "2026-07-03");
  };

  const goToToday = () => {
    setSelectedDate(startOfDay(new Date()));
  };

  const shiftDate = (direction: -1 | 1) => {
    setSelectedDate((current) => {
      const next = new Date(current);
      if (view === "Diario") {
        next.setDate(current.getDate() + direction);
      } else if (view === "Semanal") {
        next.setDate(current.getDate() + direction * 7);
      } else {
        next.setMonth(current.getMonth() + direction);
      }
      return startOfDay(next);
    });
  };

  const renderVisitCard = (appointment: (typeof appointmentsWithDetails)[number]) => (
    <Link
      key={appointment.id}
      href={appointment.expedienteId ? `/expedientes/${appointment.expedienteId}` : "#"}
      className="block rounded-xl border border-slate-800 bg-slate-900 p-3 transition hover:border-cyan-500/40 hover:bg-slate-800/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-cyan-300">{appointment.time || "--:--"}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStateColor(appointment.state)}`}>
            {appointment.state}
          </span>
          <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getPriorityColor(appointment.priority)}`}>
            {appointment.priority}
          </span>
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold text-white">Expediente: {appointment.expedienteId || "Sin expediente"}</p>
      <p className="mt-1 text-xs text-slate-300">Asegurado: {appointment.insured}</p>
      <p className="mt-1 text-xs text-slate-400">Dirección: {appointment.address}</p>
      <p className="mt-1 text-xs text-slate-400">Operario: {appointment.operarioName}</p>
      <p className="mt-1 text-xs text-slate-500">Compañía: {appointment.company}</p>
    </Link>
  );

  return (
    <ErpShell>
      <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-400">Planificación</p>
            <h2 className="text-xl font-semibold text-white">Agenda</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => shiftDate(-1)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">Anterior</button>
            <button onClick={goToToday} className="rounded-lg border border-cyan-600/70 px-3 py-2 text-sm text-cyan-300 hover:bg-cyan-900/20">Hoy</button>
            <button onClick={() => shiftDate(1)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">Siguiente</button>
            <input
              type="date"
              value={toInputDate(selectedDate)}
              onChange={(event) => {
                const parsed = parseDate(event.target.value);
                if (parsed) setSelectedDate(startOfDay(parsed));
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200"
            />
            {views.map((item) => (
              <button key={item} onClick={() => setView(item)} className={`rounded-full px-3 py-2 text-sm ${view === item ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"}`}>{item}</button>
            ))}
          </div>
        </div>
      </header>

      <main className="p-6 lg:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold text-white">Vista {view}</h3>
              <p className="text-sm text-slate-400">{selectedDateLabel}</p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-3 py-2">
                <p className="text-xs text-cyan-300">Visitas del día</p>
                <p className="text-xl font-semibold text-white">{dailyAppointments.length}</p>
              </div>
              <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 px-3 py-2">
                <p className="text-xs text-violet-300">Visitas de la semana</p>
                <p className="text-xl font-semibold text-white">{weeklyAppointmentCount}</p>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2">
                <p className="text-xs text-amber-300">Visitas del mes</p>
                <p className="text-xl font-semibold text-white">{monthlyAppointmentCount}</p>
              </div>
            </div>

            {view === "Mensual" ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold capitalize text-slate-300">{formatMonthLabel(selectedDate)}</p>
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-[0.06em] text-slate-500">
                  {['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'].map((label) => (
                    <div key={label}>{label}</div>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-7 gap-2">
                  {monthDays.map((day) => {
                    const key = dayKey(day);
                    const items = appointmentsByDay[key] || [];
                    const isCurrentMonth = day.getMonth() === selectedDate.getMonth();
                    const isSelected = key === dayKey(selectedDate);

                    return (
                      <button
                        key={key}
                        onClick={() => {
                          setSelectedDate(day);
                          setView("Diario");
                        }}
                        className={`min-h-24 rounded-xl border p-2 text-left transition ${
                          isSelected
                            ? "border-cyan-500/50 bg-cyan-500/10"
                            : "border-slate-800 bg-slate-950/70 hover:bg-slate-800/70"
                        } ${isCurrentMonth ? "text-slate-200" : "text-slate-600"}`}
                      >
                        <p className="text-xs font-semibold">{day.getDate()}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{items.length} visita{items.length === 1 ? "" : "s"}</p>
                        <div className="mt-1 space-y-1">
                          {items.slice(0, 2).map((item) => (
                            <p key={item.id} className="truncate rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-200">
                              {item.time} · {item.expedienteId || item.title}
                            </p>
                          ))}
                          {items.length > 2 ? (
                            <p className="text-[10px] text-cyan-300">+{items.length - 2} más</p>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {view === "Semanal" ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold capitalize text-slate-300">Semana: {weekRangeLabel}</p>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
                {weekDays.map((day) => {
                  const key = dayKey(day);
                  const items = appointmentsByDay[key] || [];
                  return (
                    <div key={key} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-slate-400">{formatDayHeader(day)}</p>
                      <div className="mt-2 space-y-2">
                        {items.length ? items.map((item) => renderVisitCard(item)) : (
                          <p className="rounded-lg border border-dashed border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-500">
                            Sin visitas.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>
            ) : null}

            {view === "Diario" ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm font-semibold text-slate-300">Todas las visitas del día</p>
                {dailyAppointments.length ? dailyAppointments.map((item) => renderVisitCard(item)) : (
                  <p className="rounded-xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-4 text-sm text-slate-500">
                    No hay visitas para el día seleccionado.
                  </p>
                )}
              </div>
            ) : null}

            <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <p className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-2 text-xs text-sky-200">Estado: Asignado</p>
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-xs text-amber-200">Estado: En camino</p>
              <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2 text-xs text-emerald-200">Estado: Cerrado</p>
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-200">Prioridad alta</p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">Asignación rápida</h3>
            <div className="mt-4 space-y-3">
              {appointments.map((appointment) => (
                <div key={appointment.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="font-semibold text-white">{appointment.title}</p>
                  <p className="mt-1 text-sm text-slate-400">{appointment.date} · {appointment.time}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {operarios.map((operario) => (
                      <button key={operario.id} onClick={() => assignOperarioToAppointment(appointment.id, operario.id)} className="rounded-full bg-slate-800 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700">{operario.name}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </ErpShell>
  );
}
