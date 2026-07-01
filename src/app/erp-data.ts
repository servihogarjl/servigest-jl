export type Client = {
  id: string;
  name: string;
  company: string;
  address: string;
  postalCode: string;
  city: string;
  province: string;
  phone1: string;
  phone2: string;
  email: string;
  notes: string;
  expedienteIds: string[];
};

export type Operario = {
  id: string;
  name: string;
  specialty: string;
  availability: "Disponible" | "Ocupado" | "Vacaciones";
  phone: string;
  email: string;
  notes: string;
};

export type Actuacion = {
  fecha: string;
  hora: string;
  usuario: string;
  descripcion: string;
};

export type Expediente = {
  id: string;
  company: string;
  insured: string;
  address: string;
  postalCode: string;
  city: string;
  province: string;
  phone: string;
  phone2: string;
  email: string;
  oficio: string;
  operario: string;
  visitTime?: string;
  operarioId?: string;
  state: string;
  visitDate: string;
  priority: string;
  notes: string;
  clientId?: string;
  actuaciones: Actuacion[];
  photos: string[];
  presupuesto: string;
  informes: string;
  facturacion: string;
};

export type Appointment = {
  id: string;
  title: string;
  date: string;
  time: string;
  clientId?: string;
  operarioId?: string;
  expedienteId?: string;
  type: string;
};

export type ERPState = {
  clients: Client[];
  operarios: Operario[];
  expedientes: Expediente[];
  appointments: Appointment[];
};

export const initialERPState: ERPState = {
  clients: [
    {
      id: "CLI-001",
      name: "María Fernández",
      company: "HomeServe",
      address: "C/ Mayor 12, 2ºA",
      postalCode: "28001",
      city: "Madrid",
      province: "Madrid",
      phone1: "600 111 222",
      phone2: "910 000 111",
      email: "maria.fernandez@email.com",
      notes: "Cliente priorizado para reparaciones urgentes.",
      expedienteIds: ["EXP-2048"],
    },
    {
      id: "CLI-002",
      name: "José Ruiz",
      company: "Workasistencia",
      address: "Av. del Sol 45",
      postalCode: "28002",
      city: "Madrid",
      province: "Madrid",
      phone1: "611 223 344",
      phone2: "",
      email: "jose.ruiz@email.com",
      notes: "Solicita revisiones preventivas.",
      expedienteIds: ["EXP-2049"],
    },
  ],
  operarios: [
    {
      id: "OP-001",
      name: "Carlos M.",
      specialty: "Fontanería",
      availability: "Disponible",
      phone: "600 333 444",
      email: "carlos@email.com",
      notes: "Especialista en fugas y grifería.",
    },
    {
      id: "OP-002",
      name: "Lucía P.",
      specialty: "Desatrancos",
      availability: "Ocupado",
      phone: "611 444 555",
      email: "lucia@email.com",
      notes: "Disponible por la tarde.",
    },
    {
      id: "OP-003",
      name: "Mateo R.",
      specialty: "Instalador autorizado de gas",
      availability: "Disponible",
      phone: "622 555 666",
      email: "mateo@email.com",
      notes: "Revisiones y mantenimiento de gas.",
    },
  ],
  expedientes: [
    {
      id: "EXP-2048",
      company: "HomeServe",
      insured: "María Fernández",
      address: "C/ Mayor 12, 2ºA",
      postalCode: "28001",
      city: "Madrid",
      province: "Madrid",
      phone: "600 111 222",
      phone2: "910 000 111",
      email: "maria.fernandez@email.com",
      oficio: "Fontanería",
      operario: "Carlos M.",
      operarioId: "OP-001",
      state: "Asignado",
      visitDate: "01/07/2026",
      priority: "Alta",
      notes: "Fuga en cocina. Valoración urgente.",
      clientId: "CLI-001",
      actuaciones: [
        { fecha: "01/07/2026", hora: "09:30", usuario: "Carlos M.", descripcion: "Revisión inicial y diagnóstico" },
      ],
      photos: ["Foto 1", "Foto 2"],
      presupuesto: "Pendiente",
      informes: "En elaboración",
      facturacion: "Sin emitir",
    },
    {
      id: "EXP-2049",
      company: "Workasistencia",
      insured: "José Ruiz",
      address: "Av. del Sol 45",
      postalCode: "28002",
      city: "Madrid",
      province: "Madrid",
      phone: "611 223 344",
      phone2: "",
      email: "jose.ruiz@email.com",
      oficio: "Desatrancos",
      operario: "Lucía P.",
      operarioId: "OP-002",
      state: "Llamar asegurado",
      visitDate: "01/07/2026",
      priority: "Media",
      notes: "Tubería bloqueada en cuarto de baño.",
      clientId: "CLI-002",
      actuaciones: [
        { fecha: "01/07/2026", hora: "11:15", usuario: "Lucía P.", descripcion: "Comprobación de instalación" },
      ],
      photos: [],
      presupuesto: "Pendiente",
      informes: "Pendiente",
      facturacion: "Sin emitir",
    },
  ],
  appointments: [
    {
      id: "APT-001",
      title: "Revisión fontanería",
      date: "2026-07-01",
      time: "09:30",
      clientId: "CLI-001",
      operarioId: "OP-001",
      expedienteId: "EXP-2048",
      type: "Visita",
    },
    {
      id: "APT-002",
      title: "Desatasco",
      date: "2026-07-02",
      time: "11:00",
      clientId: "CLI-002",
      operarioId: "OP-002",
      expedienteId: "EXP-2049",
      type: "Visita",
    },
  ],
};
