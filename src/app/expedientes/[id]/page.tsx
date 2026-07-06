"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import type { Expediente } from "../../erp-data";
import { useErp } from "../../providers";

type TimelineEntry = {
  id: string;
  description: string;
  date: string;
  time: string;
  user: string;
};

type LocalActuacion = {
  id: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  operario: string;
  trabajoRealizado: string;
  materialUtilizado: string;
  estadoActuacion: "Pendiente" | "En curso" | "Finalizada";
  observaciones: string;
};

type PhotoCategory = "antes" | "durante" | "despues" | "facturas" | "documentacion" | "firma";

type LocalPhoto = {
  id: string;
  expedienteId: string;
  categoria: PhotoCategory;
  filename: string;
  url: string;
  createdAt: string;
};

type LocalAttachment = {
  id: string;
  filename: string;
  createdAt: string;
};

const photoCategories: Array<{ key: PhotoCategory; label: string }> = [
  { key: "antes", label: "Antes" },
  { key: "durante", label: "Durante reparación" },
  { key: "despues", label: "Después" },
  { key: "facturas", label: "Facturas" },
  { key: "documentacion", label: "Documentación" },
  { key: "firma", label: "Firma cliente" },
];

const APP_USER = "Juan López";

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(value);

const formatTime = (value: Date) =>
  new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);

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

const tabs = ["Resumen", "Actuaciones", "Fotografías", "Documentos", "Historial"];

const getStateBadgeClass = (state: string) => {
  if (state === "Cerrado") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  if (state === "Pendiente autorización") return "border-rose-500/30 bg-rose-500/10 text-rose-300";
  if (state === "Pendiente presupuesto") return "border-violet-500/30 bg-violet-500/10 text-violet-300";
  if (state === "Pendiente fotos") return "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300";
  if (state === "En domicilio") return "border-orange-500/30 bg-orange-500/10 text-orange-300";
  if (state === "En camino") return "border-amber-500/30 bg-amber-500/10 text-amber-300";
  if (state === "Asignado") return "border-cyan-500/30 bg-cyan-500/10 text-cyan-300";
  if (state === "Llamar asegurado") return "border-indigo-500/30 bg-indigo-500/10 text-indigo-300";
  return "border-sky-500/30 bg-sky-500/10 text-sky-300";
};

const getPriorityBadgeClass = (priority?: string) => {
  if (priority === "Alta") return "border-rose-500/30 bg-rose-500/10 text-rose-300";
  if (priority === "Baja") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  return "border-amber-500/30 bg-amber-500/10 text-amber-300";
};

export default function ExpedienteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { expedientes, operarios, updateExpediente, closeExpediente, assignOperarioToExpediente } = useErp();
  const baseExpediente = expedientes.find((item) => {
    const numeroExpediente = Reflect.get(item as object, "numeroExpediente");
    return item.id === id || numeroExpediente === id;
  });
  if (!baseExpediente) {
    notFound();
  }

  const realExpedienteId = baseExpediente.id;

  const [expediente, setExpediente] = useState(baseExpediente);
  const [activeTab, setActiveTab] = useState("Resumen");
  const [isEditing, setIsEditing] = useState(false);
  const [beforeEdit, setBeforeEdit] = useState<Expediente | null>(null);
  const [showActuacionForm, setShowActuacionForm] = useState(false);
  const [editingActuacionId, setEditingActuacionId] = useState<string | null>(null);
  const [newActuacion, setNewActuacion] = useState({
    fecha: "",
    horaInicio: "",
    horaFin: "",
    operario: operarios[0]?.name ?? "",
    trabajoRealizado: "",
    materialUtilizado: "",
    estadoActuacion: "Pendiente" as LocalActuacion["estadoActuacion"],
    observaciones: "",
  });
  const [actuaciones, setActuaciones] = useState<LocalActuacion[]>(
    (baseExpediente.actuaciones || []).map((actuacion, index) => ({
      id: `legacy-${index}`,
      fecha: actuacion.fecha,
      horaInicio: actuacion.hora,
      horaFin: "",
      operario: actuacion.usuario,
      trabajoRealizado: actuacion.descripcion,
      materialUtilizado: "",
      estadoActuacion: "Finalizada",
      observaciones: "",
    }))
  );
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [photosByCategory, setPhotosByCategory] = useState<Record<PhotoCategory, LocalPhoto[]>>({
    antes: [],
    durante: [],
    despues: [],
    facturas: [],
    documentacion: [],
    firma: [],
  });
  const [expandedPhoto, setExpandedPhoto] = useState<LocalPhoto | null>(null);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [reportGeneratedAtLocal, setReportGeneratedAtLocal] = useState<string | null>(null);
  const [budgetGeneratedAtLocal, setBudgetGeneratedAtLocal] = useState<string | null>(null);
  const [invoiceGeneratedAtLocal, setInvoiceGeneratedAtLocal] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<LocalAttachment[]>([]);
  const [showAttachmentList, setShowAttachmentList] = useState(false);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const now = new Date();
    setTimeline([
      {
        id: `${Date.now()}-opened`,
        description: "Se abre el expediente.",
        date: formatDate(now),
        time: formatTime(now),
        user: APP_USER,
      },
    ]);
  }, []);

  useEffect(() => {
    const loadPhotos = async () => {
    if (!realExpedienteId) {
    return;
}
        

      setPhotosLoading(true);
      try {
       const response = await fetch(
    
    `/api/fotografias?expedienteId=${encodeURIComponent(realExpedienteId)}`
);
const payload = await response.json();

        if (!response.ok || !payload.success || !Array.isArray(payload.fotografias)) {
          return;
        }

        const nextPhotos: Record<PhotoCategory, LocalPhoto[]> = {
          antes: [],
          durante: [],
          despues: [],
          facturas: [],
          documentacion: [],
          firma: [],
        };

        for (const item of payload.fotografias as Array<Omit<LocalPhoto, "categoria"> & { categoria: string }>) {
          if (!photoCategories.some((category) => category.key === item.categoria)) {
            continue;
          }

          const category = item.categoria as PhotoCategory;
          nextPhotos[category].push({
            id: item.id,
            expedienteId: item.expedienteId,
            categoria: category,
            filename: item.filename,
            url: item.url,
            createdAt: item.createdAt,
          });
        }

        setPhotosByCategory(nextPhotos);
      } finally {
        setPhotosLoading(false);
      }
    };

    void loadPhotos();
  }, [realExpedienteId]);

  const handleSummaryChange = (field: keyof Expediente, value: string) => {
    setExpediente((current) => ({ ...current, [field]: value } as Expediente));
  };

  const addTimelineEntry = (description: string, user = APP_USER) => {
    const now = new Date();
    setTimeline((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        description,
        date: formatDate(now),
        time: formatTime(now),
        user,
      },
      ...current,
    ]);
  };

  const resetActuacionForm = () => {
    setNewActuacion({
      fecha: "",
      horaInicio: "",
      horaFin: "",
      operario: operarios[0]?.name ?? "",
      trabajoRealizado: "",
      materialUtilizado: "",
      estadoActuacion: "Pendiente",
      observaciones: "",
    });
    setEditingActuacionId(null);
  };

  const syncActuaciones = (nextActuaciones: LocalActuacion[]) => {
    const nextExpediente = {
      ...expediente,
      actuaciones: nextActuaciones.map((actuacion) => ({
        fecha: actuacion.fecha,
        hora: actuacion.horaInicio,
        usuario: actuacion.operario,
        descripcion: actuacion.trabajoRealizado,
      })),
    };

    setActuaciones(nextActuaciones);
    setExpediente(nextExpediente);
    updateExpediente(nextExpediente);
  };

  const handleSaveChanges = () => {
    const source = beforeEdit ?? expediente;

    if (source.state !== expediente.state) {
      addTimelineEntry(`Estado cambiado a ${expediente.state}.`);
    }
    if (source.operario !== expediente.operario) {
      addTimelineEntry("Operario asignado.");
    }
    if (source.visitDate !== expediente.visitDate) {
      addTimelineEntry("Fecha de visita modificada.");
    }
    if ((source.notes || "") !== (expediente.notes || "")) {
      addTimelineEntry("Observaciones modificadas.");
    }

    updateExpediente(expediente);
    setIsEditing(false);
    setBeforeEdit(null);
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
    alert("BOTÓN GUARDAR PULSADO");
    if (!newActuacion.horaInicio || !newActuacion.operario) {
      return;
    }

    const nuevaActuacion: LocalActuacion = {
      id: editingActuacionId ?? crypto.randomUUID(),
      fecha: newActuacion.fecha,
      horaInicio: newActuacion.horaInicio,
      horaFin: newActuacion.horaFin,
      operario: newActuacion.operario,
      trabajoRealizado: newActuacion.trabajoRealizado,
      materialUtilizado: newActuacion.materialUtilizado,
      estadoActuacion: newActuacion.estadoActuacion,
      observaciones: newActuacion.observaciones,
    };

    const nextActuaciones = editingActuacionId
      ? actuaciones.map((item) => (item.id === editingActuacionId ? nuevaActuacion : item))
      : [nuevaActuacion, ...actuaciones];

    const nextExpediente = {
      ...expediente,
      actuaciones: nextActuaciones.map((actuacion) => ({
        fecha: actuacion.fecha,
        hora: actuacion.horaInicio,
        usuario: actuacion.operario,
        descripcion: actuacion.trabajoRealizado,
      })),
    };

    setActuaciones(nextActuaciones);
    setExpediente(nextExpediente);
    updateExpediente(nextExpediente);

    if (editingActuacionId) {
      addTimelineEntry("Actuación modificada.");
    } else {
      addTimelineEntry("Actuación añadida.");
    }

    resetActuacionForm();
    setShowActuacionForm(false);
  };

  const handleEditActuacion = (actuacion: LocalActuacion) => {
    setEditingActuacionId(actuacion.id);
    setNewActuacion({
      fecha: actuacion.fecha,
      horaInicio: actuacion.horaInicio,
      horaFin: actuacion.horaFin,
      operario: actuacion.operario,
      trabajoRealizado: actuacion.trabajoRealizado,
      materialUtilizado: actuacion.materialUtilizado,
      estadoActuacion: actuacion.estadoActuacion,
      observaciones: actuacion.observaciones,
    });
    setShowActuacionForm(true);
  };

  const handleDuplicateActuacion = (actuacion: LocalActuacion) => {
    const duplicated: LocalActuacion = {
      ...actuacion,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };
    syncActuaciones([duplicated, ...actuaciones]);
    addTimelineEntry("Actuación duplicada.");
  };

  const handleDeleteActuacion = (actuacionId: string) => {
    const confirmed = window.confirm("¿Eliminar actuación? Esta acción no se puede deshacer.");
    if (!confirmed) return;

    syncActuaciones(actuaciones.filter((item) => item.id !== actuacionId));
    if (editingActuacionId === actuacionId) {
      resetActuacionForm();
      setShowActuacionForm(false);
    }
    addTimelineEntry("Actuación eliminada.");
  };

  const getEstadoBadgeClass = (estado: LocalActuacion["estadoActuacion"]) => {
    if (estado === "Finalizada") return "bg-emerald-500/10 text-emerald-300";
    if (estado === "En curso") return "bg-amber-500/10 text-amber-300";
    return "bg-slate-700/60 text-slate-200";
  };

  const handleAddPhotos = async (category: PhotoCategory, files: FileList | null) => {
    if (!files?.length || !realExpedienteId) return;

    setPhotosLoading(true);
    try {
      const uploads = Array.from(files).map(async (file) => {
        const formData = new FormData();
        formData.set("expedienteId", realExpedienteId);
        formData.append("categoria", category);
        formData.append("file", file);

        const response = await fetch("/api/fotografias", {
          method: "POST",
          body: formData,
        });

        const payload = await response.json();
        if (!response.ok || !payload.success || !payload.fotografia) {
          throw new Error("Error al subir fotografía");
        }

        return payload.fotografia as LocalPhoto;
      });

      const uploaded = await Promise.all(uploads);
      setPhotosByCategory((current) => ({
        ...current,
        [category]: [...uploaded, ...current[category]],
      }));
    } catch {
      window.alert("No se pudieron subir una o más fotografías.");
    } finally {
      setPhotosLoading(false);
    }
  };

  const handleDeletePhoto = async (category: PhotoCategory, photoId: string) => {
    const confirmed = window.confirm("¿Eliminar fotografía?");
    if (!confirmed) return;

    const response = await fetch(`/api/fotografias/${photoId}`, { method: "DELETE" });
    if (!response.ok) {
      window.alert("No se pudo eliminar la fotografía.");
      return;
    }

    setPhotosByCategory((current) => ({
      ...current,
      [category]: current[category].filter((item) => item.id !== photoId),
    }));
    setExpandedPhoto((current) => (current?.id === photoId ? null : current));
  };

  const markBudgetCreated = () => {
    setExpediente((current) => ({ ...current, presupuesto: "Creado" }));
  };

  const markReportGenerated = () => {
    setExpediente((current) => ({ ...current, informes: "Generado" }));
  };

  const markInvoiceCreated = () => {
    setExpediente((current) => ({ ...current, facturacion: "Creada" }));
  };

  const getNowLabel = () => {
    const now = new Date();
    return `${formatDate(now)} ${formatTime(now)}`;
  };

  const handleCreateBudget = () => {
    markBudgetCreated();
    setBudgetGeneratedAtLocal(getNowLabel());
  };

  const handleCreateInvoice = () => {
    markInvoiceCreated();
    setInvoiceGeneratedAtLocal(getNowLabel());
  };

  const handlePrintIntervention = () => {
    openPrintableReport(true);
  };

  const handleOpenAttachmentPicker = () => {
    attachmentInputRef.current?.click();
  };

  const handleAttachmentSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files ? Array.from(event.target.files) : [];
    if (!selectedFiles.length) {
      return;
    }

    const nowLabel = getNowLabel();
    const newItems = selectedFiles.map((file) => ({
      id: crypto.randomUUID(),
      filename: file.name,
      createdAt: nowLabel,
    }));

    setAttachments((current) => [...newItems, ...current]);
    setShowAttachmentList(true);
    event.currentTarget.value = "";
  };

  const sanitizePhone = (value?: string) => (value || "").replace(/[^\d+]/g, "");
  const whatsappUrl = sanitizePhone(expediente.phone) ? `https://wa.me/${sanitizePhone(expediente.phone).replace(/^\+/, "")}` : "";
  const callUrl = sanitizePhone(expediente.phone) ? `tel:${sanitizePhone(expediente.phone)}` : "";
  const mapsQuery = [expediente.address, expediente.city, expediente.province].filter(Boolean).join(", ");
  const mapsUrl = mapsQuery ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}` : "";
  const informeGenerado = expediente.informes === "Generado";
  const presupuestoGenerado = expediente.presupuesto === "Creado";
  const facturaGenerada = expediente.facturacion === "Creada";
  const reportGeneratedAt = Reflect.get(expediente as object, "reportGeneratedAt");
  const reportGeneratedAtLabel = reportGeneratedAtLocal || (typeof reportGeneratedAt === "string" && reportGeneratedAt ? reportGeneratedAt : "Sin fecha");
  const presupuestoFecha = budgetGeneratedAtLocal || "Sin fecha";
  const facturaFecha = invoiceGeneratedAtLocal || "Sin fecha";
  const totalPhotos = Object.values(photosByCategory).reduce((acc, item) => acc + item.length, 0);
  const photosStatusLabel = totalPhotos ? `${totalPhotos} cargadas` : "Pendiente";
  const photosDateLabel = totalPhotos
    ? formatDate(new Date(Math.max(...Object.values(photosByCategory).flat().map((photo) => new Date(photo.createdAt).getTime()))))
    : "Sin fecha";
  const attachmentsStatusLabel = attachments.length ? `${attachments.length} adjuntos` : "Pendiente";
  const attachmentsDateLabel = attachments.length ? attachments[0].createdAt : "Sin fecha";
  const getDocStatusClass = (isReady: boolean) =>
    isReady
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : "border-amber-500/30 bg-amber-500/10 text-amber-300";

  const escapeHtml = (value?: string) => {
    if (!value) return "";

    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  };

  const openPrintableReport = (autoPrint: boolean) => {
    const printWindow = window.open("", "_blank", "width=1000,height=800");

    const allPhotos = Object.values(photosByCategory).flat();
    const photoCards = allPhotos.length
      ? allPhotos
          .map((photo) => {
            const normalizedUrl = /^https?:\/\//.test(photo.url)
              ? photo.url
              : `${window.location.origin}${photo.url.startsWith("/") ? "" : "/"}${photo.url}`;

            return `
              <div class="photo-card">
                <img src="${escapeHtml(normalizedUrl)}" alt="${escapeHtml(photo.filename)}" />
                <p>${escapeHtml(photo.filename)}</p>
              </div>
            `;
          })
          .join("")
      : "";

    const legacyPhotoList = !allPhotos.length && Array.isArray(expediente.photos) && expediente.photos.length
      ? `<ul>${expediente.photos.map((photo) => `<li>${escapeHtml(photo)}</li>`).join("")}</ul>`
      : "";

    const actuacionesRows = actuaciones.length
      ? actuaciones
          .map(
            (actuacion) => `
              <tr>
                <td>${escapeHtml(actuacion.fecha || "-")}</td>
                <td>${escapeHtml(actuacion.horaInicio || "-")}</td>
                <td>${escapeHtml(actuacion.operario || "-")}</td>
                <td>${escapeHtml(actuacion.trabajoRealizado || "-")}</td>
                <td>${escapeHtml(actuacion.materialUtilizado || "-")}</td>
                <td>${escapeHtml(actuacion.observaciones || "-")}</td>
              </tr>
            `
          )
          .join("")
      : `<tr><td colspan="6">Sin actuaciones registradas.</td></tr>`;

    const html = `
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Informe de intervención - ${escapeHtml(expediente.id)}</title>
          <style>
            :root {
              color-scheme: light;
              --brand: #005eb8;
              --brand-dark: #0b3d78;
              --brand-soft: #e9f3ff;
              --ink: #0f172a;
              --muted: #475569;
              --line: #d9e2ec;
              --bg-soft: #f8fbff;
            }
            * {
              box-sizing: border-box;
            }
            @page {
              size: A4;
              margin: 12mm 11mm 16mm 11mm;
            }
            body {
              margin: 0;
              font-family: "Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif;
              color: var(--ink);
              background: #f1f5f9;
              line-height: 1.35;
            }
            .sheet {
              max-width: 210mm;
              margin: 18px auto;
              background: #ffffff;
              border: 1px solid var(--line);
              border-radius: 10px;
              padding: 0;
              overflow: hidden;
            }
            .header {
              background: linear-gradient(120deg, var(--brand-dark), var(--brand));
              color: #ffffff;
              padding: 16px 22px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 16px;
            }
            .logo-box {
              display: flex;
              align-items: center;
              gap: 10px;
              min-width: 0;
            }
            .logo-mark {
              width: 34px;
              height: 34px;
              border-radius: 8px;
              background: rgba(255, 255, 255, 0.16);
              border: 1px solid rgba(255, 255, 255, 0.36);
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 800;
              font-size: 14px;
            }
            .logo-text {
              margin: 0;
              font-size: 14px;
              letter-spacing: 0.04em;
              text-transform: uppercase;
              opacity: 0.92;
            }
            .title {
              margin: 2px 0 0;
              font-size: 34px;
              line-height: 1.05;
              font-weight: 800;
              letter-spacing: 0.01em;
            }
            .header-meta {
              text-align: right;
              font-size: 12px;
              opacity: 0.95;
            }
            .exp-number {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              margin-top: 6px;
              padding: 5px 10px;
              border-radius: 999px;
              background: rgba(255, 255, 255, 0.18);
              border: 1px solid rgba(255, 255, 255, 0.38);
              font-size: 13px;
              font-weight: 700;
              letter-spacing: 0.03em;
            }
            .content {
              padding: 16px 22px 12px;
            }
            .data-grid {
              margin-top: 2px;
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 8px 12px;
            }
            .data-item {
              border: 1px solid var(--line);
              border-radius: 8px;
              background: var(--bg-soft);
              padding: 7px 10px;
              min-height: 54px;
              page-break-inside: avoid;
            }
            .label {
              margin: 0;
              color: var(--muted);
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 0.07em;
              font-weight: 700;
            }
            .value {
              margin: 4px 0 0;
              color: var(--ink);
              font-size: 14px;
              font-weight: 600;
              word-break: break-word;
            }
            .section {
              margin-top: 16px;
              page-break-inside: avoid;
            }
            .section h2 {
              margin: 0 0 8px;
              font-size: 16px;
              color: var(--brand-dark);
              border-left: 4px solid var(--brand);
              padding-left: 10px;
              letter-spacing: 0.01em;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 12px;
              table-layout: fixed;
              border-radius: 8px;
              overflow: hidden;
            }
            th,
            td {
              border: 1px solid var(--line);
              padding: 7px;
              text-align: left;
              vertical-align: top;
              word-break: break-word;
            }
            th {
              background: #eaf2fb;
              color: #0b3d78;
              font-weight: 700;
              font-size: 11px;
            }
            tbody tr:nth-child(even) {
              background: #f8fbff;
            }
            .photos {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 8px;
            }
            .photo-card {
              border: 1px solid var(--line);
              border-radius: 8px;
              overflow: hidden;
              background: #fff;
              page-break-inside: avoid;
            }
            .photo-card img {
              width: 100%;
              height: 126px;
              object-fit: cover;
              display: block;
              background: #e2e8f0;
            }
            .photo-card p {
              margin: 0;
              padding: 6px 8px;
              font-size: 11px;
              color: #334155;
            }
            .notes-box {
              border: 1px solid var(--line);
              border-radius: 8px;
              background: var(--brand-soft);
              min-height: 128px;
              padding: 12px;
              font-size: 12px;
              color: #1e293b;
              white-space: pre-wrap;
              word-break: break-word;
            }
            .signatures {
              margin-top: 18px;
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 14px;
              page-break-inside: avoid;
            }
            .signature-box {
              border: 1px solid var(--line);
              border-radius: 8px;
              padding: 10px;
              min-height: 92px;
              background: #fff;
            }
            .signature-line {
              margin-top: 48px;
              border-top: 1px solid #94a3b8;
              padding-top: 5px;
              font-size: 11px;
              color: #475569;
              text-align: center;
            }
            .footer {
              margin-top: 16px;
              padding: 10px 0 0;
              border-top: 1px solid var(--line);
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 12px;
              font-size: 12px;
              color: var(--muted);
            }
            .footer strong {
              color: #0b3d78;
            }
            .page-number::after {
              content: counter(page);
            }
            .page-break-before {
              break-before: page;
            }
            @media screen and (max-width: 960px) {
              .data-grid,
              .signatures,
              .photos {
                grid-template-columns: 1fr;
              }
              .header {
                flex-direction: column;
                align-items: flex-start;
              }
              .header-meta {
                text-align: left;
              }
            }
            @media print {
              body {
                background: #fff;
              }
              .sheet {
                margin: 0;
                border: none;
                border-radius: 0;
                box-shadow: none;
              }
              .photos {
                grid-template-columns: repeat(3, minmax(0, 1fr));
              }
              .section,
              .photo-card,
              .signature-box,
              .data-item {
                break-inside: avoid;
                page-break-inside: avoid;
              }
            }
          </style>
        </head>
        <body>
          <main class="sheet">
            <header class="header">
              <div class="logo-box">
                <div class="logo-mark">SJ</div>
                <div>
                  <p class="logo-text">ServiGest JL</p>
                  <h1 class="title">Informe de intervención</h1>
                  <div class="exp-number">Nº expediente: ${escapeHtml(expediente.id)}</div>
                </div>
              </div>
              <div class="header-meta">
                <div>${escapeHtml(expediente.company)}</div>
                <div>${escapeHtml(expediente.state)}</div>
              </div>
            </header>

            <section class="content">
              <section class="data-grid">
                <article class="data-item"><p class="label">Número de expediente</p><p class="value">${escapeHtml(expediente.id)}</p></article>
                <article class="data-item"><p class="label">Compañía</p><p class="value">${escapeHtml(expediente.company)}</p></article>
                <article class="data-item"><p class="label">Asegurado</p><p class="value">${escapeHtml(expediente.insured)}</p></article>
                <article class="data-item"><p class="label">Dirección</p><p class="value">${escapeHtml(expediente.address)}</p></article>
                <article class="data-item"><p class="label">Teléfono</p><p class="value">${escapeHtml(expediente.phone || "Sin teléfono")}</p></article>
                <article class="data-item"><p class="label">Oficio</p><p class="value">${escapeHtml(expediente.oficio)}</p></article>
                <article class="data-item"><p class="label">Operario</p><p class="value">${escapeHtml(expediente.operario || "Sin asignar")}</p></article>
                <article class="data-item"><p class="label">Fecha de visita</p><p class="value">${escapeHtml(expediente.visitDate || "Sin fecha")}</p></article>
                <article class="data-item"><p class="label">Estado</p><p class="value">${escapeHtml(expediente.state)}</p></article>
              </section>

              <section class="section">
                <h2>Actuaciones realizadas</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Operario</th>
                      <th>Actuación</th>
                      <th>Material utilizado</th>
                      <th>Observaciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${actuacionesRows}
                  </tbody>
                </table>
              </section>

              <section class="section page-break-before">
                <h2>Fotografías</h2>
                ${photoCards ? `<div class="photos">${photoCards}</div>` : legacyPhotoList || "<p>Sin fotografías registradas.</p>"}
              </section>

              <section class="section">
                <h2>Observaciones</h2>
                <div class="notes-box">${escapeHtml(expediente.notes || "Sin observaciones registradas.")}</div>
              </section>

              <section class="signatures">
                <article class="signature-box">
                  <p class="label">Firma del técnico</p>
                  <div class="signature-line">ServiGest JL</div>
                </article>
                <article class="signature-box">
                  <p class="label">Firma del cliente</p>
                  <div class="signature-line">Conforme</div>
                </article>
              </section>

              <footer class="footer">
                <span><strong>Fecha de impresión:</strong> ${escapeHtml(formatDate(new Date()))} ${escapeHtml(formatTime(new Date()))}</span>
                <span>Página <span class="page-number"></span></span>
              </footer>
            </section>
          </main>
        </body>
      </html>
    `;

    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();

      if (autoPrint) {
        window.setTimeout(() => {
          printWindow.print();
        }, 300);
      }
      return;
    }

    window.alert("No se pudo abrir la vista imprimible.");
  };

  const handleGenerateReportPdf = () => {
    markReportGenerated();
    const now = new Date();
    setReportGeneratedAtLocal(`${formatDate(now)} ${formatTime(now)}`);
    openPrintableReport(true);
  };

  const handlePreviewReport = () => {
    openPrintableReport(false);
  };

  const handlePrint = () => {
    window.print();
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
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-400">Ficha operativa profesional</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <h3 className="text-2xl font-semibold text-white">{expediente.id}</h3>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStateBadgeClass(expediente.state)}`}>
                        Estado: {expediente.state}
                      </span>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getPriorityBadgeClass(expediente.priority)}`}>
                        Prioridad: {expediente.priority || "Media"}
                      </span>
                    </div>
                    <p className="mt-3 text-lg font-semibold text-white">{expediente.insured}</p>

                    <div className="mt-4 grid gap-2 text-sm text-slate-300 md:grid-cols-2 xl:grid-cols-4">
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                        <p className="text-xs text-slate-500">◈ Compañía</p>
                        <p className="mt-0.5 font-medium text-slate-100">{expediente.company || "Sin compañía"}</p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                        <p className="text-xs text-slate-500">☏ Teléfono</p>
                        <p className="mt-0.5 font-medium text-slate-100">{expediente.phone || "Sin teléfono"}</p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                        <p className="text-xs text-slate-500">◎ Operario</p>
                        <p className="mt-0.5 font-medium text-slate-100">{expediente.operario || "Sin asignar"}</p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                        <p className="text-xs text-slate-500">◷ Fecha de visita</p>
                        <p className="mt-0.5 font-medium text-slate-100">{expediente.visitDate || "Sin fecha"}</p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 md:col-span-2 xl:col-span-4">
                        <p className="text-xs text-slate-500">⌂ Dirección</p>
                        <p className="mt-0.5 font-medium text-slate-100">{expediente.address || "Sin dirección"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full flex-wrap gap-2 xl:w-auto xl:max-w-[360px] xl:justify-end">
                    {callUrl ? (
                      <a
                        href={callUrl}
                        className="rounded-xl border border-sky-700/70 px-3 py-2 text-sm font-semibold text-sky-300 hover:bg-sky-900/20"
                      >
                        ☏ Llamar
                      </a>
                    ) : (
                      <button disabled className="rounded-xl border border-sky-900/60 px-3 py-2 text-sm font-semibold text-sky-900/80">
                        ☏ Llamar
                      </button>
                    )}
                    {whatsappUrl ? (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-emerald-700/70 px-3 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-900/20"
                      >
                        ◉ WhatsApp
                      </a>
                    ) : (
                      <button disabled className="rounded-xl border border-emerald-900/60 px-3 py-2 text-sm font-semibold text-emerald-900/80">
                        ◉ WhatsApp
                      </button>
                    )}
                    {mapsUrl ? (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-amber-700/70 px-3 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-900/20"
                      >
                        ◍ Google Maps
                      </a>
                    ) : (
                      <button disabled className="rounded-xl border border-amber-900/60 px-3 py-2 text-sm font-semibold text-amber-900/80">
                        ◍ Google Maps
                      </button>
                    )}
                    <button
                      onClick={handlePrint}
                      className="rounded-xl border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                    >
                      ◫ Imprimir
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("Resumen");
                        setBeforeEdit({ ...expediente });
                        setIsEditing(true);
                      }}
                      className="rounded-xl border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                    >
                      Editar expediente
                    </button>
                    <button
                      onClick={handleAssignOperario}
                      className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
                    >
                      Asignar operario
                    </button>
                    <button
                      onClick={handleCloseExpediente}
                      className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-500"
                    >
                      Cerrar expediente
                    </button>
                  </div>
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
                    <fieldset disabled={!isEditing} className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Número de expediente</span>
                          <input
                            value={expediente.id}
                            onChange={(event) => handleSummaryChange("id", event.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Compañía</span>
                          <input
                            value={expediente.company}
                            onChange={(event) => handleSummaryChange("company", event.target.value)}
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
                          <span className="mb-1 block text-slate-500">Teléfono</span>
                          <input
                            value={expediente.phone}
                            onChange={(event) => handleSummaryChange("phone", event.target.value)}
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
                          <span className="mb-1 block text-slate-500">Operario</span>
                          <input
                            value={expediente.operario}
                            onChange={(event) => handleSummaryChange("operario", event.target.value)}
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
                          <span className="mb-1 block text-slate-500">Fecha visita</span>
                          <input
                            value={expediente.visitDate}
                            onChange={(event) => handleSummaryChange("visitDate", event.target.value)}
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
                    </fieldset>
                    {isEditing ? (
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => {
                            if (beforeEdit) {
                              setExpediente(beforeEdit);
                            }
                            setBeforeEdit(null);
                            setIsEditing(false);
                          }}
                          className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                        >
                          Cancelar edición
                        </button>
                        <button
                          onClick={handleSaveChanges}
                          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                        >
                          Guardar cambios
                        </button>
                      </div>
                    ) : null}

                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                      <p className="text-sm text-slate-500">Resumen del caso</p>
                      <ul className="mt-3 space-y-2 text-sm text-slate-300">
                        <li>• Nº expediente: {expediente.id}</li>
                        <li>• Compañía: {expediente.company}</li>
                        <li>• Asegurado: {expediente.insured}</li>
                        <li>• Dirección: {expediente.address}</li>
                        <li>• Teléfono: {expediente.phone || "Sin teléfono"}</li>
                        <li>• Oficio: {expediente.oficio}</li>
                        <li>• Operario: {expediente.operario}</li>
                        <li>• Estado: {expediente.state}</li>
                        <li>• Visita: {expediente.visitDate}</li>
                        <li>• Observaciones: {expediente.notes || "Sin observaciones"}</li>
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
                              onChange={(event) => setNewActuacion((current) => ({ ...current, fecha: event.target.value }))}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                            />
                          </label>
                          <label className="text-sm text-slate-300">
                            <span className="mb-1 block text-slate-500">Operario</span>
                            <select
                              value={newActuacion.operario}
                              onChange={(event) => setNewActuacion((current) => ({ ...current, operario: event.target.value }))}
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
                              onChange={(event) => setNewActuacion((current) => ({ ...current, horaInicio: event.target.value }))}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                            />
                          </label>
                          <label className="text-sm text-slate-300">
                            <span className="mb-1 block text-slate-500">Hora fin</span>
                            <input
                              type="time"
                              value={newActuacion.horaFin}
                              onChange={(event) => setNewActuacion((current) => ({ ...current, horaFin: event.target.value }))}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                            />
                          </label>
                        </div>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Estado</span>
                          <select
                            value={newActuacion.estadoActuacion}
                            onChange={(event) => setNewActuacion((current) => ({ ...current, estadoActuacion: event.target.value as LocalActuacion["estadoActuacion"] }))}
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
                            onChange={(event) => setNewActuacion((current) => ({ ...current, trabajoRealizado: event.target.value }))}
                            rows={4}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Material utilizado</span>
                          <textarea
                            value={newActuacion.materialUtilizado}
                            onChange={(event) => setNewActuacion((current) => ({ ...current, materialUtilizado: event.target.value }))}
                            rows={3}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="text-sm text-slate-300">
                          <span className="mb-1 block text-slate-500">Observaciones</span>
                          <textarea
                            value={newActuacion.observaciones}
                            onChange={(event) => setNewActuacion((current) => ({ ...current, observaciones: event.target.value }))}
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
              )}

              {activeTab === "Fotografías" && (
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
                        {photosByCategory[category.key].length ? photosByCategory[category.key].map((photo) => (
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
              )}

              {activeTab === "Documentos" && (
                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <article className="rounded-2xl border border-cyan-500/20 bg-slate-950/70 p-5 shadow-lg shadow-cyan-950/20">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-cyan-300">◫ Presupuesto</p>
                        <p className="mt-1 text-xs text-slate-500">Propuesta económica del servicio</p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getDocStatusClass(presupuestoGenerado)}`}>
                        {presupuestoGenerado ? "Creado" : "Pendiente"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Fecha</p>
                    <p className="text-sm text-slate-200">{presupuestoGenerado ? presupuestoFecha : "Sin fecha"}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={handleCreateBudget}
                        className="rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Crear
                      </button>
                      <button
                        type="button"
                        onClick={handlePreviewReport}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Vista previa
                      </button>
                      <button
                        type="button"
                        onClick={handlePrintIntervention}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Imprimir
                      </button>
                    </div>
                  </article>

                  <article className="rounded-2xl border border-blue-500/20 bg-slate-950/70 p-5 shadow-lg shadow-blue-950/20">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-blue-300">▣ Informe de intervención</p>
                        <p className="mt-1 text-xs text-slate-500">Documento técnico completo</p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getDocStatusClass(informeGenerado)}`}>
                        {informeGenerado ? "Generado" : "Pendiente"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Fecha</p>
                    <p className="text-sm text-slate-200">{informeGenerado ? reportGeneratedAtLabel : "Sin fecha"}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={handleGenerateReportPdf}
                        className="rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Generar
                      </button>
                      <button
                        type="button"
                        onClick={handlePreviewReport}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Vista previa
                      </button>
                      <button
                        type="button"
                        onClick={handlePrintIntervention}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Imprimir
                      </button>
                    </div>
                  </article>

                  <article className="rounded-2xl border border-violet-500/20 bg-slate-950/70 p-5 shadow-lg shadow-violet-950/20">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-violet-300">◧ Factura</p>
                        <p className="mt-1 text-xs text-slate-500">Documento económico final</p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getDocStatusClass(facturaGenerada)}`}>
                        {facturaGenerada ? "Creada" : "Pendiente"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Fecha</p>
                    <p className="text-sm text-slate-200">{facturaGenerada ? facturaFecha : "Sin fecha"}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={handleCreateInvoice}
                        className="rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Crear
                      </button>
                      <button
                        type="button"
                        onClick={handlePreviewReport}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Vista previa
                      </button>
                    </div>
                  </article>

                  <article className="rounded-2xl border border-emerald-500/20 bg-slate-950/70 p-5 shadow-lg shadow-emerald-950/20">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-emerald-300">◍ Fotografías</p>
                        <p className="mt-1 text-xs text-slate-500">Galería visual del expediente</p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getDocStatusClass(totalPhotos > 0)}`}>
                        {photosStatusLabel}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Fecha</p>
                    <p className="text-sm text-slate-200">{photosDateLabel}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab("Fotografías")}
                        className="rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Abrir galería
                      </button>
                    </div>
                  </article>

                  <article className="rounded-2xl border border-amber-500/20 bg-slate-950/70 p-5 shadow-lg shadow-amber-950/20 md:col-span-2 xl:col-span-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-amber-300">◌ Archivos adjuntos</p>
                        <p className="mt-1 text-xs text-slate-500">Recibos, partes y documentos extra</p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getDocStatusClass(attachments.length > 0)}`}>
                        {attachmentsStatusLabel}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Fecha</p>
                    <p className="text-sm text-slate-200">{attachmentsDateLabel}</p>
                    <input
                      ref={attachmentInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleAttachmentSelection}
                    />
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleOpenAttachmentPicker}
                        className="rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Subir archivo
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAttachmentList((current) => !current)}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Ver archivos
                      </button>
                    </div>
                    {showAttachmentList ? (
                      <div className="mt-3 max-h-36 space-y-1 overflow-auto rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                        {attachments.length ? (
                          attachments.map((item) => (
                            <div key={item.id} className="rounded-lg border border-slate-800 bg-slate-950/80 px-2 py-1.5">
                              <p className="truncate text-xs font-medium text-slate-200">{item.filename}</p>
                              <p className="text-[11px] text-slate-500">{item.createdAt}</p>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-500">No hay archivos adjuntos.</p>
                        )}
                      </div>
                    ) : null}
                  </article>
                </div>
              )}

              {activeTab === "Historial" && (
                <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                  <h4 className="text-base font-semibold text-white">Cronología del expediente</h4>
                  <p className="mt-1 text-xs text-slate-400">Registro automático de acciones (más reciente primero)</p>
                  <div className="mt-4 space-y-2">
                    {timeline.map((entry) => (
                      <div key={entry.id} className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
                        <p className="text-sm text-slate-200">{entry.description}</p>
                        <p className="mt-1 text-xs text-slate-500">{entry.date} · {entry.time} · {entry.user}</p>
                      </div>
                    ))}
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
