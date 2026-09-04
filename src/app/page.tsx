"use client";
import Link from "next/link";
import { TrendingUp, Shield, Scale, Zap, ArrowRight, LogIn } from "lucide-react";

const profils = [
  { icon: <Shield size={20} />, label: "Prudent",   desc: "Priorité à la sécurité du capital",      color: "#1d4ed8", bg: "#dbeafe" },
  { icon: <Scale size={20} />,  label: "Équilibré", desc: "Équilibre entre rendement et sécurité",  color: "#15803d", bg: "#dcfce7" },
  { icon: <TrendingUp size={20} />, label: "Dynamique", desc: "Croissance avec risque maîtrisé",    color: "#b45309", bg: "#fef3c7" },
  { icon: <Zap size={20} />,    label: "Offensif",  desc: "Maximisation du rendement",              color: "#b91c1c", bg: "#fee2e2" },
];

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--gray-50)" }}>

      {/* ── Header public ── */}
      <header style={{
        background: "var(--navy)",
        padding: "0 2rem",
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--gold)", fontWeight: 700, fontSize: "1rem" }}>
          <TrendingUp size={22} />
          <span>Profil Investisseur</span>
        </div>
        <Link href="/login" className="btn btn-outline" style={{ color: "white", borderColor: "rgba(255,255,255,0.3)" }}>
          <LogIn size={16} />
          Se connecter
        </Link>
      </header>

      {/* ── Hero ── */}
      <section style={{
        background: "linear-gradient(135deg, var(--navy-dark) 0%, var(--navy) 60%, var(--navy-light) 100%)",
        color: "white",
        padding: "5rem 2rem",
        textAlign: "center",
      }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            background: "rgba(201,168,76,0.15)", border: "1px solid rgba(201,168,76,0.3)",
            borderRadius: 999, padding: "0.35rem 1rem",
            fontSize: "0.8rem", color: "var(--gold)", fontWeight: 600,
            marginBottom: "1.5rem", letterSpacing: "0.05em",
          }}>
            <TrendingUp size={14} />
            CBC Bourse — Outil de profilage investisseur
          </div>

          <h1 style={{ fontSize: "clamp(1.8rem, 5vw, 2.8rem)", fontWeight: 800, lineHeight: 1.2, marginBottom: "1.25rem" }}>
            Découvrez votre profil<br />
            <span style={{ color: "var(--gold)" }}>investisseur</span>
          </h1>

          <p style={{ fontSize: "1.05rem", color: "rgba(255,255,255,0.75)", marginBottom: "2.5rem", lineHeight: 1.7 }}>
            Répondez à quelques questions sur votre situation financière, vos objectifs
            et votre tolérance au risque. Votre conseiller pourra ainsi vous orienter
            vers les placements les mieux adaptés à votre profil.
          </p>

          <Link href="/formulaire" className="btn btn-gold" style={{ fontSize: "1rem", padding: "0.85rem 2rem" }}>
            Déterminer mon profil investisseur
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ── Profils ── */}
      <section style={{ maxWidth: 900, margin: "0 auto", padding: "4rem 2rem" }}>
        <h2 style={{ textAlign: "center", fontSize: "1.4rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.5rem" }}>
          Les 4 profils investisseurs
        </h2>
        <p style={{ textAlign: "center", color: "var(--gray-600)", fontSize: "0.9rem", marginBottom: "2.5rem" }}>
          À l'issue du questionnaire, votre profil sera automatiquement déterminé.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "1rem" }}>
          {profils.map(({ icon, label, desc, color, bg }) => (
            <div key={label} className="card" style={{ textAlign: "center", padding: "1.75rem 1.25rem" }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: bg, color, display: "flex",
                alignItems: "center", justifyContent: "center",
                margin: "0 auto 1rem",
              }}>
                {icon}
              </div>
              <div style={{ fontWeight: 700, color: "var(--navy)", marginBottom: "0.4rem" }}>{label}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--gray-600)", lineHeight: 1.5 }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ textAlign: "center", padding: "2rem", color: "var(--gray-400)", fontSize: "0.8rem", borderTop: "1px solid var(--gray-100)" }}>
        © {new Date().getFullYear()} CBC Bourse — Tous droits réservés
      </footer>
    </div>
  );
}
