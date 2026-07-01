export type Expediente = {
  id: string;
  company: string;
  insured: string;
  address: string;
  postalCode?: string;
  city?: string;
  province?: string;
  phone: string;
  phone2?: string;
  oficio: string;
  operario: string;
  state: string;
  visitDate: string;
  email?: string;
  notes?: string;
  priority?: string;
};

export const expedientes: Expediente[] = [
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
    oficio: "Fontanería",
    operario: "Carlos M.",
    state: "Nuevo",
    visitDate: "01/07/2026",
    email: "maria.fernandez@email.com",
    notes: "Fuga en la cocina. Se necesita valoración urgente.",
    priority: "Alta",
  },
  {
    id: "EXP-2049",
    company: "Workasistencia",
    insured: "José Ruiz",
    address: "Av. del Sol 45",
    phone: "611 223 344",
    oficio: "Desatrancos",
    operario: "Lucía P.",
    state: "Llamar asegurado",
    visitDate: "01/07/2026",
    email: "jose.ruiz@email.com",
    notes: "Tubería bloqueada en cuarto de baño.",
    priority: "Media",
  },
  {
    id: "EXP-2050",
    company: "Particular",
    insured: "Ana López",
    address: "Plaza España 8",
    phone: "622 334 455",
    oficio: "Instalador autorizado de gas",
    operario: "Mateo R.",
    state: "Asignado",
    visitDate: "02/07/2026",
    email: "ana.lopez@email.com",
    notes: "Revisión de instalación de gas en cocina.",
    priority: "Alta",
  },
  {
    id: "EXP-2051",
    company: "HomeServe",
    insured: "Pablo Vera",
    address: "C/ Real 3",
    phone: "633 445 566",
    oficio: "Calderas",
    operario: "Sara G.",
    state: "En camino",
    visitDate: "02/07/2026",
    email: "pablo.vera@email.com",
    notes: "Caldera sin presión. Se requiere revisión completa.",
    priority: "Alta",
  },
  {
    id: "EXP-2052",
    company: "Workasistencia",
    insured: "Elena Sanz",
    address: "Paseo del Mar 17",
    phone: "644 556 677",
    oficio: "Gas traza",
    operario: "Diego T.",
    state: "Pendiente fotos",
    visitDate: "03/07/2026",
    email: "elena.sanz@email.com",
    notes: "Pendiente adjuntar fotos del equipo y del entorno.",
    priority: "Media",
  },
  {
    id: "EXP-2053",
    company: "Particular",
    insured: "Tomás Gil",
    address: "C/ Molino 21",
    phone: "655 667 788",
    oficio: "Fontanería",
    operario: "Irene C.",
    state: "Cerrado",
    visitDate: "30/06/2026",
    email: "tomas.gil@email.com",
    notes: "Intervención cerrada con satisfacción del cliente.",
    priority: "Baja",
  },
];
