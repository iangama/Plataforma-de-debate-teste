export async function summarizeDebate(messages) {
  // ---- Fallback OFFLINE (sempre disponível) ----
  const texts = messages.map(m => m?.content || "").filter(Boolean);
  const authors = [...new Set(messages.map(m => m?.author?.name || m?.author?.email || "anônimo"))];
  const first = texts[0] || "";
  const last  = texts[texts.length - 1] || "";

  const offline = [
    `• Participantes: ${authors.join(", ") || "—"}`,
    `• Total de mensagens: ${texts.length}`,
    `• Abertura: ${first.slice(0, 120)}`,
    `• Encerramento: ${last.slice(0, 120)}`
  ].join("\n");

  // Se não tiver chave, retorna fallback
  if (!process.env.OPENAI_API_KEY) {
    console.warn("⚠️ OPENAI_API_KEY não encontrado — usando resumo offline.");
    return offline;
  }

  // ---- OpenAI (protegido por try/catch) ----
  try {
    const { OpenAI } = await import("openai");
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const transcript = messages
      .map(m => `${m?.author?.name || m?.author?.email || "user"}: ${m?.content || ""}`)
      .join("\n");

    const prompt = `
Resuma o debate abaixo em até 5 tópicos objetivos (português, frases curtas):
---
${transcript}
`.trim();

    const resp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3
    });

    const content = resp?.choices?.[0]?.message?.content?.trim();
    console.log("✅ Resumo gerado pela OpenAI");
    return content || offline;
  } catch (err) {
    console.error("[summarizeDebate] Erro OpenAI:", err.message);
    return offline;
  }
}
