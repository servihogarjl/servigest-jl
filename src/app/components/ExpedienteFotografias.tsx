type ExpedienteFotografiasProps = {
  photoCategories: any[];
  photosByCategory: any;
  photosLoading: boolean;
  expandedPhoto: any;
  handleAddPhotos: any;
  handleDeletePhoto: any;
  setExpandedPhoto: any;
  formatDate: any;
  formatTime: any;
};

export function ExpedienteFotografias({
  photoCategories,
  photosByCategory,
  photosLoading,
  expandedPhoto,
  handleAddPhotos,
  handleDeletePhoto,
  setExpandedPhoto,
  formatDate,
  formatTime,
}: ExpedienteFotografiasProps) {
  return (
    <div className="mt-6 space-y-4">


      {photoCategories.map((category) => (
        <section key={category.key} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-semibold text-white">{category.label}</h4>
              <p className="text-sm text-slate-400">{photosByCategory[category.key].length} fotografías</p>
            </div>
            <label className="cursor-pointer rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400">
              Añadir fotografías
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  void handleAddPhotos(category.key, event.target.files);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {photosByCategory[category.key].length
  ? photosByCategory[category.key].map((photo: any) => (
              <article key={photo.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <img src={photo.url} alt={photo.filename} className="h-32 w-full rounded-lg object-cover" />
                <p className="mt-2 truncate text-sm font-medium text-slate-200">{photo.filename}</p>
                <p className="text-xs text-slate-500">{formatDate(new Date(photo.createdAt))} · {formatTime(new Date(photo.createdAt))}</p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={() => setExpandedPhoto(photo)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                  >
                    Ampliar
                  </button>
                  <button
                    onClick={() => void handleDeletePhoto(category.key, photo.id)}
                    className="rounded-lg border border-rose-700/70 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/20"
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            )) : (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/70 px-3 py-6 text-center text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
                {photosLoading ? "Cargando fotografías..." : "Sin fotografías en esta categoría."}
              </div>
            )}
          </div>
        </section>
      ))}

      {expandedPhoto ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-2xl shadow-slate-950/70">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="truncate text-sm font-semibold text-white">{expandedPhoto.filename}</p>
                <p className="text-xs text-slate-400">{formatDate(new Date(expandedPhoto.createdAt))} · {formatTime(new Date(expandedPhoto.createdAt))}</p>
              </div>
              <button
                onClick={() => setExpandedPhoto(null)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cerrar
              </button>
            </div>
            <img src={expandedPhoto.url} alt={expandedPhoto.filename} className="max-h-[75vh] w-full rounded-xl object-contain" />
          </div>
        </div>
      ) : null}


    </div>
  );
}
