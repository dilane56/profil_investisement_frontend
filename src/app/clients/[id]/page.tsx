"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, TrendingUp, Trash2, Plus, Calendar } from "lucide-react";
import { clientApi, profilApi, ClientResponse, ProfilInvestisseurResponse } from "@/lib/api";
import ProfilBadge from "@/components/ProfilBadge";

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [client, setClient] = useState<ClientResponse | null>(null);
  const [profils, setProfils] = useState<ProfilInvestisseurResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      clientApi.findById(Number(id)),
      profilApi.findByClient(Number(id)),
    ]).then(([c, p]) => {
      setClient(c.data);
      setProfils(p.data);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleDeleteProfil = async (profilId: number) => {
    if (!confirm("Supprimer ce profil ?")) return;
    await profilApi.delete(profilId);
    setProfils((prev) => prev.filter((p) => p.id !== profilId));
  };

  if (loading) return <div className="spinner" />;
  if (!client) return <div className="page-container"><p>Client introuvable.</p></div>;

  return (
    <div className="page-container" style={{ maxWidth: 900 }}>
      <Link href="/clients" className="btn btn-outline btn-sm" style={{ marginBottom: "1rem" }}>
        <ArrowLeft size={14} />
        Retour aux clients
      </Link>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <div className="card-header">
          <div>
            <h1 className="page-title">{client.prenom} {client.nom}</h1>
            <p className="page-subtitle">{client.email}</p>
          </div>
          <Link href={`/profil/new?clientId=${client.id}`} className="btn btn-gold">
            <Plus size={16} />
            Nouveau profilage
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
          {[
            { label: "Téléphone", value: client.telephone || "—" },
            { label: "Date de naissance", value: client.dateNaissance ? new Date(client.dateNaissance).toLocaleDateString("fr-CH") : "—" },
            { label: "Nationalité", value: client.nationalite || "—" },
            { label: "Situation", value: client.situationProfessionnelle?.replace("_", " ") || "—" },
            { label: "Profession", value: client.profession || "—" },
            { label: "Adresse", value: client.adresse || "—" },
          ].map(({ label, value }) => (
            <div key={label} style={{ padding: "0.75rem", background: "var(--gray-50)", borderRadius: 8 }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--gray-400)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{label}</div>
              <div style={{ fontSize: "0.875rem", color: "var(--gray-800)" }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <TrendingUp size={16} style={{ display: "inline", marginRight: 6 }} />
            Historique des profils ({profils.length})
          </h2>
        </div>

        {profils.length === 0 ? (
          <div className="empty-state">
            <TrendingUp size={40} />
            <p>Aucun profilage effectué</p>
            <Link href={`/profil/new?clientId=${client.id}`} className="btn btn-primary" style={{ marginTop: "1rem" }}>
              Démarrer le questionnaire
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {profils.map((p) => (
              <div key={p.id} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "1rem 1.25rem", border: "1.5px solid var(--gray-100)",
                borderRadius: 10, background: "var(--gray-50)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <ProfilBadge type={p.profilResultat} />
                  <div>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600 }}>Score : {p.scoreTotal} / 19</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--gray-400)", display: "flex", alignItems: "center", gap: 4 }}>
                      <Calendar size={11} />
                      {new Date(p.dateCreation).toLocaleDateString("fr-CH", { day: "2-digit", month: "long", year: "numeric" })}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <Link href={`/profil/${p.id}`} className="btn btn-outline btn-sm">Voir le détail</Link>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProfil(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
