import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use("/", express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const openai = new OpenAI({
  baseURL: "https://api.deepseek.com", // ✅ Corregido
  apiKey: process.env.DEEPSEEK_API_KEY
});

app.post('/api/traducir', async (req, res) => {
  const { text, targetLang } = req.body;
  if (!text || !targetLang) {
    return res.status(400).json({ error: "Faltan parámetros" });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "Eres un traductor profesional." },
        { role: "system", content: "Solo puedes responder con una traducción directa." },
        { role: "user", content: `Traduce al ${targetLang}: ${text}` }
      ],
      max_tokens: 500
    });

    const translatedText = completion.choices[0].message.content.trim();
    return res.json({ translatedText });

  } catch (error) {
    console.error("Error en la traducción:", error.message);
    return res.status(500).json({ error: "Error al traducir" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor escuchando en http://localhost:${PORT} 🚀`);
});
