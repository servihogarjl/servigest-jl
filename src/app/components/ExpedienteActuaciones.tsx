type ExpedienteActuacionesProps = {
  actuaciones: any[];
  editingActuacionId: any;
  showActuacionForm: boolean;
  resetActuacionForm: any;
  setShowActuacionForm: any;
  newActuacion: any;
  setNewActuacion: any;
  operarios: any[];
  addActuacion: any;
  handleEditActuacion: any;
  handleDuplicateActuacion: any;
  handleDeleteActuacion: any;
  getEstadoBadgeClass: any;
};

export function ExpedienteActuaciones({
  actuaciones,
  editingActuacionId,
  showActuacionForm,
  resetActuacionForm,
  setShowActuacionForm,
  newActuacion,
  setNewActuacion,
  operarios,
  addActuacion,
  handleEditActuacion,
  handleDuplicateActuacion,
  handleDeleteActuacion,
  getEstadoBadgeClass,
}: ExpedienteActuacionesProps) {
  return (
   
     <div className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-white">{editingActuacionId ? "Editar actuación" : "Nueva actuación"}</h4>
                      <button
                        onClick={() => {
                          resetActuacionForm();
                          setShowActuacionForm(true);
                        }}
                        className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Nueva actuación
                      </button>
                    </div>
                    {showActuacionForm && (
                      <div className="mt-4 space-y-3">
                        <div className="grid gap-3 md:grid-cols-2">
                          <label className="text-sm text-slate-300">
                            <span className="mb-1 block text-slate-500">Fecha</span>
                            <input
                              type="date"
                              value={newActuacion.fecha}
                              onChange={(event) => setNewActuacion((current: any) => ({ ...(current) , fecha: event.target.value }))}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                            />
                          </label>
                          <label className="text-sm text-slate-300">
                            <span className="mb-1 block text-slate-500">Operario</span>
                            <select
                              value={newActuacion.operario}
                              onChange={(event) => setNewActuacion((current: any) => ({ ...current, operario: event.target.value }))}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                            >
                              {operarios.map((operario) => (
                                <option key={operario.id} value={operario.name}>
                                  {operario.name}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2">
                          <label className="text-sm text-slate-300">
                            <span className="mb-1 block text-slate-500">Hora inicio</span>
                            <input
                              type="time"
                              value={newActuacion.horaInicio}
                              onChange={(event) => setNewActuacion((current: any) => ({ ...current, horaInicio: event.target.value }))}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                            />
                          </label>
                          <label className="text-sm text-slate-300">
                            <span className="mb-1 block text-slate-500">Hora fin</span>
                            <input
                              type="time"
                              value={newActuacion.horaFin}
                              onChange={(event) => setNewActuacion((current: any) => ({ ...current, horaFin: event.target.value }))}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                            />
                          </label>
                        </div>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Estado</span>
                          <select
                            value={newActuacion.estadoActuacion}
                           onChange={(event) => setNewActuacion((current: any) => ({ ...current, estadoActuacion: event.target.value }))}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="En curso">En curso</option>
                            <option value="Finalizada">Finalizada</option>
                          </select>
                        </label>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Trabajo realizado</span>
                          <textarea
                            value={newActuacion.trabajoRealizado}
                            onChange={(event) => setNewActuacion((current: any) => ({ ...current, trabajoRealizado: event.target.value }))}
                            rows={4}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Material utilizado</span>
                          <textarea
                            value={newActuacion.materialUtilizado}
                            onChange={(event) => setNewActuacion((current: any) => ({ ...current, materialUtilizado: event.target.value }))}
                            rows={3}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Observaciones</span>
                          <textarea
                            value={newActuacion.observaciones}
                            onChange={(event) => setNewActuacion((current: any) => ({ ...current, observaciones: event.target.value }))}
                            rows={3}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                          />
                        </label>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={addActuacion}
                            className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
                          >
                            {editingActuacionId ? "Actualizar actuación" : "Guardar actuación"}
                          </button>
                          <button
                            onClick={() => {
                              resetActuacionForm();
                              setShowActuacionForm(false);
                            }}
                            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-white">Listado de actuaciones</h4>
                      <span className="text-sm text-slate-400">Registro local de la ficha</span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {actuaciones.length ? actuaciones.map((actuacion) => (
                        <article key={actuacion.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-400">
                            <span>{actuacion.fecha} · {actuacion.horaInicio || "--:--"} - {actuacion.horaFin || "--:--"}</span>
                            <span className="text-cyan-300">{actuacion.operario}</span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className={`rounded-full px-2.5 py-1 text-xs ${getEstadoBadgeClass(actuacion.estadoActuacion)}`}>{actuacion.estadoActuacion}</span>
                          </div>
                          <p className="mt-2 text-sm text-slate-200"><span className="text-slate-400">Trabajo:</span> {actuacion.trabajoRealizado}</p>
                          <p className="mt-1 text-sm text-slate-300"><span className="text-slate-400">Material:</span> {actuacion.materialUtilizado || "Sin material indicado"}</p>
                          <p className="mt-1 text-sm text-slate-300"><span className="text-slate-400">Observaciones:</span> {actuacion.observaciones || "Sin observaciones"}</p>
                          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
                            <button
                              onClick={() => handleEditActuacion(actuacion)}
                              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                            >
                              Editar actuación
                            </button>
                            <button
                              onClick={() => handleDuplicateActuacion(actuacion)}
                              className="rounded-lg border border-cyan-700/70 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-900/20"
                            >
                              Duplicar actuación
                            </button>
                            <button
                              onClick={() => handleDeleteActuacion(actuacion.id)}
                              className="rounded-lg border border-rose-700/70 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-900/20"
                            >
                              Eliminar actuación
                            </button>
                          </div>
                        </article>
                      )) : <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-400">Sin actuaciones registradas.</div>}
                    </div>
                  </div>
                </div>   
    
  );
}