import { ProfilType } from "@/lib/api";
import { Shield, Scale, TrendingUp, Zap } from "lucide-react";

const config: Record<ProfilType, { label: string; className: string; icon: React.ReactNode }> = {
  PRUDENT:   { label: "Prudent",   className: "badge badge-prudent",   icon: <Shield size={12} /> },
  EQUILIBRE: { label: "Équilibré", className: "badge badge-equilibre", icon: <Scale size={12} /> },
  DYNAMIQUE: { label: "Dynamique", className: "badge badge-dynamique", icon: <TrendingUp size={12} /> },
  OFFENSIF:  { label: "Offensif",  className: "badge badge-offensif",  icon: <Zap size={12} /> },
};

export default function ProfilBadge({ type }: { type: ProfilType }) {
  const { label, className, icon } = config[type];
  return (
    <span className={className}>
      {icon}
      {label}
    </span>
  );
}
