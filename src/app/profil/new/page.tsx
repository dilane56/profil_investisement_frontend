"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { profilApi, ProfilInvestisseurRequest, SituationFinanciereDto } from "@/lib/api";

// ─── Options ──────────────────────────────────────────────────────────────────

const revenuOptions = [
  { value: "MOINS_DE_150000",        title: "< 150 000",          desc: "Moins de 150 000 FCFA/mois" },
  { value: "ENTRE_150000_ET_500000", title: "150k – 500k",        desc: "150 000 à 500 000 FCFA/mois" },
  { value: "ENTRE_500000_ET_1000000",title: "500k – 1M",          desc: "500 000 à 1 000 000 FCFA/mois" },
  { value: "ENTRE_1000000_ET_1500000",title: "1M – 1,5M",         desc: "1 000 000 à 1 500 000 FCFA/mois" },
  { value: "PLUS_DE_1500000",        title: "> 1 500 000",        desc: "Plus de 1 500 000 FCFA/mois" },
];

const patrimoineOptions = [
  { value: "MOINS_DE_1000000",          title: "< 1M",       desc: "Moins de 1 000 000 FCFA" },
  { value: "ENTRE_1000000_ET_5000000",  title: "1M – 5M",    desc: "1 à 5 millions FCFA" },
  { value: "ENTRE_5000000_ET_20000000", title: "5M – 20M",   desc: "5 à 20 millions FCFA" },
  { value: "ENTRE_20000000_ET_50000000",title: "20M – 50M",  desc: "20 à 50 millions FCFA" },
  { value: "PLUS_DE_50000000",          title: "> 50M",      desc: "Plus de 50 millions FCFA" },
];

const partInvestissableOptions = [
  { value: "MOINS_DE_10_POURCENT",    title: "< 10%",      desc: "Moins de 10% du revenu" },
  { value: "ENTRE_10_ET_25_POURCENT", title: "10% – 25%",  desc: "Entre 10 et 25% du revenu" },
  { value: "ENTRE_25_ET_50_POURCENT", title: "25% – 50%",  desc: "Entre 25 et 50% du revenu" },
  { value: "PLUS_DE_50_POURCENT",     title: "> 50%",      desc: "Plus de 50% du revenu" },
];

const endettementOptions = [
  { value: "false", title: "Non", desc: "Pas d'endettement significatif" },
  { value: "true",  title: "Oui", desc: "J'ai des dettes importantes" },
];

const connaissanceOptions = [
  { value: "AUCUNE",        title: "Aucune",        desc: "Pas de connaissance financière" },
  { value: "BASIQUE",       title: "Basique",        desc: "Notions générales" },
  { value: "INTERMEDIAIRE", title: "Intermédiaire",  desc: "Connaissance des marchés" },
  { value: "AVANCE",        title: "Avancé",         desc: "Expérience significative" },
  { value: "EXPERT",        title: "Expert",         desc: "Professionnel de la finance" },
];

const objectifOptions = [
  { value: "PRESERVATION_CAPITAL", title: "Préservation du capital", desc: "Sécurité avant tout" },
  { value: "REVENU_REGULIER",      title: "Revenu régulier",         desc: "Dividendes et coupons" },
  { value: "CROISSANCE_MODEREE",   title: "Croissance modérée",      desc: "Équilibre rendement/risque" },
  { value: "CROISSANCE_ELEVEE",    title: "Croissance élevée",       desc: "Maximiser la performance" },
  { value: "SPECULATION",          title: "Spéculation",             desc: "Opportunités à court terme" },
];

const horizonOptions = [
  { value: "COURT_TERME", title: "Court terme", desc: "Moins de 2 ans" },
  { value: "MOYEN_TERME", title: "Moyen terme", desc: "2 à 5 ans" },
  { value: "LONG_TERME",  title: "Long terme",  desc: "Plus de 5 ans" },
];

const toleranceOptions = [
  { value: "FAIBLE",  title: "Faible",  desc: "Accepte peu de volatilité" },
  { value: "MODEREE", title: "Modérée", desc: "Tolère des fluctuations raisonnables" },
  { value: "ELEVEE",  title: "Élevée",  desc: "À l'aise avec une forte volatilité" },
];

const reactionOptions = [
  { value: "VENDRE_IMMEDIATEMENT",  title: "Vendre immédiatement",    desc: "Éviter d'autres pertes" },
  { value: "ATTENDRE_RECUPERATION", title: "Attendre la récupération", desc: "Patience jusqu'au rebond" },
  { value: "INDIFFERENT",           title: "Indifférent",              desc: "Pas de réaction particulière" },
  { value: "INVESTIR_DAVANTAGE",    title: "Investir davantage",       desc: "Profiter de la baisse" },
];

const experiences = [
  { key: "experienceBoursiere",   label: "Actions / Bourse" },
  { key: "experienceFonds",       label: "Fonds de placement" },
  { key: "experienceObligations", label: "Obligations" },
  { key: "experienceImmobilier",  label: "Immobilier" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

type Option = { value: string; title: string; desc: string };

function OptionCard({ option, selected, onSelect, error }: {
  option: Option; selected: boolean; onSelect: () => void; error?: boolean;
}) {
  return (
    <div
      className={`option-card ${selected ? "selected" : ""}`}
      onClick={onSelect}
      style={error && !selected ? { borderColor: "var(--danger)" } : undefined}
    >
      <div className="option-card-title">{option.title}</div>
      <div className="option-card-desc">{option.desc}</div>
    </div>
  );
}

function FieldError({ msg }: { msg: string }) {
  return <p className="form-error" style={{ marginTop: "0.35rem" }}>{msg}</p>;
}

// ─── Steps config ─────────────────────────────────────────────────────────────

type Step = 0 | 1 | 2 | 3;
const STEPS = ["Situation financière", "Connaissances", "Objectifs", "Risque & Réaction"];

// ─── Main form ────────────────────────────────────────────────────────────────

function NewProfilForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clientId = Number(searchParams.get("clientId"));

  const [step, setStep] = useState<Step>(0);
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);

  // Step 0 — Situation financière
  const [fin, setFin] = useState<SituationFinanciereDto>({});

  // Step 1 — Connaissances
  const [connaissance, setConnaissance] = useState("");
  const [anneesExp, setAnneesExp] = useState("");
  const [expChecked, setExpChecked] = useState<Record<string, boolean>>({});

  // Step 2 — Objectifs
  const [objectif, setObjectif] = useState("");
  const [horizon, setHorizon] = useState("");

  // Step 3 — Risque
  const [tolerance, setTolerance] = useState("");
  const [reaction, setReaction] = useState("");
  const [consentement, setConsentement] = useState(false);

  // Redirect if no clientId
  useEffect(() => {
    if (!clientId) router.replace("/clients");
  }, [clientId, router]);

  // Per-step validation
  const stepErrors = (): string[] => {
    const errs: string[] = [];
    if (step === 0) {
      if (!fin.trancheRevenuMensuel)    errs.push("revenu");
      if (!fin.tranchePatrimoine)       errs.push("patrimoine");
      if (!fin.partRevenuInvestissable) errs.push("partInvestissable");
      if (fin.endettementSignificatif === undefined) errs.push("endettement");
    }
    if (step === 1) {
      if (!connaissance) errs.push("connaissance");
      if (anneesExp !== "" && (Number(anneesExp) < 0 || Number(anneesExp) > 60)) errs.push("anneesExp");
    }
    if (step === 2) {
      if (!objectif) errs.push("objectif");
      if (!horizon)  errs.push("horizon");
    }
    if (step === 3) {
      if (!tolerance)    errs.push("tolerance");
      if (!reaction)     errs.push("reaction");
      if (!consentement) errs.push("consentement");
    }
    return errs;
  };

  const errors = touched ? stepErrors() : [];
  const hasError = (field: string) => errors.includes(field);

  const handleNext = () => {
    setTouched(true);
    if (stepErrors().length > 0) return;
    setTouched(false);
    setStep((s) => (s + 1) as Step);
  };

  const handleBack = () => {
    setTouched(false);
    setStep((s) => (s - 1) as Step);
  };

  const handleSubmit = async () => {
    setTouched(true);
    if (stepErrors().length > 0) return;
    setLoading(true);
    setSubmitError("");
    try {
      const payload: ProfilInvestisseurRequest = {
        clientId,
        situationFinanciere: fin,
        niveauConnaissance: connaissance as ProfilInvestisseurRequest["niveauConnaissance"],
        anneesExperience: anneesExp ? Number(anneesExp) : undefined,
        experienceBoursiere:   expChecked.experienceBoursiere   || false,
        experienceFonds:       expChecked.experienceFonds       || false,
        experienceObligations: expChecked.experienceObligations || false,
        experienceImmobilier:  expChecked.experienceImmobilier  || false,
        objectifPrincipal: objectif  as ProfilInvestisseurRequest["objectifPrincipal"],
        horizon:           horizon   as ProfilInvestisseurRequest["horizon"],
        toleranceRisque:   tolerance as ProfilInvestisseurRequest["toleranceRisque"],
        reactionPerte:     reaction  as ProfilInvestisseurRequest["reactionPerte"],
      };
      const res = await profilApi.create(payload);
      router.push(`/profil/${res.data.id}`);
    } catch {
      setSubmitError("Erreur lors de la soumission. Vérifiez les données.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 820 }}>
      <Link href={`/clients/${clientId}`} className="btn btn-outline btn-sm" style={{ marginBottom: "1rem" }}>
        <ArrowLeft size={14} />
        Retour
      </Link>

      <div className="card">
        <h1 className="page-title" style={{ marginBottom: "1.5rem" }}>Questionnaire de profilage</h1>

        {/* ── Wizard steps ── */}
        <div className="wizard-steps" style={{ marginBottom: "2rem" }}>
          {STEPS.map((label, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div className={`step-circle ${i < step ? "done" : i === step ? "active" : ""}`}>
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span className={`step-label ${i === step ? "active" : ""}`}>{label}</span>
              {i < STEPS.length - 1 && (
                <div className={`step-line ${i < step ? "done" : ""}`} style={{ flex: 1 }} />
              )}
            </div>
          ))}
        </div>

        {submitError && <div className="alert alert-error">{submitError}</div>}

        {/* ── Step 0: Situation financière ── */}
        {step === 0 && (
          <div>
            <p style={{ fontSize: "0.875rem", color: "var(--gray-600)", marginBottom: "1.5rem" }}>
              Ces informations sont essentielles pour évaluer votre capacité d'investissement.
            </p>

            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quel est votre revenu mensuel net ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {revenuOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={fin.trancheRevenuMensuel === o.value}
                    error={hasError("revenu")}
                    onSelect={() => setFin((p) => ({ ...p, trancheRevenuMensuel: o.value as SituationFinanciereDto["trancheRevenuMensuel"] }))} />
                ))}
              </div>
              {hasError("revenu") && <FieldError msg="Veuillez sélectionner votre tranche de revenu." />}
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quel est votre patrimoine total estimé ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {patrimoineOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={fin.tranchePatrimoine === o.value}
                    error={hasError("patrimoine")}
                    onSelect={() => setFin((p) => ({ ...p, tranchePatrimoine: o.value as SituationFinanciereDto["tranchePatrimoine"] }))} />
                ))}
              </div>
              {hasError("patrimoine") && <FieldError msg="Veuillez sélectionner votre tranche de patrimoine." />}
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quelle part de votre revenu pouvez-vous investir ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {partInvestissableOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={fin.partRevenuInvestissable === o.value}
                    error={hasError("partInvestissable")}
                    onSelect={() => setFin((p) => ({ ...p, partRevenuInvestissable: o.value as SituationFinanciereDto["partRevenuInvestissable"] }))} />
                ))}
              </div>
              {hasError("partInvestissable") && <FieldError msg="Veuillez sélectionner la part investissable." />}
            </div>

            <div style={{ marginBottom: "0.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Avez-vous un endettement significatif ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", maxWidth: 400 }}>
                {endettementOptions.map((o) => (
                  <OptionCard key={o.value} option={o}
                    selected={fin.endettementSignificatif !== undefined && String(fin.endettementSignificatif) === o.value}
                    error={hasError("endettement")}
                    onSelect={() => setFin((p) => ({ ...p, endettementSignificatif: o.value === "true" }))} />
                ))}
              </div>
              {hasError("endettement") && <FieldError msg="Veuillez répondre à cette question." />}
            </div>
          </div>
        )}

        {/* ── Step 1: Connaissances ── */}
        {step === 1 && (
          <div>
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quel est votre niveau de connaissance des marchés financiers ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {connaissanceOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={connaissance === o.value}
                    error={hasError("connaissance")}
                    onSelect={() => setConnaissance(o.value)} />
                ))}
              </div>
              {hasError("connaissance") && <FieldError msg="Veuillez sélectionner votre niveau de connaissance." />}
            </div>

            <div className="form-group" style={{ maxWidth: 260, marginBottom: "1.5rem" }}>
              <label>Années d'expérience en investissement</label>
              <input
                type="number" min={0} max={60} placeholder="0"
                value={anneesExp}
                onChange={(e) => setAnneesExp(e.target.value)}
                style={hasError("anneesExp") ? { borderColor: "var(--danger)" } : undefined}
              />
              {hasError("anneesExp") && <FieldError msg="Valeur entre 0 et 60 ans." />}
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

        {/* ── Step 2: Objectifs ── */}
        {step === 2 && (
          <div>
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quel est votre objectif principal d'investissement ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {objectifOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={objectif === o.value}
                    error={hasError("objectif")}
                    onSelect={() => setObjectif(o.value)} />
                ))}
              </div>
              {hasError("objectif") && <FieldError msg="Veuillez sélectionner un objectif." />}
            </div>

            <div>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Sur quel horizon envisagez-vous cet investissement ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {horizonOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={horizon === o.value}
                    error={hasError("horizon")}
                    onSelect={() => setHorizon(o.value)} />
                ))}
              </div>
              {hasError("horizon") && <FieldError msg="Veuillez sélectionner un horizon." />}
            </div>
          </div>
        )}

        {/* ── Step 3: Risque & Réaction ── */}
        {step === 3 && (
          <div>
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quelle est votre tolérance au risque ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {toleranceOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={tolerance === o.value}
                    error={hasError("tolerance")}
                    onSelect={() => setTolerance(o.value)} />
                ))}
              </div>
              {hasError("tolerance") && <FieldError msg="Veuillez sélectionner votre tolérance au risque." />}
            </div>

            <div>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Si votre portefeuille perd 20% de sa valeur, quelle est votre réaction ? <span style={{ color: "var(--danger)" }}>*</span>
              </p>
              <div className="option-grid">
                {reactionOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={reaction === o.value}
                    error={hasError("reaction")}
                    onSelect={() => setReaction(o.value)} />
                ))}
              </div>
              {hasError("reaction") && <FieldError msg="Veuillez sélectionner votre réaction." />}
            </div>

            {/* Consentement */}
            <div style={{
              marginTop: "1.75rem",
              padding: "1rem 1.25rem",
              borderRadius: 10,
              border: `1.5px solid ${hasError("consentement") ? "var(--danger)" : consentement ? "var(--navy)" : "var(--gray-200)"}`,
              background: consentement ? "rgba(15,45,94,0.04)" : "var(--gray-50)",
              cursor: "pointer",
              display: "flex",
              alignItems: "flex-start",
              gap: "0.75rem",
            }} onClick={() => setConsentement((v) => !v)}>
              <div style={{
                width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1,
                border: `2px solid ${consentement ? "var(--navy)" : "var(--gray-400)"}`,
                background: consentement ? "var(--navy)" : "var(--white)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {consentement && <Check size={12} color="white" />}
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--gray-800)", lineHeight: 1.6, userSelect: "none" }}>
                J'autorise la structure à <strong>collecter, traiter et conserver</strong> mes données personnelles et financières
                dans le cadre de la détermination de mon profil investisseur, conformément à la politique de confidentialité en vigueur.
              </p>
            </div>
            {hasError("consentement") && <FieldError msg="Vous devez accepter la collecte de vos données pour continuer." />}
          </div>
        )}

        {/* ── Navigation ── */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "2rem", paddingTop: "1.25rem", borderTop: "1px solid var(--gray-100)" }}>
          <button className="btn btn-outline" onClick={handleBack} disabled={step === 0}>
            <ArrowLeft size={16} />
            Précédent
          </button>

          {step < 3 ? (
            <button className="btn btn-primary" onClick={handleNext}>
              Suivant
              <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn btn-gold" onClick={handleSubmit} disabled={loading || !consentement}>
              <Check size={16} />
              {loading ? "Calcul en cours..." : "Obtenir mon profil"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NewProfilPage() {
  return (
    <Suspense>
      <NewProfilForm />
    </Suspense>
  );
}
