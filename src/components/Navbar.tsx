"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LayoutDashboard, Users, LogOut, TrendingUp } from "lucide-react";

const PUBLIC_PATHS = ["/", "/login", "/formulaire", "/resultat"];

const navItems = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/clients",   label: "Clients",          icon: Users },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith("/resultat"));
  if (!user || isPublic) return null;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <TrendingUp size={22} />
        <span>Profil Investisseur</span>
      </div>
      <div className="navbar-links">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`nav-link ${pathname.startsWith(href) ? "active" : ""}`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </div>
      <div className="navbar-user">
        <span className="user-info">
          <span className="user-name">{user.nom}</span>
          <span className="user-role">{user.role}</span>
        </span>
        <button onClick={handleLogout} className="btn-logout" title="Déconnexion">
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
}
