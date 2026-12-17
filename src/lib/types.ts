export type DataRow = {
  id: string;
  [key: string]: string | number;
};

export type Settings = {
  companyName: string;
  serviceArea: string;
  phone: string;
  email: string;
  teamMembers: string[];
};

export type CollectionKey =
  | "leads"
  | "clients"
  | "work"
  | "inspections"
  | "quotations"
  | "contracts"
  | "operations"
  | "finance"
  | "tasks"
  | "suppliers";

export type AppData = {
  leads: DataRow[];
  clients: DataRow[];
  work: DataRow[];
  inspections: DataRow[];
  quotations: DataRow[];
  contracts: DataRow[];
  operations: DataRow[];
  finance: DataRow[];
  tasks: DataRow[];
  suppliers: DataRow[];
  notes: DataRow[];
  settings: Settings;
};

export const emptyData: AppData = {
  leads: [],
  clients: [],
  work: [],
  inspections: [],
  quotations: [],
  contracts: [],
  operations: [],
  finance: [],
  tasks: [],
  suppliers: [],
  notes: [],
  settings: {
    companyName: "Panel Pure",
    serviceArea: "Hyderabad, Telangana",
    phone: "+91 7842550616",
    email: "panelpure@gmail.com",
    teamMembers: ["Worker 1", "Worker 2"]
  }
};