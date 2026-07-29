import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import intelligenceRoutes from './routes/intelligence.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000; // Always use port 3000 — the only exposed port
const isProduction = process.env.NODE_ENV === 'production' || !process.env.NODE_ENV;

const app = express();

// ── Middleware ──
app.use(cors());
app.use(express.json());

// ── API Routes ──
app.use('/api/auth', authRoutes);
app.use('/api/intelligence', intelligenceRoutes);

// ── Serve static frontend in production ──
if (isProduction) {
  const distPath = path.join(__dirname, '..', 'dist');
  app.use(express.static(distPath));

  // SPA fallback: send index.html for any non-API route
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

// ── Start ──
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Evermine SellAI server running on port ${PORT}`);
});
