"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, TrendingUp } from "lucide-react";
import {
  clientApi, profilApi,
  ClientRequest, ProfilInvestisseurRequest, SituationFinanciereDto,
  TrancheRevenuMensuel, TranchePatrimoine, PartRevenuInvestissable,
} from "@/lib/api";

// ─── Options ──────────────────────────────────────────────────────────────────

const situationProfOptions = [
  { value: "SALARIE",       label: "Salarié(e)" },
  { value: "INDEPENDANT",   label: "Indépendant(e)" },
  { value: "FONCTIONNAIRE", label: "Fonctionnaire" },
  { value: "RETRAITE",      label: "Retraité(e)" },
  { value: "ETUDIANT",      label: "Étudiant(e)" },
  { value: "SANS_EMPLOI",   label: "Sans emploi" },
  { value: "AUTRE",         label: "Autre" },
];

const revenuOptions: { value: TrancheRevenuMensuel; title: string }[] = [
  { value: "MOINS_DE_150000",       title: "Moins de 150 000 FCFA" },
  { value: "ENTRE_150000_ET_500000",  title: "Entre 150 000 – 500 000 FCFA" },
  { value: "ENTRE_500000_ET_1000000",  title: "Entre 500 000 – 1 000 000 FCFA" },
  { value: "ENTRE_1000000_ET_1500000", title: "Entre 1 000 000 – 1 500 000 FCFA" },
  { value: "PLUS_DE_1500000",       title: "Plus de 1 500 000 FCFA" },
];

const patrimoineOptions: { value: TranchePatrimoine; title: string }[] = [
  { value: "MOINS_DE_1000000",            title: "Moins de 1 000 000 FCFA" },
  { value: "ENTRE_1000000_ET_5000000",    title: "1 000 000 – 5 000 000 FCFA" },
  { value: "ENTRE_5000000_ET_20000000",   title: "5 000 000 – 20 000 000 FCFA" },
  { value: "ENTRE_20000000_ET_50000000",  title: "20 000 000 – 50 000 000 FCFA" },
  { value: "PLUS_DE_50000000",            title: "Plus de 50 000 000 FCFA" },
];

const partRevenuOptions: { value: PartRevenuInvestissable; title: string; desc: string }[] = [
  { value: "MOINS_DE_10_POURCENT",    title: "Moins de 10 %",  desc: "Épargne marginale" },
  { value: "ENTRE_10_ET_25_POURCENT", title: "10 % – 25 %",    desc: "Épargne modérée" },
  { value: "ENTRE_25_ET_50_POURCENT", title: "25 % – 50 %",    desc: "Épargne significative" },
  { value: "PLUS_DE_50_POURCENT",     title: "Plus de 50 %",   desc: "Forte capacité d'épargne" },
];

const horizonOptions = [
  { value: "COURT_TERME", title: "Court terme",  desc: "Moins de 2 ans" },
  { value: "MOYEN_TERME", title: "Moyen terme",  desc: "2 à 5 ans" },
  { value: "LONG_TERME",  title: "Long terme",   desc: "Plus de 5 ans" },
];

const objectifOptions = [
  { value: "PRESERVATION_CAPITAL", title: "Préservation du capital",  desc: "Maintenir la valeur de mon épargne" },
  { value: "REVENU_REGULIER",      title: "Revenus réguliers",         desc: "Générer des revenus périodiques" },
  { value: "CROISSANCE_MODEREE",   title: "Croissance modérée",        desc: "Faire fructifier mon capital progressivement" },
  { value: "CROISSANCE_ELEVEE",    title: "Croissance élevée",         desc: "Maximiser la performance à long terme" },
  { value: "SPECULATION",          title: "Spéculation",              desc: "Profiter des opportunités à court terme" },
];

const connaissanceOptions = [
  { value: "AUCUNE",        title: "Aucune",         desc: "Je ne connais pas les produits financiers" },
  { value: "BASIQUE",       title: "Basique",         desc: "Je connais les notions de base" },
  { value: "INTERMEDIAIRE", title: "Intermédiaire",   desc: "Je suis les marchés régulièrement" },
  { value: "AVANCE",        title: "Avancé",          desc: "J’ai une expérience significative" },
  { value: "EXPERT",        title: "Expert",          desc: "Je suis professionnel de la finance" },
];

const reactionOptions = [
  { value: "VENDRE_IMMEDIATEMENT",  title: "Je vends immédiatement",       desc: "Pour éviter de perdre davantage" },
  { value: "ATTENDRE_RECUPERATION", title: "J’attends la reprise",          desc: "Je reste investi et patiente" },
  { value: "INVESTIR_DAVANTAGE",    title: "J’investis davantage",          desc: "Je profite de la baisse pour acheter" },
  { value: "INDIFFERENT",           title: "Cela ne m’affecte pas",         desc: "Je ne réagis pas à la volatilité" },
];

const toleranceOptions = [
  { value: "FAIBLE",  title: "Faible",   desc: "Je préfère éviter toute perte, même minime" },
  { value: "MODEREE", title: "Modérée",  desc: "J’accepte de petites fluctuations pour un meilleur rendement" },
  { value: "ELEVEE",  title: "Élevée",   desc: "Je suis prêt à accepter des pertes importantes pour maximiser les gains" },
];

const experiences = [
  { key: "experienceBoursiere",   label: "Actions / Bourse" },
  { key: "experienceFonds",       label: "Fonds communs de placement" },
  { key: "experienceObligations", label: "Obligations / Bons du Trésor" },
  { key: "experienceImmobilier",  label: "Immobilier locatif" },
];

const STEPS = ["Vos informations", "Situation financière", "Connaissances", "Objectifs", "Risque & Réaction"];

// ─── Sub-components ───────────────────────────────────────────────────────────

function OptionCard({ option, selected, onSelect }: {
  option: { value: string; title: string; desc: string };
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <div className={`option-card ${selected ? "selected" : ""}`} onClick={onSelect}>
      <div className="option-card-title">{option.title}</div>
      <div className="option-card-desc">{option.desc}</div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type Step = 0 | 1 | 2 | 3 | 4;

export default function FormulairePublicPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Step 0 — Infos client
  const [client, setClient] = useState<Partial<ClientRequest>>({});

  // Step 1 — Situation financière
  const [fin, setFin] = useState<SituationFinanciereDto>({});

  // Step 2 — Connaissances
  const [connaissance, setConnaissance] = useState("");
  const [anneesExp, setAnneesExp] = useState("");
  const [expChecked, setExpChecked] = useState<Record<string, boolean>>({});

  // Step 3 — Objectifs
  const [objectif, setObjectif] = useState("");
  const [horizon, setHorizon] = useState("");

  // Step 4 — Risque
  const [tolerance, setTolerance] = useState("");
  const [reaction, setReaction] = useState("");
  const [consentement, setConsentement] = useState(false);

  const canNext = () => {
    if (step === 0) return !!(client.nom && client.prenom && client.email && client.dateNaissance);
    if (step === 2) return !!connaissance;
    if (step === 3) return !!objectif && !!horizon;
    if (step === 4) return !!tolerance && !!reaction && consentement;
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const clientRes = await clientApi.create(client as ClientRequest);
      const payload: ProfilInvestisseurRequest = {
        clientId: clientRes.data.id,
        situationFinanciere: fin,
        niveauConnaissance: connaissance as ProfilInvestisseurRequest["niveauConnaissance"],
        anneesExperience: anneesExp ? Number(anneesExp) : undefined,
        experienceBoursiere:  expChecked.experienceBoursiere  || false,
        experienceFonds:      expChecked.experienceFonds      || false,
        experienceObligations: expChecked.experienceObligations || false,
        experienceImmobilier: expChecked.experienceImmobilier || false,
        objectifPrincipal: objectif as ProfilInvestisseurRequest["objectifPrincipal"],
        horizon:           horizon   as ProfilInvestisseurRequest["horizon"],
        toleranceRisque:   tolerance as ProfilInvestisseurRequest["toleranceRisque"],
        reactionPerte:     reaction  as ProfilInvestisseurRequest["reactionPerte"],
      };
      const profilRes = await profilApi.create(payload);
      router.push(`/resultat/${profilRes.data.id}`);
    } catch {
      setError("Une erreur est survenue. Vérifiez vos informations et réessayez.");
    } finally {
      setLoading(false);
    }
  };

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
        <Link href="/" className="btn btn-outline btn-sm" style={{ color: "white", borderColor: "rgba(255,255,255,0.3)" }}>
          <ArrowLeft size={14} />
          Accueil
        </Link>
      </header>

      <div className="page-container" style={{ maxWidth: 760 }}>
        <div className="card" style={{ marginTop: "2rem" }}>
          <h1 className="page-title" style={{ marginBottom: "0.4rem" }}>Questionnaire de profilage</h1>
          <p style={{ fontSize: "0.875rem", color: "var(--gray-600)", marginBottom: "1.75rem" }}>
            Complétez ce formulaire pour déterminer votre profil investisseur.
          </p>

          {/* Wizard steps */}
          <div className="wizard-steps">
            {STEPS.map((label, i) => (
              <div key={i} className="wizard-step">
                <div className={`step-circle ${i < step ? "done" : i === step ? "active" : ""}`}>
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span className={`step-label ${i === step ? "active" : ""}`}>{label}</span>
                {i < STEPS.length - 1 && <div className={`step-line ${i < step ? "done" : ""}`} />}
              </div>
            ))}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {/* ── Step 0 : Infos client ── */}
          {step === 0 && (
            <div className="form-grid">
              {[
                { key: "nom",     label: "Nom *",     type: "text" },
                { key: "prenom",  label: "Prénom *",  type: "text" },
                { key: "email",   label: "Email *",   type: "email" },
                { key: "telephone", label: "Téléphone", type: "tel" },
                { key: "dateNaissance", label: "Date de naissance *", type: "date" },
                { key: "nationalite",   label: "Nationalité",         type: "text" },
              ].map(({ key, label, type }) => (
                <div key={key} className="form-group">
                  <label>{label}</label>
                  <input
                    type={type}
                    value={(client as Record<string, string>)[key] || ""}
                    onChange={(e) => setClient((prev) => ({ ...prev, [key]: e.target.value }))}
                  />
                </div>
              ))}
              <div className="form-group">
                <label>Situation professionnelle</label>
                <select
                  value={client.situationProfessionnelle || ""}
                  onChange={(e) => setClient((prev) => ({ ...prev, situationProfessionnelle: e.target.value as ClientRequest["situationProfessionnelle"] }))}
                >
                  <option value="">— Sélectionner —</option>
                  {situationProfOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Profession</label>
                <input
                  type="text"
                  value={client.profession || ""}
                  onChange={(e) => setClient((prev) => ({ ...prev, profession: e.target.value }))}
                />
              </div>
              <div className="form-group full">
                <label>Adresse</label>
                <input
                  type="text"
                  value={client.adresse || ""}
                  onChange={(e) => setClient((prev) => ({ ...prev, adresse: e.target.value }))}
                />
              </div>
            </div>
          )}

          {/* ── Step 1 : Situation financière ── */}
          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>

              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Quel est votre revenu mensuel net ?
                </p>
                <div className="option-grid">
                  {revenuOptions.map((o) => (
                    <div
                      key={o.value}
                      className={`option-card ${fin.trancheRevenuMensuel === o.value ? "selected" : ""}`}
                      onClick={() => setFin((prev) => ({ ...prev, trancheRevenuMensuel: o.value }))}
                    >
                      <div className="option-card-title">{o.title}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Quelle est la valeur approximative de votre patrimoine total ?
                </p>
                <div className="option-grid">
                  {patrimoineOptions.map((o) => (
                    <div
                      key={o.value}
                      className={`option-card ${fin.tranchePatrimoine === o.value ? "selected" : ""}`}
                      onClick={() => setFin((prev) => ({ ...prev, tranchePatrimoine: o.value }))}
                    >
                      <div className="option-card-title">{o.title}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Quelle part de vos revenus pouvez-vous consacrer à l'investissement ?
                </p>
                <div className="option-grid">
                  {partRevenuOptions.map((o) => (
                    <OptionCard key={o.value} option={o} selected={fin.partRevenuInvestissable === o.value} onSelect={() => setFin((prev) => ({ ...prev, partRevenuInvestissable: o.value }))} />
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)" }}>
                  Avez-vous des dettes ou engagements financiers significatifs ?
                </p>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  {[{ v: false, l: "Non" }, { v: true, l: "Oui" }].map(({ v, l }) => (
                    <div
                      key={String(v)}
                      className={`option-card ${fin.endettementSignificatif === v ? "selected" : ""}`}
                      style={{ flex: 1 }}
                      onClick={() => setFin((prev) => ({ ...prev, endettementSignificatif: v }))}
                    >
                      <div className="option-card-title">{l}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)" }}>
                  Le montant que vous souhaitez investir représente-t-il une part importante de votre patrimoine ?
                </p>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  {[{ v: false, l: "Non" }, { v: true, l: "Oui" }].map(({ v, l }) => (
                    <div
                      key={String(v)}
                      className={`option-card ${fin.investissementPartImportante === v ? "selected" : ""}`}
                      style={{ flex: 1 }}
                      onClick={() => setFin((prev) => ({ ...prev, investissementPartImportante: v }))}
                    >
                      <div className="option-card-title">{l}</div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ── Step 2 : Connaissances ── */}
          {step === 2 && (
            <div>
              <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Quel est votre niveau de connaissance des marchés financiers ? *
                </p>
                <div className="option-grid">
                  {connaissanceOptions.map((o) => (
                    <OptionCard key={o.value} option={o} selected={connaissance === o.value} onSelect={() => setConnaissance(o.value)} />
                  ))}
                </div>
              </div>
              <div className="form-group" style={{ maxWidth: 240, marginBottom: "1.5rem" }}>
                <label>Années d'expérience</label>
                <input type="number" min={0} placeholder="0" value={anneesExp} onChange={(e) => setAnneesExp(e.target.value)} />
              </div>
              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Dans quels instruments avez-vous déjà investi ?
                </p>
                <div className="checkbox-group">
                  {experiences.map(({ key, label }) => (
                    <div
                      key={key}
                      className={`checkbox-pill ${expChecked[key] ? "checked" : ""}`}
                      onClick={() => setExpChecked((prev) => ({ ...prev, [key]: !prev[key] }))}
                    >
                      {expChecked[key] && <Check size={12} />}
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3 : Objectifs ── */}
          {step === 3 && (
            <div>
              <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Quel est votre objectif principal d'investissement ? *
                </p>
                <div className="option-grid">
                  {objectifOptions.map((o) => (
                    <OptionCard key={o.value} option={o} selected={objectif === o.value} onSelect={() => setObjectif(o.value)} />
                  ))}
                </div>
              </div>
              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Sur quel horizon envisagez-vous cet investissement ? *
                </p>
                <div className="option-grid">
                  {horizonOptions.map((o) => (
                    <OptionCard key={o.value} option={o} selected={horizon === o.value} onSelect={() => setHorizon(o.value)} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Step 4 : Risque & Réaction ── */}
          {step === 4 && (
            <div>
              <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Quelle est votre tolérance au risque ? *
                </p>
                <div className="option-grid">
                  {toleranceOptions.map((o) => (
                    <OptionCard key={o.value} option={o} selected={tolerance === o.value} onSelect={() => setTolerance(o.value)} />
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: "1.75rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                  Si votre portefeuille perd 20% de sa valeur, quelle est votre réaction ? *
                </p>
                <div className="option-grid">
                  {reactionOptions.map((o) => (
                    <OptionCard key={o.value} option={o} selected={reaction === o.value} onSelect={() => setReaction(o.value)} />
                  ))}
                </div>
              </div>

              {/* Consentement */}
              <div
                style={{
                  padding: "1rem 1.25rem",
                  borderRadius: 10,
                  border: `1.5px solid ${
                    consentement ? "var(--navy)" : "var(--gray-200)"
                  }`,
                  background: consentement ? "rgba(15,45,94,0.04)" : "var(--gray-50)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.75rem",
                }}
                onClick={() => setConsentement((v) => !v)}
              >
                <div style={{
                  width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 2,
                  border: `2px solid ${consentement ? "var(--navy)" : "var(--gray-400)"}`,
                  background: consentement ? "var(--navy)" : "var(--white)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {consentement && <Check size={12} color="white" />}
                </div>
                <p style={{ fontSize: "0.85rem", color: "var(--gray-800)", lineHeight: 1.6, userSelect: "none" }}>
                  J'autorise la structure à <strong>collecter, traiter et conserver</strong> mes données personnelles
                  et financières dans le cadre de la détermination de mon profil investisseur, conformément
                  à la politique de confidentialité en vigueur. <span style={{ color: "var(--danger)" }}>*</span>
                </p>
              </div>
              {!consentement && (
                <p style={{ fontSize: "0.78rem", color: "var(--gray-400)", marginTop: "0.4rem" }}>
                  Vous devez accepter la collecte de vos données pour obtenir votre profil.
                </p>
              )}
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "2rem", paddingTop: "1.25rem", borderTop: "1px solid var(--gray-100)" }}>
            <button
              className="btn btn-outline"
              onClick={() => setStep((s) => (s - 1) as Step)}
              disabled={step === 0}
            >
              <ArrowLeft size={16} />
              Précédent
            </button>

            {step < 4 ? (
              <button
                className="btn btn-primary"
                onClick={() => setStep((s) => (s + 1) as Step)}
                disabled={!canNext()}
              >
                Suivant
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="btn btn-gold"
                onClick={handleSubmit}
                disabled={!canNext() || loading}
              >
                <Check size={16} />
                {loading ? "Calcul en cours..." : "Obtenir mon profil"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
