import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const API = "http://localhost:4100";

function useToken() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const save = (t) => { setToken(t); localStorage.setItem("token", t); };
  const clear = () => { setToken(""); localStorage.removeItem("token"); };
  return { token, save, clear };
}

function App() {
  const { token, save, clear } = useToken();
  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("123456");
  const [name, setName] = useState("Ian");
  const [room, setRoom] = useState("geral");
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [summary, setSummary] = useState("");

  const headers = useMemo(() => ({
    "Content-Type":"application/json",
    "Authorization": `Bearer ${token}`
  }), [token]);

  async function register() {
    await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type":"application/json" },
      body: JSON.stringify({ email, password, name })
    });
    await login();
  }

  async function login() {
    const r = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type":"application/json" },
      body: JSON.stringify({ email, password })
    });
    const j = await r.json();
    if (j.token) save(j.token);
  }

  async function loadMessages() {
    const r = await fetch(`${API}/rooms/${room}/messages`, { headers });
    const j = await r.json();
    setMessages(j);
  }

  async function sendMessage() {
    if (!msg.trim()) return;
    await fetch(`${API}/rooms/${room}/messages`, {
      method: "POST", headers, body: JSON.stringify({ content: msg })
    });
    setMsg("");
    loadMessages();
  }

  async function summarize() {
    const r = await fetch(`${API}/rooms/${room}/summary`, { method:"POST", headers });
    const j = await r.json();
    setSummary(j.summary || "");
  }

  useEffect(() => { if (token) loadMessages(); }, [token, room]);

  return (
    <div className="min-h-screen p-6">
      <header className="max-w-5xl mx-auto mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Plataforma de Debate com IA</h1>
        <div className="flex gap-2">
          {!token ? (
            <>
              <input className="px-2 py-1 rounded bg-slate-800" placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
              <input className="px-2 py-1 rounded bg-slate-800" placeholder="senha" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
              <input className="px-2 py-1 rounded bg-slate-800" placeholder="nome" value={name} onChange={e=>setName(e.target.value)} />
              <button className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500" onClick={register}>Registrar</button>
              <button className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500" onClick={login}>Login</button>
            </>
          ) : (
            <button className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500" onClick={clear}>Sair</button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
        <section className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <input className="px-3 py-2 rounded bg-slate-800 w-48" value={room} onChange={e=>setRoom(e.target.value)} placeholder="sala (slug)"/>
            <button className="px-3 py-2 rounded bg-sky-600 hover:bg-sky-500" onClick={loadMessages}>Carregar</button>
          </div>

          <div className="rounded-2xl p-4 bg-slate-900/60 shadow-lg border border-slate-800 min-h-[360px]">
            <h2 className="font-semibold mb-3">Mensagens</h2>
            <div className="space-y-2 max-h-[420px] overflow-auto pr-1">
              {messages.map(m => (
                <div key={m.id} className="p-3 rounded-xl bg-slate-800/60">
                  <div className="text-xs text-slate-400">{new Date(m.createdAt).toLocaleString()}</div>
                  <div className="text-sm opacity-80">{m.author?.name || m.author?.email || "anônimo"}</div>
                  <div className="text-base">{m.content}</div>
                </div>
              ))}
              {!messages.length && <div className="text-slate-400">Sem mensagens ainda…</div>}
            </div>
          </div>

          <div className="flex gap-2">
            <input className="flex-1 px-3 py-2 rounded bg-slate-800" placeholder="Escreva sua mensagem…" value={msg} onChange={e=>setMsg(e.target.value)} />
            <button className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500" onClick={sendMessage}>Enviar</button>
            <button className="px-4 py-2 rounded bg-violet-600 hover:bg-violet-500" onClick={summarize}>Resumir IA</button>
          </div>
        </section>

        <aside className="space-y-3">
          <div className="rounded-2xl p-4 bg-slate-900/60 shadow-lg border border-slate-800">
            <h2 className="font-semibold mb-3">Resumo do Debate</h2>
            <pre className="whitespace-pre-wrap text-sm text-slate-300">{summary || "Clique em 'Resumir IA' para gerar."}</pre>
          </div>
        </aside>
      </main>

      <footer className="max-w-5xl mx-auto mt-10 text-sm text-slate-500">
        API: {API} • Web: http://localhost:3200
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
