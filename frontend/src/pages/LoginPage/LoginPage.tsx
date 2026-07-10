import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthForm, authApi, type Credentials } from "../../features/auth";
import { tokenStorage } from "../../shared/utils/tokenStorage";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const navigate = useNavigate(); const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/repositories";
  if (tokenStorage.get()) return <Navigate to="/repositories" replace />;
  async function submit(credentials: Credentials) { const response = mode === "login" ? await authApi.login(credentials) : await authApi.register(credentials); tokenStorage.set(response.accessToken); navigate(from, { replace: true }); }
  return <main className={styles.page}><section className={styles.card}><div className={styles.heading}><span className={styles.brand}>CodeShare</span><h1>{mode === "login" ? "Welcome back" : "Create account"}</h1><p>{mode === "login" ? "Sign in to continue to your repositories." : "Register to start reviewing code."}</p></div><div className={styles.tabs}><button className={mode === "login" ? styles.active : ""} onClick={() => setMode("login")}>Login</button><button className={mode === "register" ? styles.active : ""} onClick={() => setMode("register")}>Register</button></div><AuthForm mode={mode} onSubmit={submit} /></section></main>;
}
