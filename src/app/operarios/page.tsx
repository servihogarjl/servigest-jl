"use client";

import { useState } from "react";
import { ErpShell } from "../components/ErpShell";
import { useErp } from "../providers";

export default function OperariosPage() {
  const { operarios, updateOperario } = useErp();
  const [activeOperario, setActiveOperario] = useState(operarios[0]);
  const [form, setForm] = useState({
    name: activeOperario.name,
    specialty: activeOperario.specialty,
    availability: activeOperario.availability,
    phone: activeOperario.phone,
    email: activeOperario.email,
    notes: activeOperario.notes,
  });

  const saveOperario = () => {
    const updated = { ...activeOperario, ...form };
    updateOperario(updated);
    setActiveOperario(updated);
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
              <p className="text-sm text-slate-400">Calendario</p>
              <div className="mt-3 grid grid-cols-7 gap-2 text-center text-xs text-slate-400">
                {['L','M','X','J','V','S','D'].map((day) => <div key={day}>{day}</div>)}
                {Array.from({ length: 14 }).map((_, index) => (
                  <div key={index} className="rounded-lg bg-slate-900 px-2 py-3 text-slate-300">{index + 1}</div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </ErpShell>
  );
}
