import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./db.js";
import authRouter from "./routes/auth.js";
import roomsRouter from "./routes/rooms.js";

const app = express();
app.use(cors({ origin: "http://localhost:3200" }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/auth", authRouter);
app.use("/rooms", roomsRouter);

const port = process.env.PORT || 4100;

app.listen(port, async () => {
  const exists = await prisma.room.findUnique({ where: { slug: "geral" } });
  if (!exists) await prisma.room.create({ data: { slug: "geral" } });

  if (process.env.OPENAI_API_KEY) {
    console.log("🔑 OpenAI: chave detectada (IA ATIVADA).");
  } else {
    console.log("ℹ️ OpenAI: nenhuma chave definida — usando resumo OFFLINE (sem custo).");
  }

  console.log(`API on http://0.0.0.0:${port}`);
});
