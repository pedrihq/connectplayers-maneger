"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Field, StatusMessage, inputClass, btnBase } from "@/components/Shared";

export default function LoginPage() {
  const { login, register } = useStore();
  const router = useRouter();

  const [regName, setRegName] = useState("Pedro");
  const [regEmail, setRegEmail] = useState("phenrinasci@gmail.com");
  const [regPassword, setRegPassword] = useState("");
  const [regStatus, setRegStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [regLoading, setRegLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("phenrinasci@gmail.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginStatus, setLoginStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  async function handleRegister() {
    setRegLoading(true);
    setRegStatus(null);
    const res = await register(regName, regEmail, regPassword);
    setRegStatus({ type: res.ok ? "ok" : "err", text: res.message });
    setRegLoading(false);
  }

  async function handleLogin() {
    setLoginLoading(true);
    setLoginStatus(null);
    const res = await login(loginEmail, loginPassword);
    setLoginStatus({ type: res.ok ? "ok" : "err", text: res.message });
    setLoginLoading(false);
    if (res.ok) {
      setTimeout(() => router.push("/"), 500);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl tracking-wide">Autenticação</h1>
        <p className="mt-1 text-[13px] text-muted">
          Registre uma conta ou entre — o token fica salvo neste navegador e é usado
          automaticamente em todas as outras seções.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-panel p-5">
          <h3 className="mb-3 font-display text-sm tracking-wide text-pitch-bright">
            Registrar
          </h3>
          <div className="flex flex-col gap-3">
            <Field label="Nome">
              <input
                className={inputClass}
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
            </Field>
            <Field label="Email">
              <input
                className={inputClass}
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </Field>
            <Field label="Senha">
              <input
                type="password"
                className={inputClass}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </Field>
            <StatusMessage status={regStatus} />
            <button
              disabled={regLoading}
              onClick={handleRegister}
              className={`${btnBase} bg-pitch text-chalk`}
            >
              {regLoading ? "Enviando..." : "Criar conta"}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-panel p-5">
          <h3 className="mb-3 font-display text-sm tracking-wide text-pitch-bright">
            Entrar
          </h3>
          <div className="flex flex-col gap-3">
            <Field label="Email">
              <input
                className={inputClass}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </Field>
            <Field label="Senha">
              <input
                type="password"
                className={inputClass}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </Field>
            <StatusMessage status={loginStatus} />
            <button
              disabled={loginLoading}
              onClick={handleLogin}
              className={`${btnBase} bg-pitch text-chalk`}
            >
              {loginLoading ? "Entrando..." : "Entrar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
