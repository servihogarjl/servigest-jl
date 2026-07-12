"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialERPState, type Appointment, type Client, type ERPState, type Expediente, type Operario } from "./erp-data";

const STORAGE_KEY = "servigest-jl-erp-v1";

type ErpContextValue = {
  clients: Client[];
  operarios: Operario[];
  expedientes: Expediente[];
  appointments: Appointment[];
  addClient: (client: {
    name: string;
    company: string;
    address: string;
    postalCode?: string;
    city: string;
    province: string;
    phone1: string;
    phone2?: string;
    email: string;
    notes: string;
  }) => void;
  updateClient: (client: Client) => void;
  updateOperario: (operario: Operario) => void;
  addExpediente: (expediente: {
    company: string;
    expedienteNumber?: string;
    insured: string;
    address: string;
    postalCode: string;
    city: string;
    province: string;
    phone: string;
    phone2?: string;
    email: string;
    oficio: string;
    operario: string;
    operarioId?: string;
    state: string;
    visitDate: string;
    visitTime?: string;
    priority: string;
    notes: string;
  }) => void;
  updateExpediente: (expediente: Expediente) => void;
  addActuacion: (expedienteId: string, accion: { fecha: string; hora: string; usuario: string; descripcion: string }) => void;
  closeExpediente: (id: string) => void;
  assignOperarioToExpediente: (expedienteId: string, operarioId: string) => void;
  addAppointment: (appointment: Appointment) => void;
  moveAppointment: (id: string, date: string) => void;
  assignOperarioToAppointment: (id: string, operarioId: string) => void;
};

const ErpContext = createContext<ErpContextValue | undefined>(undefined);

function loadInitialState(): ERPState {
  if (typeof window === "undefined") return initialERPState;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as ERPState) : initialERPState;
  } catch {
    return initialERPState;
  }
}

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ERPState>(initialERPState);
const [isLoaded, setIsLoaded] = useState(false);
useEffect(() => {
  setState(loadInitialState());
  setIsLoaded(true);
}, []);
  useEffect(() => {
  if (typeof window !== "undefined" && isLoaded) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}, [state, isLoaded]);

  const addClient = (client: {
    name: string;
    company: string;
    address: string;
    postalCode?: string;
    city: string;
    province: string;
    phone1: string;
    phone2?: string;
    email: string;
    notes: string;
  }) => {
    const newClient: Client = {
      id: `CLI-${String(state.clients.length + 1).padStart(3, "0")}`,
      ...client,
      postalCode: client.postalCode || "",
      phone2: client.phone2 || "",
      expedienteIds: [],
    };
    setState((current) => ({ ...current, clients: [newClient, ...current.clients] }));
  };

  const updateClient = (client: Client) => {
    setState((current) => ({ ...current, clients: current.clients.map((item) => (item.id === client.id ? client : item)) }));
  };

  const updateOperario = (operario: Operario) => {
    setState((current) => ({ ...current, operarios: current.operarios.map((item) => (item.id === operario.id ? operario : item)) }));
  };

  const addExpediente = (expediente: {
    company: string;
    expedienteNumber?: string;
    insured: string;
    address: string;
    postalCode: string;
    city: string;
    province: string;
    phone: string;
    phone2?: string;
    email: string;
    oficio: string;
    operario: string;
    operarioId?: string;
    state: string;
    visitDate: string;
    visitTime?: string;
    priority: string;
    notes: string;
  }) => {
    setState((current) => {
      const numericIds = current.expedientes
        .map((item) => Number.parseInt(item.id.replace(/\D/g, ""), 10))
        .filter((value): value is number => Number.isFinite(value));
      const generatedId = `EXP-${Math.max(0, ...numericIds) + 1}`;
      const trimmedNumber = expediente.expedienteNumber?.trim();
      const resolvedId = trimmedNumber ? (trimmedNumber.startsWith("EXP-") ? trimmedNumber : `EXP-${trimmedNumber}`) : generatedId;
      const newExpediente: Expediente = {
        id: resolvedId,
        company: expediente.company,
        insured: expediente.insured,
        address: expediente.address,
        postalCode: expediente.postalCode,
        city: expediente.city,
        province: expediente.province,
        phone: expediente.phone,
        phone2: expediente.phone2 || "",
        email: expediente.email,
        oficio: expediente.oficio,
        operario: expediente.operario,
        operarioId: expediente.operarioId,
        state: expediente.state,
        visitDate: expediente.visitDate,
        visitTime: expediente.visitTime,
        priority: expediente.priority,
        notes: expediente.notes,
        actuaciones: [],
        photos: [],
        presupuesto: "Pendiente",
        informes: "Pendiente",
        facturacion: "Sin emitir",
      };

      return { ...current, expedientes: [newExpediente, ...current.expedientes] };
    });
  };

  const updateExpediente = (expediente: Expediente) => {
    setState((current) => ({
      ...current,
      expedientes: current.expedientes.map((item) => (item.id === expediente.id ? expediente : item)),
    }));
  };

  const addActuacion = (expedienteId: string, accion: { fecha: string; hora: string; usuario: string; descripcion: string }) => {
    setState((current) => ({
      ...current,
      expedientes: current.expedientes.map((item) => (item.id === expedienteId ? { ...item, actuaciones: [...item.actuaciones, accion] } : item)),
    }));
  };

  const closeExpediente = (id: string) => {
    setState((current) => ({
      ...current,
      expedientes: current.expedientes.map((item) => (item.id === id ? { ...item, state: "Cerrado" } : item)),
    }));
  };

  const assignOperarioToExpediente = (expedienteId: string, operarioId: string) => {
    const operario = state.operarios.find((item) => item.id === operarioId);
    setState((current) => ({
      ...current,
      expedientes: current.expedientes.map((item) => (item.id === expedienteId ? { ...item, operario: operario?.name || item.operario, operarioId, state: "Asignado" } : item)),
    }));
  };

  const addAppointment = (appointment: Appointment) => {
    setState((current) => ({ ...current, appointments: [appointment, ...current.appointments] }));
  };

  const moveAppointment = (id: string, date: string) => {
    setState((current) => ({ ...current, appointments: current.appointments.map((item) => (item.id === id ? { ...item, date } : item)) }));
  };

  const assignOperarioToAppointment = (id: string, operarioId: string) => {
    setState((current) => ({ ...current, appointments: current.appointments.map((item) => (item.id === id ? { ...item, operarioId } : item)) }));
  };

  const value = useMemo<ErpContextValue>(() => ({
    clients: state.clients,
    operarios: state.operarios,
    expedientes: state.expedientes,
    appointments: state.appointments,
    addClient,
    updateClient,
    updateOperario,
    addExpediente,
    updateExpediente,
    addActuacion,
    closeExpediente,
    assignOperarioToExpediente,
    addAppointment,
    moveAppointment,
    assignOperarioToAppointment,
  }), [state]);

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
}

export function useErp() {
  const context = useContext(ErpContext);
  if (!context) throw new Error("useErp must be used inside ErpProvider");
  return context;
}
