"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { TrendingUp, Lock, Mail } from "lucide-react";
import { authApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface LoginForm {
  email: string;
  motDePasse: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setError("");
    setLoading(true);
    try {
      const res = await authApi.login(data.email, data.motDePasse);
      login(res.data);
      router.push("/dashboard");
    } catch {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <TrendingUp size={24} />
          <span>CBC Bourse</span>
        </div>
        <h1 className="login-title">Connexion</h1>
        <p className="login-subtitle">Accédez à votre espace conseiller</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="form-group">
            <label htmlFor="email">
              <Mail size={12} style={{ display: "inline", marginRight: 4 }} />
              Adresse email
            </label>
            <input
              id="email"
              type="email"
              placeholder="conseiller@cbcbourse.com"
              {...register("email", { required: "Email requis" })}
            />
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="motDePasse">
              <Lock size={12} style={{ display: "inline", marginRight: 4 }} />
              Mot de passe
            </label>
            <input
              id="motDePasse"
              type="password"
              placeholder="••••••••"
              {...register("motDePasse", { required: "Mot de passe requis" })}
            />
            {errors.motDePasse && <span className="form-error">{errors.motDePasse.message}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: "0.5rem", justifyContent: "center", padding: "0.75rem" }}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
