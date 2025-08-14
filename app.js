require('dotenv').config();
const express = require('express');
const cors = require('cors');
const {formidable} = require('formidable');
const fs = require('fs');
const { extractTextFromPdf } = require('./utils/pdf-utils');
const { chunkTextByPages } = require('./utils/chunker');
const { getEmbedding } = require('./utils/embeddings');
const redis = require('./utils/redis-client');
const { v4: uuidv4 } = require('uuid');
const os = require('os'); 

const app = express();
app.use(cors());

app.post('/upload', (req, res) => {
  const ctype = req.headers['content-type'] || '';
  if (!ctype.includes('multipart/form-data')) {
    return res.status(415).json({
      error: 'Expecting multipart/form-data. In Postman: Body > form-data, field name "pdf" (type File). Do NOT set Content-Type manually.'
    });
  }

  const form = formidable({
    multiples: false,
    keepExtensions: true,
    uploadDir: os.tmpdir(),       
    maxFileSize: 50 * 1024 * 1024 
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error('Formidable parse error:', err);
      return res.status(400).json({ error: err.message });
    }

    try {
      const pdfFile = Array.isArray(files.pdf) ? files.pdf[0] : files.pdf;
      if (!pdfFile?.filepath) {
        return res.status(400).json({
          error: 'No file found under field "pdf".'
        });
      }

      const sessionId = uuidv4();
      const pdfPath = pdfFile.filepath;

      const text = await extractTextFromPdf(pdfPath);
      const chunks = chunkTextByPages(text);

      const embeddings = [];
      for (const chunk of chunks) {
        const emb = await getEmbedding(chunk);        
        embeddings.push({ chunk, embedding: emb });
      }
      await redis.set(sessionId, JSON.stringify(embeddings), { EX: 3600 });
      try { fs.unlinkSync(pdfPath); } catch {}
      res.json({ sessionId, chunks: chunks.length });
    } catch (e) {
      console.error('Upload processing error:', e);
      res.status(500).json({ error: 'Server error while processing PDF' });
    }
  });
});

app.post('/ask', express.json(), async (req, res) => {
    const { sessionId, question } = req.body;

    const stored = await redis.get(sessionId);
    if (!stored) return res.status(404).json({ error: "Session expired or not found" });

    const embeddings = JSON.parse(stored);
    const qEmbedding = await getEmbedding(question);

    function cosineSimilarity(a, b) {
        let dot = 0.0, normA = 0.0, normB = 0.0;
        for (let i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    const bestChunk = embeddings
        .map(e => ({ chunk: e.chunk, score: cosineSimilarity(qEmbedding, e.embedding) }))
        .sort((a, b) => b.score - a.score)[0].chunk;

    const completion = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: "Answer based only on provided text." },
                { role: "user", content: `Context: ${bestChunk}\n\nQuestion: ${question}` }
            ]
        })
    });

    const data = await completion.json();
    if (data.choices) {
      return res.json({ answer: data.choices[0].message.content });
    } else {
      return res.json({ answer: data.error.message });
    } 
});

app.listen(8000, () => console.log("Server running on http://localhost:8000"));
