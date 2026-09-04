import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:9001",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

// ─── Types ────────────────────────────────────────────────────────────────────

export type Role = "ADMIN" | "CONSEILLER";
export type SituationProfessionnelle =
  | "SALARIE" | "INDEPENDANT" | "FONCTIONNAIRE"
  | "RETRAITE" | "ETUDIANT" | "SANS_EMPLOI" | "AUTRE";
export type NiveauConnaissance = "AUCUNE" | "BASIQUE" | "INTERMEDIAIRE" | "AVANCE" | "EXPERT";
export type ObjectifInvestissement =
  | "PRESERVATION_CAPITAL" | "REVENU_REGULIER"
  | "CROISSANCE_MODEREE" | "CROISSANCE_ELEVEE" | "SPECULATION";
export type HorizonInvestissement = "COURT_TERME" | "MOYEN_TERME" | "LONG_TERME";
export type ToleranceRisque = "FAIBLE" | "MODEREE" | "ELEVEE";
export type ReactionPerte =
  | "VENDRE_IMMEDIATEMENT" | "ATTENDRE_RECUPERATION"
  | "INVESTIR_DAVANTAGE" | "INDIFFERENT";
export type ProfilType = "PRUDENT" | "EQUILIBRE" | "DYNAMIQUE" | "OFFENSIF";

export interface AuthResponse {
  token: string;
  email: string;
  nom: string;
  role: Role;
}

export interface ClientRequest {
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  dateNaissance: string;
  nationalite?: string;
  adresse?: string;
  situationProfessionnelle?: SituationProfessionnelle;
  profession?: string;
}

export interface ClientResponse extends ClientRequest {
  id: number;
}

export type TrancheRevenuMensuel =
  | "MOINS_DE_150000" | "ENTRE_150000_ET_500000" | "ENTRE_500000_ET_1000000"
  | "ENTRE_1000000_ET_1500000" | "PLUS_DE_1500000";
export type TranchePatrimoine =
  | "MOINS_DE_1000000" | "ENTRE_1000000_ET_5000000" | "ENTRE_5000000_ET_20000000"
  | "ENTRE_20000000_ET_50000000" | "PLUS_DE_50000000";
export type PartRevenuInvestissable =
  | "MOINS_DE_10_POURCENT" | "ENTRE_10_ET_25_POURCENT"
  | "ENTRE_25_ET_50_POURCENT" | "PLUS_DE_50_POURCENT";

export interface SituationFinanciereDto {
  trancheRevenuMensuel?: TrancheRevenuMensuel;
  tranchePatrimoine?: TranchePatrimoine;
  partRevenuInvestissable?: PartRevenuInvestissable;
  endettementSignificatif?: boolean;
  investissementPartImportante?: boolean;
}

export interface ProfilInvestisseurRequest {
  clientId: number;
  situationFinanciere: SituationFinanciereDto;
  niveauConnaissance: NiveauConnaissance;
  anneesExperience?: number;
  experienceBoursiere?: boolean;
  experienceFonds?: boolean;
  experienceObligations?: boolean;
  experienceImmobilier?: boolean;
  objectifPrincipal: ObjectifInvestissement;
  horizon: HorizonInvestissement;
  toleranceRisque: ToleranceRisque;
  reactionPerte: ReactionPerte;
}

export interface ProfilInvestisseurResponse {
  id: number;
  client: ClientResponse;
  situationFinanciere: SituationFinanciereDto;
  niveauConnaissance: NiveauConnaissance;
  anneesExperience?: number;
  experienceBoursiere?: boolean;
  experienceFonds?: boolean;
  experienceObligations?: boolean;
  experienceImmobilier?: boolean;
  objectifPrincipal: ObjectifInvestissement;
  horizon: HorizonInvestissement;
  toleranceRisque: ToleranceRisque;
  reactionPerte: ReactionPerte;
  profilResultat: ProfilType;
  scoreTotal: number;
  dateCreation: string;
  dateMiseAJour: string;
}

// ─── API calls ────────────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, motDePasse: string) =>
    api.post<AuthResponse>("/api/auth/login", { email, motDePasse }),
  register: (data: { nom: string; email: string; motDePasse: string; role: Role }) =>
    api.post<AuthResponse>("/api/auth/register", data),
};

export const clientApi = {
  findAll: () => api.get<ClientResponse[]>("/api/clients"),
  findById: (id: number) => api.get<ClientResponse>(`/api/clients/${id}`),
  create: (data: ClientRequest) => api.post<ClientResponse>("/api/clients", data),
  update: (id: number, data: ClientRequest) =>
    api.put<ClientResponse>(`/api/clients/${id}`, data),
  delete: (id: number) => api.delete(`/api/clients/${id}`),
};

export const profilApi = {
  findByClient: (clientId: number) =>
    api.get<ProfilInvestisseurResponse[]>(`/api/profils/client/${clientId}`),
  findDernier: (clientId: number) =>
    api.get<ProfilInvestisseurResponse>(`/api/profils/client/${clientId}/dernier`),
  findById: (id: number) => api.get<ProfilInvestisseurResponse>(`/api/profils/${id}`),
  create: (data: ProfilInvestisseurRequest) =>
    api.post<ProfilInvestisseurResponse>("/api/profils", data),
  delete: (id: number) => api.delete(`/api/profils/${id}`),
};
