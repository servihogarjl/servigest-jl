"use client";

import { useEffect, useMemo, useState } from "react";
import { ErpShell } from "../components/ErpShell";

type ClienteRecord = {
  id: string;
  name: string;
  company?: string | null;
  address?: string | null;
  postalCode?: string | null;
  city?: string | null;
  province?: string | null;
  phone1?: string | null;
  phone2?: string | null;
  email?: string | null;
  notes?: string | null;
  expedientes?: Array<{ id: string; state: string; visitDate: string; insured: string; oficio: string }>;
};

const emptyForm = {
  name: "",
  company: "",
  dniNif: "",
  address: "",
  postalCode: "",
  city: "",
  province: "",
  phone1: "",
  phone2: "",
  email: "",
  notes: "",
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState<ClienteRecord[]>([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchClientes = async () => {
    const response = await fetch("/api/clientes");
    const data = await response.json();
    setClientes(data);
  };

  useEffect(() => {
    void fetchClientes();
  }, []);

  const filteredClients = useMemo(() => {
    const query = search.toLowerCase();
    return clientes.filter((cliente) =>
      [cliente.name, cliente.phone1, cliente.address, cliente.city, cliente.email]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [clientes, search]);

  const selectedClient = useMemo(() => clientes.find((cliente) => cliente.id === selectedId) ?? null, [clientes, selectedId]);

  const resetForm = () => {
    setForm(emptyForm);
    setSelectedId(null);
    setIsEditing(false);
  };

  const handleSubmit = async () => {
    if (!form.name) return;

    setLoading(true);
    if (selectedClient) {
      const response = await fetch(`/api/clientes/${selectedClient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          company: form.company,
          address: form.address,
          postalCode: form.postalCode,
          city: form.city,
          province: form.province,
          phone1: form.phone1,
          phone2: form.phone2,
          email: form.email,
          notes: form.notes,
        }),
      });
      if (response.ok) {
        await fetchClientes();
      }
    } else {
      const response = await fetch("/api/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          company: form.company,
          address: form.address,
          postalCode: form.postalCode,
          city: form.city,
          province: form.province,
          phone1: form.phone1,
          phone2: form.phone2,
          email: form.email,
          notes: form.notes,
        }),
      });
      if (response.ok) {
        await fetchClientes();
      }
    }
    setLoading(false);
    resetForm();
  };

  const startEditing = (cliente: ClienteRecord) => {
    setSelectedId(cliente.id);
    setIsEditing(true);
    setForm({
      name: cliente.name,
      company: cliente.company ?? "",
      dniNif: "",
      address: cliente.address ?? "",
      postalCode: cliente.postalCode ?? "",
      city: cliente.city ?? "",
      province: cliente.province ?? "",
      phone1: cliente.phone1 ?? "",
      phone2: cliente.phone2 ?? "",
      email: cliente.email ?? "",
      notes: cliente.notes ?? "",
    });
  };

  return (
    <ErpShell>
      <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-400">Módulo funcional</p>
            <h2 className="text-xl font-semibold text-white">Clientes</h2>
          </div>
          <div className="flex items-center gap-3">
            <label className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-400">
              <span className="mr-2">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre, teléfono o dirección" className="bg-transparent outline-none" />
            </label>
          </div>
        </div>
      </header>

      <main className="p-6 lg:p-8">
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-white">{selectedClient ? "Editar cliente" : "Nuevo cliente"}</h3>
              {selectedClient ? (
                <button onClick={resetForm} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">Cancelar</button>
              ) : null}
            </div>

            <div className="mt-4 space-y-3">
              <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Nombre" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <input value={form.dniNif} onChange={(event) => setForm((current) => ({ ...current, dniNif: event.target.value }))} placeholder="DNI/NIF" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <div className="grid gap-3 md:grid-cols-2">
                <input value={form.phone1} onChange={(event) => setForm((current) => ({ ...current, phone1: event.target.value }))} placeholder="Teléfono 1" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                <input value={form.phone2} onChange={(event) => setForm((current) => ({ ...current, phone2: event.target.value }))} placeholder="Teléfono 2" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="Email" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <input value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} placeholder="Dirección" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <div className="grid gap-3 md:grid-cols-2">
                <input value={form.postalCode} onChange={(event) => setForm((current) => ({ ...current, postalCode: event.target.value }))} placeholder="Código postal" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                <input value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} placeholder="Población" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <input value={form.province} onChange={(event) => setForm((current) => ({ ...current, province: event.target.value }))} placeholder="Provincia" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <textarea value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Observaciones" rows={4} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button onClick={handleSubmit} disabled={loading} className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70">{loading ? "Guardando..." : selectedClient ? "Actualizar cliente" : "Guardar cliente"}</button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">Listado de clientes</h3>
            <div className="mt-4 space-y-3">
              {filteredClients.map((cliente) => (
                <div key={cliente.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{cliente.name}</p>
                      <p className="text-sm text-slate-400">{cliente.phone1 || "Sin teléfono"}</p>
                      <p className="mt-1 text-sm text-slate-400">{cliente.address || "Sin dirección"}</p>
                    </div>
                    <button onClick={() => startEditing(cliente)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">Editar</button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">{cliente.expedientes?.length ?? 0} expedientes</span>
                    <span className="text-sm text-slate-400">{cliente.city || "Sin población"}</span>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Historial de expedientes</p>
                    <ul className="mt-2 space-y-1 text-sm text-slate-300">
                      {cliente.expedientes?.length ? cliente.expedientes.map((expediente) => (
                        <li key={expediente.id} className="rounded-lg bg-slate-900 px-3 py-2">{expediente.id} · {expediente.state} · {expediente.visitDate || "Sin fecha"}</li>
                      )) : <li className="rounded-lg bg-slate-900 px-3 py-2 text-slate-400">Sin expedientes asociados</li>}
                    </ul>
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
