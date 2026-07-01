"use client";

import { useMemo, useState } from "react";
import { ErpShell } from "../components/ErpShell";
import { useErp } from "../providers";

const views = ["Diario", "Semanal", "Mensual"] as const;

type View = (typeof views)[number];

export default function AgendaPage() {
  const [view, setView] = useState<View>("Diario");
  const { appointments, operarios, clients, moveAppointment, assignOperarioToAppointment } = useErp();

  const groupedAppointments = useMemo(() => {
    return appointments.reduce<Record<string, typeof appointments>>((acc, appointment) => {
      acc[appointment.date] = acc[appointment.date] ? [...acc[appointment.date], appointment] : [appointment];
      return acc;
    }, {});
  }, [appointments]);

  const handleMoveAppointment = (id: string) => {
    moveAppointment(id, "2026-07-03");
  };

  return (
    <ErpShell>
      <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-400">Planificación</p>
            <h2 className="text-xl font-semibold text-white">Agenda</h2>
          </div>
          <div className="flex gap-2">
            {views.map((item) => (
              <button key={item} onClick={() => setView(item)} className={`rounded-full px-3 py-2 text-sm ${view === item ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"}`}>{item}</button>
            ))}
          </div>
        </div>
      </header>

      <main className="p-6 lg:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">Vista {view}</h3>
            <div className="mt-4 space-y-3">
              {Object.entries(groupedAppointments).map(([date, items]) => (
                <div key={date} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-sm text-slate-400">{date}</p>
                  {items.map((appointment) => {
                    const client = clients.find((item) => item.id === appointment.clientId);
                    const operario = operarios.find((item) => item.id === appointment.operarioId);
                    return (
                      <div key={appointment.id} className="mt-3 rounded-xl border border-slate-800 bg-slate-900 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-white">{appointment.title}</p>
                            <p className="text-sm text-slate-400">{appointment.time} · {client?.name || "Sin cliente"}</p>
                          </div>
                          <button onClick={() => handleMoveAppointment(appointment.id)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">Mover</button>
                        </div>
                        <p className="mt-2 text-sm text-cyan-300">Operario: {operario?.name || "Sin asignar"}</p>
                      </div>
                    );
                  })}
                </div>
              ))}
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
