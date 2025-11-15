import express from 'express';
import cors from 'cors';
import { runLingo } from './utils/lingoCli.js';
import fs from 'fs';
const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/sync/push', async (req, res) => {
  try {
    const out = await runLingo('run'); // basic wrapper
    res.json({ ok: true, out });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

app.get('/api/scan-results', (req, res) => {
  const path = new URL('../cli/scan-results.json', import.meta.url).pathname;
  if (!fs.existsSync(path)) return res.json([]);
  res.json(JSON.parse(fs.readFileSync(path,'utf8')));
});

const PORT = 5000;
app.listen(PORT, ()=> console.log('API running on', PORT));
