import express from "express";
import auth from "../middlewares/auth.js";
import { prisma } from "../db.js";
import { summarizeDebate } from "../services/summarizeDebate.js";

const router = express.Router();

// garante que a sala exista
async function ensureRoom(slug) {
  let room = await prisma.room.findUnique({ where: { slug } });
  if (!room) room = await prisma.room.create({ data: { slug } });
  return room;
}

// GET mensagens
router.get("/:slug/messages", auth, async (req, res) => {
  const { slug } = req.params;
  const room = await ensureRoom(slug);
  const messages = await prisma.message.findMany({
    where: { roomId: room.id },
    orderBy: { createdAt: "asc" },
    include: { author: true }
  });
  res.json(messages.map(m => ({
    id: m.id,
    content: m.content,
    createdAt: m.createdAt,
    author: m.author ? { id: m.author.id, email: m.author.email, name: m.author.name } : null
  })));
});

// POST mensagem
router.post("/:slug/messages", auth, async (req, res) => {
  const { slug } = req.params;
  const { content } = req.body || {};
  if (!content || !content.trim()) return res.status(400).json({ error: "content_required" });

  const room = await ensureRoom(slug);
  const msg = await prisma.message.create({
    data: { content, authorId: req.user?.id || null, roomId: room.id }
  });
  res.status(201).json({ id: msg.id, content: msg.content, createdAt: msg.createdAt });
});

// POST summary (sempre responde; se IA falhar, usa fallback)
router.post("/:slug/summary", auth, async (req, res) => {
  try {
    const { slug } = req.params;
    const room = await ensureRoom(slug);
    const messages = await prisma.message.findMany({
      where: { roomId: room.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      include: { author: true },
      take: 100
    });
    const summary = await summarizeDebate(messages.reverse());
    res.json({ summary });
  } catch (err) {
    console.error("[/rooms/:slug/summary] error:", err);
    res.json({ summary: "Resumo indisponível no momento (fallback)." });
  }
});

export default router;
