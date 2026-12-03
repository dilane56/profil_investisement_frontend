"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { clientApi, ClientRequest, SituationProfessionnelle } from "@/lib/api";

const situations: SituationProfessionnelle[] = [
  "SALARIE", "INDEPENDANT", "FONCTIONNAIRE", "RETRAITE", "ETUDIANT", "SANS_EMPLOI", "AUTRE",
];

const situationLabels: Record<SituationProfessionnelle, string> = {
  SALARIE: "Salarié", INDEPENDANT: "Indépendant", FONCTIONNAIRE: "Fonctionnaire",
  RETRAITE: "Retraité", ETUDIANT: "Étudiant", SANS_EMPLOI: "Sans emploi", AUTRE: "Autre",
};

export default function NewClientPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ClientRequest>();

  const onSubmit = async (data: ClientRequest) => {
    setError("");
    setLoading(true);
    try {
      const res = await clientApi.create(data);
      router.push(`/clients/${res.data.id}`);
    } catch {
      setError("Erreur lors de la création du client.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 800 }}>
      <div className="page-header">
        <div>
          <Link href="/clients" className="btn btn-outline btn-sm" style={{ marginBottom: "0.75rem" }}>
            <ArrowLeft size={14} />
            Retour
          </Link>
          <h1 className="page-title">Nouveau client</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="card" style={{ marginBottom: "1rem" }}>
          <h2 className="card-title" style={{ marginBottom: "1.25rem" }}>Informations personnelles</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Nom *</label>
              <input {...register("nom", { required: "Requis" })} placeholder="MBARGA" />
              {errors.nom && <span className="form-error">{errors.nom.message}</span>}
            </div>
            <div className="form-group">
              <label>Prénom *</label>
              <input {...register("prenom", { required: "Requis" })} placeholder="Paul" />
              {errors.prenom && <span className="form-error">{errors.prenom.message}</span>}
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" {...register("email", { required: "Requis" })} placeholder="exemple.nom@email.com" />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input {...register("telephone")} placeholder="+237 600 00 00 00" />
            </div>
            <div className="form-group">
              <label>Date de naissance *</label>
              <input type="date" {...register("dateNaissance", { required: "Requis" })} />
              {errors.dateNaissance && <span className="form-error">{errors.dateNaissance.message}</span>}
            </div>
            <div className="form-group">
              <label>Nationalité</label>
              <input {...register("nationalite")} placeholder="Cameroun" />
            </div>
            <div className="form-group full">
              <label>Adresse</label>
              <input {...register("adresse")} placeholder="Avenue du général de Gaulle, BONANJO,Douala " />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h2 className="card-title" style={{ marginBottom: "1.25rem" }}>Situation professionnelle</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Situation</label>
              <select {...register("situationProfessionnelle")}>
                <option value="">— Sélectionner —</option>
                {situations.map((s) => (
                  <option key={s} value={s}>{situationLabels[s]}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Profession</label>
              <input {...register("profession")} placeholder="Ingénieur, Médecin..." />
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
          <Link href="/clients" className="btn btn-outline">Annuler</Link>
          <button type="submit" className="btn btn-gold" disabled={loading}>
            <Save size={16} />
            {loading ? "Enregistrement..." : "Enregistrer le client"}
          </button>
        </div>
      </form>
    </div>
  );
}
