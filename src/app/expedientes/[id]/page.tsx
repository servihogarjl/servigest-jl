"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { use, useState } from "react";
import type { Expediente } from "../../erp-data";
import { useErp } from "../../providers";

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

const tabs = [
  "Resumen",
  "Actuaciones",
  "Fotografías",
  "Presupuesto",
  "Informes",
  "Facturación",
];

export default function ExpedienteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { expedientes, operarios, updateExpediente, addActuacion: addActuacionToStore, closeExpediente, assignOperarioToExpediente } = useErp();
  const baseExpediente = expedientes.find((item) => item.id === id);

  if (!baseExpediente) {
    notFound();
  }

  const [expediente, setExpediente] = useState(baseExpediente);
  const [activeTab, setActiveTab] = useState("Resumen");
  const [showActuacionForm, setShowActuacionForm] = useState(false);
  const [newActuacion, setNewActuacion] = useState({
    fecha: "",
    hora: "",
    usuario: "",
    descripcion: "",
  });

  const handleSummaryChange = (field: keyof Expediente, value: string) => {
    setExpediente((current) => ({ ...current, [field]: value } as Expediente));
  };

  const handleSaveChanges = () => {
    updateExpediente(expediente);
  };

  const handleCloseExpediente = () => {
    closeExpediente(expediente.id);
    setExpediente((current) => ({ ...current, state: "Cerrado" }));
  };

  const handleAssignOperario = () => {
    const defaultOperario = operarios[0];
    if (defaultOperario) {
      assignOperarioToExpediente(expediente.id, defaultOperario.id);
    }
    setExpediente((current) => ({ ...current, state: "Asignado" }));
  };

  const addActuacion = () => {
    if (!newActuacion.fecha || !newActuacion.hora || !newActuacion.usuario || !newActuacion.descripcion) {
      return;
    }

    const nuevaActuacion = {
      fecha: newActuacion.fecha,
      hora: newActuacion.hora,
      usuario: newActuacion.usuario,
      descripcion: newActuacion.descripcion,
    };

    addActuacionToStore(expediente.id, nuevaActuacion);
    setExpediente((current) => ({
      ...current,
      actuaciones: [...current.actuaciones, nuevaActuacion],
    }));
    setNewActuacion({ fecha: "", hora: "", usuario: "", descripcion: "" });
    setShowActuacionForm(false);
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
            <p className="text-sm font-semibold text-white">Detalle profesional</p>
            <p className="mt-1 text-sm text-slate-400">Gestión completa del expediente.</p>
          </div>
        </aside>

        <div className="flex-1">
          <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4 backdrop-blur">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-400">Ficha operativa profesional</p>
                <h2 className="text-xl font-semibold text-white">{expediente.id}</h2>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/expedientes"
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Volver a expedientes
                </Link>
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
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-sm text-slate-400">Expediente profesional</p>
                  <h3 className="text-2xl font-semibold text-white">{expediente.insured}</h3>
                  <p className="mt-2 text-sm text-slate-400">{expediente.address}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3">
                    <p className="text-sm text-cyan-300">Estado actual</p>
                    <p className="text-lg font-semibold text-white">{expediente.state}</p>
                  </div>
                  <button
                    onClick={handleAssignOperario}
                    className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
                  >
                    Asignar operario
                  </button>
                  <button
                    onClick={handleCloseExpediente}
                    className="rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-500"
                  >
                    Cerrar expediente
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-800 pb-4">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-full px-3 py-2 text-sm transition ${
                      activeTab === tab
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === "Resumen" && (
                <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                  <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Compañía</span>
                        <input
                          value={expediente.company}
                          onChange={(event) => handleSummaryChange("company", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Nº Expediente</span>
                        <input
                          value={expediente.id}
                          onChange={(event) => handleSummaryChange("id", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Asegurado</span>
                        <input
                          value={expediente.insured}
                          onChange={(event) => handleSummaryChange("insured", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Dirección</span>
                        <input
                          value={expediente.address}
                          onChange={(event) => handleSummaryChange("address", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Código postal</span>
                        <input
                          value={expediente.postalCode || ""}
                          onChange={(event) => handleSummaryChange("postalCode", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Población</span>
                        <input
                          value={expediente.city || ""}
                          onChange={(event) => handleSummaryChange("city", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Provincia</span>
                        <input
                          value={expediente.province || ""}
                          onChange={(event) => handleSummaryChange("province", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Teléfono 1</span>
                        <input
                          value={expediente.phone}
                          onChange={(event) => handleSummaryChange("phone", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Teléfono 2</span>
                        <input
                          value={expediente.phone2 || ""}
                          onChange={(event) => handleSummaryChange("phone2", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Email</span>
                        <input
                          value={expediente.email || ""}
                          onChange={(event) => handleSummaryChange("email", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Oficio</span>
                        <select
                          value={expediente.oficio}
                          onChange={(event) => handleSummaryChange("oficio", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        >
                          <option>Fontanería</option>
                          <option>Desatrancos</option>
                          <option>Instalador autorizado de gas</option>
                          <option>Gas traza</option>
                          <option>Calderas</option>
                        </select>
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Operario asignado</span>
                        <input
                          value={expediente.operario}
                          onChange={(event) => handleSummaryChange("operario", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Fecha de visita</span>
                        <input
                          value={expediente.visitDate}
                          onChange={(event) => handleSummaryChange("visitDate", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Estado</span>
                        <select
                          value={expediente.state}
                          onChange={(event) => handleSummaryChange("state", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        >
                          <option>Nuevo</option>
                          <option>Llamar asegurado</option>
                          <option>Asignado</option>
                          <option>En camino</option>
                          <option>En domicilio</option>
                          <option>Pendiente fotos</option>
                          <option>Pendiente presupuesto</option>
                          <option>Pendiente autorización</option>
                          <option>Cerrado</option>
                        </select>
                      </label>
                      <label className="text-sm text-slate-300">
                        <span className="mb-1 block text-slate-500">Prioridad</span>
                        <select
                          value={expediente.priority || "Media"}
                          onChange={(event) => handleSummaryChange("priority", event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        >
                          <option>Baja</option>
                          <option>Media</option>
                          <option>Alta</option>
                        </select>
                      </label>
                    </div>
                    <label className="block text-sm text-slate-300">
                      <span className="mb-1 block text-slate-500">Observaciones</span>
                      <textarea
                        value={expediente.notes || ""}
                        onChange={(event) => handleSummaryChange("notes", event.target.value)}
                        rows={5}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                      />
                    </label>
                    <div className="flex justify-end">
                      <button
                        onClick={handleSaveChanges}
                        className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                      >
                        Guardar cambios
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                      <p className="text-sm text-slate-500">Resumen del caso</p>
                      <ul className="mt-3 space-y-2 text-sm text-slate-300">
                        <li>• Compañía: {expediente.company}</li>
                        <li>• Oficio: {expediente.oficio}</li>
                        <li>• Operario: {expediente.operario}</li>
                        <li>• Visita: {expediente.visitDate}</li>
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                      <p className="text-sm text-emerald-200">Seguimiento</p>
                      <p className="mt-2 text-lg font-semibold text-white">Última actualización hoy</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "Actuaciones" && (
                <div className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-white">Nueva actuación</h4>
                      <button
                        onClick={() => setShowActuacionForm((current) => !current)}
                        className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Nueva actuación
                      </button>
                    </div>
                    {showActuacionForm && (
                      <div className="mt-4 space-y-3">
                        <input
                          value={newActuacion.fecha}
                          onChange={(event) => setNewActuacion((current) => ({ ...current, fecha: event.target.value }))}
                          placeholder="Fecha"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                        <input
                          value={newActuacion.hora}
                          onChange={(event) => setNewActuacion((current) => ({ ...current, hora: event.target.value }))}
                          placeholder="Hora"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                        <input
                          value={newActuacion.usuario}
                          onChange={(event) => setNewActuacion((current) => ({ ...current, usuario: event.target.value }))}
                          placeholder="Usuario"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                        <textarea
                          value={newActuacion.descripcion}
                          onChange={(event) => setNewActuacion((current) => ({ ...current, descripcion: event.target.value }))}
                          rows={4}
                          placeholder="Descripción"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                        />
                        <button
                          onClick={addActuacion}
                          className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
                        >
                          Añadir actuación
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-white">Historial cronológico</h4>
                      <span className="text-sm text-slate-400">Últimas novedades</span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {expediente.actuaciones.map((actuacion, index) => (
                        <div key={`${actuacion.fecha}-${index}`} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                          <div className="flex items-center justify-between text-sm text-slate-400">
                            <span>{actuacion.fecha} · {actuacion.hora}</span>
                            <span className="text-cyan-300">{actuacion.usuario}</span>
                          </div>
                          <p className="mt-2 text-sm text-slate-200">{actuacion.descripcion}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "Fotografías" && (
                <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
                  <p className="text-sm text-slate-400">Galería de imágenes</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                      <div key={item} className="h-32 rounded-2xl border border-dashed border-slate-700 bg-slate-900/70" />
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "Presupuesto" && (
                <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
                  <p className="text-sm text-slate-400">Presupuestos asociados</p>
                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-300">
                    No hay presupuestos cargados todavía.
                  </div>
                </div>
              )}

              {activeTab === "Informes" && (
                <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
                  <p className="text-sm text-slate-400">Informes de la intervención</p>
                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-300">
                    El informe de visita se generará aquí.
                  </div>
                </div>
              )}

              {activeTab === "Facturación" && (
                <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
                  <p className="text-sm text-slate-400">Facturación</p>
                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-300">
                    Próximamente podrá gestionarse el detalle económico del expediente.
                  </div>
                </div>
              )}
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
