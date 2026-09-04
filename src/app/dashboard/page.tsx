"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, TrendingUp, UserPlus, ChevronRight } from "lucide-react";
import { clientApi, ClientResponse } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ProfilBadge from "@/components/ProfilBadge";

export default function DashboardPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<ClientResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientApi.findAll()
      .then((r) => setClients(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="page-subtitle">Bienvenue, {user?.nom}</p>
        </div>
        <Link href="/clients/new" className="btn btn-gold">
          <UserPlus size={16} />
          Nouveau client
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Users size={20} />
          </div>
          <div>
            <div className="stat-value">{clients.length}</div>
            <div className="stat-label">Clients enregistrés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(201,168,76,0.12)", color: "var(--gold)" }}>
            <TrendingUp size={20} />
          </div>
          <div>
            <div className="stat-value" style={{ color: "var(--gold)" }}>4</div>
            <div className="stat-label">Profils disponibles</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Clients récents</h2>
          <Link href="/clients" className="btn btn-outline btn-sm">
            Voir tous
          </Link>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : clients.length === 0 ? (
          <div className="empty-state">
            <Users size={40} />
            <p>Aucun client enregistré</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Email</th>
                  <th>Profession</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {clients.slice(0, 8).map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.prenom} {c.nom}</td>
                    <td style={{ color: "var(--gray-600)" }}>{c.email}</td>
                    <td style={{ color: "var(--gray-600)" }}>{c.profession || "—"}</td>
                    <td>
                      <Link href={`/clients/${c.id}`} className="btn btn-outline btn-sm">
                        <ChevronRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Profil legend */}
      <div className="card" style={{ marginTop: "1rem" }}>
        <h2 className="card-title" style={{ marginBottom: "1rem" }}>Grille des profils</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
          {[
            { type: "PRUDENT" as const, score: "0–6", desc: "Priorité à la sécurité du capital" },
            { type: "EQUILIBRE" as const, score: "7–11", desc: "Équilibre rendement / risque" },
            { type: "DYNAMIQUE" as const, score: "12–15", desc: "Croissance avec risque modéré" },
            { type: "OFFENSIF" as const, score: "16–19", desc: "Maximisation du rendement" },
          ].map(({ type, score, desc }) => (
            <div key={type} style={{ padding: "1rem", borderRadius: 10, background: "var(--gray-50)", border: "1px solid var(--gray-100)" }}>
              <ProfilBadge type={type} />
              <div style={{ fontSize: "0.8rem", color: "var(--gray-600)", marginTop: "0.5rem" }}>
                Score : <strong>{score}</strong>
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--gray-600)", marginTop: "0.2rem" }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
