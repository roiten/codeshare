import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthForm } from "./view/AuthForm/AuthForm.tsx";
import { authApi } from "./api/authApi.ts";
import type { Credentials } from "./types.ts";
import { tokenStorage } from "../../shared/utils/tokenStorage.ts";
import styles from "./LoginPage.module.css";

function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  const navigate = useNavigate();
  const location = useLocation();

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? "/repositories";

  async function submit(credentials: Credentials) {
    const response =
      mode === "login"
        ? await authApi.login(credentials)
        : await authApi.register(credentials);

    tokenStorage.set(response.accessToken);
    navigate(from, { replace: true });
  }

  return (
    <div className={styles.page}>
      <div className={styles.terminal} aria-labelledby="auth-title">
        <div className={styles.authSection}>
          <div className={styles.tabs}>
            <button
              className={mode === "login" ? styles.active : ""}
              onClick={() => setMode("login")}
            >
              # sign in
            </button>

            <button
              className={mode === "register" ? styles.active : ""}
              onClick={() => setMode("register")}
            >
              # new account
            </button>
          </div>

          <h1 id="auth-title">
            {mode === "login" ? "codeshare login:" : "create account:"}
          </h1>

          <AuthForm mode={mode} onSubmit={submit} />
        </div>
      </div>
    </div>
  );
}


export {LoginPage}