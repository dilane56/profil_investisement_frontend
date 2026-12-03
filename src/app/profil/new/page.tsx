"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { profilApi, ProfilInvestisseurRequest, SituationFinanciereDto } from "@/lib/api";

// ─── Step data ────────────────────────────────────────────────────────────────

const horizonOptions = [
  { value: "COURT_TERME", title: "Court terme", desc: "Moins de 2 ans" },
  { value: "MOYEN_TERME", title: "Moyen terme", desc: "2 à 5 ans" },
  { value: "LONG_TERME",  title: "Long terme",  desc: "Plus de 5 ans" },
];

const objectifOptions = [
  { value: "PRESERVATION_CAPITAL", title: "Préservation du capital", desc: "Sécurité avant tout" },
  { value: "REVENU_REGULIER",      title: "Revenu régulier",         desc: "Dividendes et coupons" },
  { value: "CROISSANCE_MODEREE",   title: "Croissance modérée",      desc: "Équilibre rendement/risque" },
  { value: "CROISSANCE_ELEVEE",    title: "Croissance élevée",       desc: "Maximiser la performance" },
  { value: "SPECULATION",          title: "Spéculation",             desc: "Opportunités à court terme" },
];

const connaissanceOptions = [
  { value: "AUCUNE",        title: "Aucune",         desc: "Pas de connaissance financière" },
  { value: "BASIQUE",       title: "Basique",         desc: "Notions générales" },
  { value: "INTERMEDIAIRE", title: "Intermédiaire",   desc: "Connaissance des marchés" },
  { value: "AVANCE",        title: "Avancé",          desc: "Expérience significative" },
  { value: "EXPERT",        title: "Expert",          desc: "Professionnel de la finance" },
];

const reactionOptions = [
  { value: "VENDRE_IMMEDIATEMENT",  title: "Vendre immédiatement",    desc: "Éviter d'autres pertes" },
  { value: "ATTENDRE_RECUPERATION", title: "Attendre la récupération", desc: "Patience jusqu'au rebond" },
  { value: "INDIFFERENT",           title: "Indifférent",              desc: "Pas de réaction particulière" },
  { value: "INVESTIR_DAVANTAGE",    title: "Investir davantage",       desc: "Profiter de la baisse" },
];

const toleranceOptions = [
  { value: "FAIBLE",  title: "Faible",  desc: "Accepte peu de volatilité" },
  { value: "MODEREE", title: "Modérée", desc: "Tolère des fluctuations raisonnables" },
  { value: "ELEVEE",  title: "Élevée",  desc: "À l'aise avec une forte volatilité" },
];

const experiences = [
  { key: "experienceBoursiere",   label: "Actions / Bourse" },
  { key: "experienceFonds",       label: "Fonds de placement" },
  { key: "experienceObligations", label: "Obligations" },
  { key: "experienceImmobilier",  label: "Immobilier" },
];

// ─── Component ────────────────────────────────────────────────────────────────

type Step = 0 | 1 | 2 | 3;

const STEPS = ["Situation financière", "Connaissances", "Objectifs", "Risque & Réaction"];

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

function NewProfilForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clientId = Number(searchParams.get("clientId"));

  const [step, setStep] = useState<Step>(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

  const canNext = () => {
    if (step === 1) return !!connaissance;
    if (step === 2) return !!objectif && !!horizon;
    if (step === 3) return !!tolerance && !!reaction;
    return true;
  };

  const handleSubmit = async () => {
    if (!clientId) { setError("Client non spécifié."); return; }
    setLoading(true);
    setError("");
    try {
      const payload: ProfilInvestisseurRequest = {
        clientId,
        situationFinanciere: fin,
        niveauConnaissance: connaissance as ProfilInvestisseurRequest["niveauConnaissance"],
        anneesExperience: anneesExp ? Number(anneesExp) : undefined,
        experienceBoursiere: expChecked.experienceBoursiere || false,
        experienceFonds: expChecked.experienceFonds || false,
        experienceObligations: expChecked.experienceObligations || false,
        experienceImmobilier: expChecked.experienceImmobilier || false,
        objectifPrincipal: objectif as ProfilInvestisseurRequest["objectifPrincipal"],
        horizon: horizon as ProfilInvestisseurRequest["horizon"],
        toleranceRisque: tolerance as ProfilInvestisseurRequest["toleranceRisque"],
        reactionPerte: reaction as ProfilInvestisseurRequest["reactionPerte"],
      };
      const res = await profilApi.create(payload);
      router.push(`/profil/${res.data.id}`);
    } catch {
      setError("Erreur lors de la soumission. Vérifiez les données.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 800 }}>
      <Link href={clientId ? `/clients/${clientId}` : "/clients"} className="btn btn-outline btn-sm" style={{ marginBottom: "1rem" }}>
        <ArrowLeft size={14} />
        Retour
      </Link>

      <div className="card">
        <h1 className="page-title" style={{ marginBottom: "1.5rem" }}>Questionnaire de profilage</h1>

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

        {/* ── Step 0: Situation financière ── */}
        {step === 0 && (
          <div>
            <p style={{ fontSize: "0.875rem", color: "var(--gray-600)", marginBottom: "1.25rem" }}>
              Ces informations nous permettent d'évaluer votre capacité d'investissement. Tous les champs sont optionnels.
            </p>
            <div className="form-grid">
              <div className="form-group">
                <label>Revenu mensuel</label>
                <select value={fin.trancheRevenuMensuel || ""} onChange={(e) => setFin((p) => ({ ...p, trancheRevenuMensuel: e.target.value as SituationFinanciereDto["trancheRevenuMensuel"] || undefined }))}>
                  <option value="">— Non précisé —</option>
                  <option value="MOINS_DE_150000">Moins de 150 000 FCFA</option>
                  <option value="ENTRE_150000_ET_500000">150 000 – 500 000 FCFA</option>
                  <option value="ENTRE_500000_ET_1000000">500 000 – 1 000 000 FCFA</option>
                  <option value="ENTRE_1000000_ET_1500000">1 000 000 – 1 500 000 FCFA</option>
                  <option value="PLUS_DE_1500000">Plus de 1 500 000 FCFA</option>
                </select>
              </div>
              <div className="form-group">
                <label>Patrimoine total</label>
                <select value={fin.tranchePatrimoine || ""} onChange={(e) => setFin((p) => ({ ...p, tranchePatrimoine: e.target.value as SituationFinanciereDto["tranchePatrimoine"] || undefined }))}>
                  <option value="">— Non précisé —</option>
                  <option value="MOINS_DE_1000000">Moins de 1 000 000 FCFA</option>
                  <option value="ENTRE_1000000_ET_5000000">1 000 000 – 5 000 000 FCFA</option>
                  <option value="ENTRE_5000000_ET_20000000">5 000 000 – 20 000 000 FCFA</option>
                  <option value="ENTRE_20000000_ET_50000000">20 000 000 – 50 000 000 FCFA</option>
                  <option value="PLUS_DE_50000000">Plus de 50 000 000 FCFA</option>
                </select>
              </div>
              <div className="form-group">
                <label>Part du revenu investissable</label>
                <select value={fin.partRevenuInvestissable || ""} onChange={(e) => setFin((p) => ({ ...p, partRevenuInvestissable: e.target.value as SituationFinanciereDto["partRevenuInvestissable"] || undefined }))}>
                  <option value="">— Non précisé —</option>
                  <option value="MOINS_DE_10_POURCENT">Moins de 10%</option>
                  <option value="ENTRE_10_ET_25_POURCENT">10% – 25%</option>
                  <option value="ENTRE_25_ET_50_POURCENT">25% – 50%</option>
                  <option value="PLUS_DE_50_POURCENT">Plus de 50%</option>
                </select>
              </div>
              <div className="form-group">
                <label>Endettement significatif</label>
                <select
                  value={fin.endettementSignificatif === undefined ? "" : String(fin.endettementSignificatif)}
                  onChange={(e) => setFin((prev) => ({ ...prev, endettementSignificatif: e.target.value === "" ? undefined : e.target.value === "true" }))}
                >
                  <option value="">— Non précisé —</option>
                  <option value="false">Non</option>
                  <option value="true">Oui</option>
                </select>
              </div>
              <div className="form-group">
                <label>Investissement part importante du patrimoine</label>
                <select
                  value={fin.investissementPartImportante === undefined ? "" : String(fin.investissementPartImportante)}
                  onChange={(e) => setFin((prev) => ({ ...prev, investissementPartImportante: e.target.value === "" ? undefined : e.target.value === "true" }))}
                >
                  <option value="">— Non précisé —</option>
                  <option value="false">Non</option>
                  <option value="true">Oui</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 1: Connaissances ── */}
        {step === 1 && (
          <div>
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quel est votre niveau de connaissance des marchés financiers ?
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

        {/* ── Step 2: Objectifs ── */}
        {step === 2 && (
          <div>
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quel est votre objectif principal d'investissement ?
              </p>
              <div className="option-grid">
                {objectifOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={objectif === o.value} onSelect={() => setObjectif(o.value)} />
                ))}
              </div>
            </div>

            <div>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Sur quel horizon envisagez-vous cet investissement ?
              </p>
              <div className="option-grid">
                {horizonOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={horizon === o.value} onSelect={() => setHorizon(o.value)} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 3: Risque & Réaction ── */}
        {step === 3 && (
          <div>
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Quelle est votre tolérance au risque ?
              </p>
              <div className="option-grid">
                {toleranceOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={tolerance === o.value} onSelect={() => setTolerance(o.value)} />
                ))}
              </div>
            </div>

            <div>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", marginBottom: "0.75rem" }}>
                Si votre portefeuille perd 20% de sa valeur, quelle est votre réaction ?
              </p>
              <div className="option-grid">
                {reactionOptions.map((o) => (
                  <OptionCard key={o.value} option={o} selected={reaction === o.value} onSelect={() => setReaction(o.value)} />
                ))}
              </div>
            </div>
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

          {step < 3 ? (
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
  );
}

export default function NewProfilPage() {
  return (
    <Suspense>
      <NewProfilForm />
    </Suspense>
  );
}
