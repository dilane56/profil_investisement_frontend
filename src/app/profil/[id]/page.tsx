"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { profilApi, ProfilInvestisseurResponse, ProfilType } from "@/lib/api";
import ProfilBadge from "@/components/ProfilBadge";

const profilColors: Record<ProfilType, string> = {
  PRUDENT:   "#3b82f6",
  EQUILIBRE: "#16a34a",
  DYNAMIQUE: "#d97706",
  OFFENSIF:  "#dc2626",
};

const profilDescriptions: Record<ProfilType, string> = {
  PRUDENT:   "Vous privilégiez la sécurité et la préservation de votre capital. Les placements à faible risque comme les obligations d'État ou les fonds monétaires vous conviennent.",
  EQUILIBRE: "Vous recherchez un équilibre entre rendement et sécurité. Un portefeuille mixte actions/obligations est adapté à votre profil.",
  DYNAMIQUE: "Vous acceptez une volatilité modérée pour viser une meilleure performance. Les actions et fonds diversifiés correspondent à vos attentes.",
  OFFENSIF:  "Vous êtes prêt à accepter des fluctuations importantes pour maximiser votre rendement à long terme. Les actions, ETF et produits structurés vous correspondent.",
};

const labelMap: Record<string, string> = {
  COURT_TERME: "Court terme (< 2 ans)", MOYEN_TERME: "Moyen terme (2–5 ans)", LONG_TERME: "Long terme (> 5 ans)",
  PRESERVATION_CAPITAL: "Préservation du capital", REVENU_REGULIER: "Revenu régulier",
  CROISSANCE_MODEREE: "Croissance modérée", CROISSANCE_ELEVEE: "Croissance élevée", SPECULATION: "Spéculation",
  AUCUNE: "Aucune", BASIQUE: "Basique", INTERMEDIAIRE: "Intermédiaire", AVANCE: "Avancé", EXPERT: "Expert",
  FAIBLE: "Faible", MODEREE: "Modérée", ELEVEE: "Élevée",
  VENDRE_IMMEDIATEMENT: "Vendre immédiatement", ATTENDRE_RECUPERATION: "Attendre la récupération",
  INVESTIR_DAVANTAGE: "Investir davantage", INDIFFERENT: "Indifférent",
  // Tranches revenu
  MOINS_DE_150000: "Moins de 150 000", ENTRE_150000_ET_500000: "150 000 – 500 000",
  ENTRE_500000_ET_1000000: "500 000 – 1 000 000", ENTRE_1000000_ET_1500000: "1 000 000 – 1 500 000",
  PLUS_DE_1500000: "Plus de 1 500 000",
  // Tranches patrimoine
  MOINS_DE_1000000: "Moins de 1 000 000", ENTRE_1000000_ET_5000000: "1 000 000 – 5 000 000",
  ENTRE_5000000_ET_20000000: "5 000 000 – 20 000 000", ENTRE_20000000_ET_50000000: "20 000 000 – 50 000 000",
  PLUS_DE_50000000: "Plus de 50 000 000",
  // Part investissable
  MOINS_DE_10_POURCENT: "Moins de 10%", ENTRE_10_ET_25_POURCENT: "10% – 25%",
  ENTRE_25_ET_50_POURCENT: "25% – 50%", PLUS_DE_50_POURCENT: "Plus de 50%",
};

export default function ProfilResultPage() {
  const { id } = useParams<{ id: string }>();
  const [profil, setProfil] = useState<ProfilInvestisseurResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profilApi.findById(Number(id))
      .then((r) => setProfil(r.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" />;
  if (!profil) return <div className="page-container"><p>Profil introuvable.</p></div>;

  const scorePercent = Math.round((profil.scoreTotal / 19) * 100);
  const color = profilColors[profil.profilResultat];

  return (
    <div className="page-container" style={{ maxWidth: 800 }}>
      <Link href={`/clients/${profil.client.id}`} className="btn btn-outline btn-sm" style={{ marginBottom: "1rem" }}>
        <ArrowLeft size={14} />
        Retour au client
      </Link>

      {/* Result card */}
      <div className="card profil-result-card" style={{ marginBottom: "1rem" }}>
        <div style={{ fontSize: "0.8rem", color: "var(--gray-400)", marginBottom: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <User size={13} />
          {profil.client.prenom} {profil.client.nom}
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <div className={`profil-badge-large badge-${profil.profilResultat.toLowerCase()}`} style={{ background: `${color}18`, color }}>
            {profil.profilResultat}
          </div>
        </div>

        <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.25rem" }}>
          Score : {profil.scoreTotal} / 19
        </div>

        <div className="score-bar-container">
          <div className="score-bar" style={{ width: `${scorePercent}%`, background: color }} />
        </div>

        <p style={{ maxWidth: 520, margin: "1rem auto 0", fontSize: "0.9rem", color: "var(--gray-600)", lineHeight: 1.6 }}>
          {profilDescriptions[profil.profilResultat]}
        </p>

        <div style={{ fontSize: "0.78rem", color: "var(--gray-400)", marginTop: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
          <Calendar size={12} />
          {new Date(profil.dateCreation).toLocaleDateString("fr-CH", { day: "2-digit", month: "long", year: "numeric" })}
        </div>
      </div>

      {/* Details */}
      <div className="card">
        <h2 className="card-title" style={{ marginBottom: "1.25rem" }}>Détail du questionnaire</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
          {[
            { label: "Horizon d'investissement", value: labelMap[profil.horizon] },
            { label: "Objectif principal",        value: labelMap[profil.objectifPrincipal] },
            { label: "Niveau de connaissance",    value: labelMap[profil.niveauConnaissance] },
            { label: "Tolérance au risque",       value: labelMap[profil.toleranceRisque] },
            { label: "Réaction en cas de perte",  value: labelMap[profil.reactionPerte] },
            { label: "Années d'expérience",       value: profil.anneesExperience != null ? `${profil.anneesExperience} an(s)` : "—" },
          ].map(({ label, value }) => (
            <div key={label} style={{ padding: "0.85rem 1rem", background: "var(--gray-50)", borderRadius: 8, border: "1px solid var(--gray-100)" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--gray-400)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.3rem" }}>{label}</div>
              <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Expériences */}
        <div style={{ marginTop: "1rem" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--gray-400)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
            Expériences d'investissement
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {[
              { key: "experienceBoursiere",   label: "Actions / Bourse" },
              { key: "experienceFonds",       label: "Fonds de placement" },
              { key: "experienceObligations", label: "Obligations" },
              { key: "experienceImmobilier",  label: "Immobilier" },
            ].map(({ key, label }) => {
              const has = (profil as unknown as Record<string, unknown>)[key] as boolean;
              return (
                <span key={key} style={{
                  padding: "0.3rem 0.75rem", borderRadius: 999, fontSize: "0.78rem", fontWeight: 500,
                  background: has ? "rgba(15,45,94,0.08)" : "var(--gray-100)",
                  color: has ? "var(--navy)" : "var(--gray-400)",
                  border: `1.5px solid ${has ? "var(--navy)" : "var(--gray-200)"}`,
                }}>
                  {label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Situation financière */}
        {profil.situationFinanciere && (
          <div style={{ marginTop: "1.25rem" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--gray-400)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
              Situation financière
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.5rem" }}>
              {[
                { key: "trancheRevenuMensuel",      label: "Revenu mensuel (FCFA)" },
                { key: "tranchePatrimoine",         label: "Patrimoine (FCFA)" },
                { key: "partRevenuInvestissable",   label: "Part investissable" },
              ].map(({ key, label }) => {
                const val = (profil.situationFinanciere as Record<string, unknown>)[key] as string | undefined;
                if (!val) return null;
                return (
                  <div key={key} style={{ padding: "0.6rem 0.85rem", background: "var(--gray-50)", borderRadius: 8, border: "1px solid var(--gray-100)" }}>
                    <div style={{ fontSize: "0.72rem", color: "var(--gray-400)", marginBottom: "0.2rem" }}>{label}</div>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)" }}>{labelMap[val] ?? val}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.5rem" }}>
              {[
                { key: "endettementSignificatif",      label: "Endettement significatif" },
                { key: "investissementPartImportante", label: "Investissement part importante" },
              ].map(({ key, label }) => {
                const val = (profil.situationFinanciere as Record<string, unknown>)[key];
                if (val == null) return null;
                return (
                  <div key={key} style={{ padding: "0.6rem 0.85rem", background: "var(--gray-50)", borderRadius: 8, border: "1px solid var(--gray-100)" }}>
                    <div style={{ fontSize: "0.72rem", color: "var(--gray-400)", marginBottom: "0.2rem" }}>{label}</div>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600, color: val ? "#dc2626" : "#16a34a" }}>{val ? "Oui" : "Non"}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
