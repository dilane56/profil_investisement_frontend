"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { TrendingUp, ArrowLeft, Home } from "lucide-react";
import { profilApi, ProfilInvestisseurResponse } from "@/lib/api";
import ProfilBadge from "@/components/ProfilBadge";

const profilDescriptions: Record<string, string> = {
  PRUDENT:   "Vous privilégiez la sécurité de votre capital. Votre conseiller vous orientera vers des placements à faible risque comme les obligations d'État, les fonds monétaires ou les comptes épargne.",
  EQUILIBRE: "Vous recherchez un équilibre entre rendement et sécurité. Un portefeuille mixte alliant actions et obligations sera adapté à votre profil.",
  DYNAMIQUE: "Vous acceptez une certaine volatilité pour obtenir de meilleures performances. Les fonds actions et les ETF diversifiés correspondent à votre profil.",
  OFFENSIF:  "Vous êtes prêt à prendre des risques élevés pour maximiser vos rendements. Les actions, les marchés émergents et les produits structurés peuvent vous convenir.",
};

export default function ResultatPage() {
  const { id } = useParams<{ id: string }>();
  const [profil, setProfil] = useState<ProfilInvestisseurResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    profilApi.findById(Number(id))
      .then((r) => setProfil(r.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  const scorePercent = profil ? Math.round((profil.scoreTotal / 19) * 100) : 0;

  const scoreColor = profil ? {
    PRUDENT:   "var(--profil-prudent)",
    EQUILIBRE: "var(--profil-equilibre)",
    DYNAMIQUE: "var(--profil-dynamique)",
    OFFENSIF:  "var(--profil-offensif)",
  }[profil.profilResultat] : "var(--navy)";

  return (
    <div style={{ minHeight: "100vh", background: "var(--gray-50)" }}>

      {/* Header */}
      <header style={{
        background: "var(--navy)", padding: "0 2rem", height: 60,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)", position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--gold)", fontWeight: 700 }}>
          <TrendingUp size={20} />
          <span>Profil Investisseur</span>
        </div>
      </header>

      <div className="page-container" style={{ maxWidth: 680 }}>
        {loading && <div className="spinner" />}

        {error && (
          <div className="card" style={{ textAlign: "center", marginTop: "3rem" }}>
            <p style={{ color: "var(--danger)", marginBottom: "1rem" }}>Résultat introuvable.</p>
            <Link href="/" className="btn btn-primary"><Home size={16} />Retour à l'accueil</Link>
          </div>
        )}

        {profil && (
          <div className="card profil-result-card" style={{ marginTop: "2rem" }}>
            <p style={{ color: "var(--gray-600)", fontSize: "0.875rem", marginBottom: "1rem" }}>
              Bonjour <strong>{profil.client.prenom} {profil.client.nom}</strong>, voici votre profil investisseur :
            </p>

            <div style={{ marginBottom: "1rem" }}>
              <ProfilBadge type={profil.profilResultat} />
            </div>

            <div style={{ fontSize: "1rem", color: "var(--gray-600)", marginBottom: "1.5rem" }}>
              Score obtenu : <strong style={{ color: "var(--navy)" }}>{profil.scoreTotal} / 19</strong>
            </div>

            <div className="score-bar-container">
              <div className="score-bar" style={{ width: `${scorePercent}%`, background: scoreColor }} />
            </div>

            <p style={{ fontSize: "0.9rem", color: "var(--gray-600)", lineHeight: 1.7, margin: "1.75rem 0", textAlign: "left", background: "var(--gray-50)", padding: "1.25rem", borderRadius: 10 }}>
              {profilDescriptions[profil.profilResultat]}
            </p>

            <p style={{ fontSize: "0.85rem", color: "var(--gray-400)", marginBottom: "1.5rem" }}>
              Votre conseiller CBC Bourse a été notifié et prendra contact avec vous prochainement.
            </p>

            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/" className="btn btn-outline">
                <Home size={16} />
                Retour à l'accueil
              </Link>
              <Link href="/formulaire" className="btn btn-primary">
                <ArrowLeft size={16} />
                Nouveau questionnaire
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
