type ExpedienteHistorialProps = {
  timeline: {
    id: string;
    description: string;
    date: string;
    time: string;
    user: string;
  }[];
};

export function ExpedienteHistorial({ timeline }: ExpedienteHistorialProps) {
  return (
    <section>
      <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
        <h4 className="text-base font-semibold text-white">Cronología del expediente</h4>
        <p className="mt-1 text-xs text-slate-400">
          Registro automático de acciones, más reciente primero.
        </p>

        <div className="mt-4 space-y-2">
          {timeline.map((entry) => (
            <div key={entry.id} className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
              <p className="text-sm text-slate-200">{entry.description}</p>
              <p className="mt-1 text-xs text-slate-500">
                {entry.date} · {entry.time} · {entry.user}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}