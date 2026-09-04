"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { UserPlus, Search, Trash2, ChevronRight, Users } from "lucide-react";
import { clientApi, ClientResponse } from "@/lib/api";

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientResponse[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientApi.findAll()
      .then((r) => setClients(r.data))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce client ?")) return;
    await clientApi.delete(id);
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  const filtered = clients.filter((c) =>
    `${c.nom} ${c.prenom} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-subtitle">{clients.length} client(s) enregistré(s)</p>
        </div>
        <Link href="/clients/new" className="btn btn-gold">
          <UserPlus size={16} />
          Nouveau client
        </Link>
      </div>

      <div className="card">
        <div style={{ position: "relative", marginBottom: "1.25rem" }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--gray-400)" }} />
          <input
            placeholder="Rechercher par nom, prénom ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "2.25rem" }}
          />
        </div>

        {loading ? (
          <div className="spinner" />
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Users size={40} />
            <p>{search ? "Aucun résultat" : "Aucun client enregistré"}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Situation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.prenom} {c.nom}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--gray-400)" }}>{c.profession || ""}</div>
                    </td>
                    <td style={{ color: "var(--gray-600)" }}>{c.email}</td>
                    <td style={{ color: "var(--gray-600)" }}>{c.telephone || "—"}</td>
                    <td style={{ color: "var(--gray-600)", fontSize: "0.8rem" }}>
                      {c.situationProfessionnelle?.replace("_", " ") || "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <Link href={`/clients/${c.id}`} className="btn btn-outline btn-sm">
                          <ChevronRight size={14} />
                          Voir
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(c.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
