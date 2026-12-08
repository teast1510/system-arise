import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PROOF_DIR = path.join(ROOT_DIR, 'quest-proofs');
const SOUNDS_DIR = path.join(ROOT_DIR, 'alarm-sounds');
const PORT = Number(process.env.PROOF_PORT || 4000);
const MAX_BYTES = 15 * 1024 * 1024;
const AUDIO_EXTS = new Set(['.mp3', '.wav', '.m4a', '.aac', '.ogg']);

fs.mkdirSync(PROOF_DIR, { recursive: true });
fs.mkdirSync(SOUNDS_DIR, { recursive: true });

function ensureDefaultAlarmWav() {
  const existing = fs.readdirSync(SOUNDS_DIR).filter((f) => AUDIO_EXTS.has(path.extname(f).toLowerCase()));
  if (existing.length > 0) return;

  // Synthesize a clean 2-second 16-bit PCM WAV alarm chime (A5 -> C#6 -> E6 pulse)
  const sampleRate = 22050;
  const durationSec = 2;
  const numSamples = sampleRate * durationSec;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  const freqs = [880, 1108.73, 1318.51, 880];
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const step = Math.floor(t * 4) % freqs.length;
    const localT = (t * 4) % 1;
    const env = localT < 0.7 ? Math.sin((localT / 0.7) * Math.PI) : 0;
    const sample = Math.sin(2 * Math.PI * freqs[step] * t) * env * 0.55;
    buf.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }

  fs.writeFileSync(path.join(SOUNDS_DIR, 'system_alarm_default.wav'), buf);
}

ensureDefaultAlarmWav();

function contentTypeFor(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.mp3') return 'audio/mpeg';
  if (ext === '.wav') return 'audio/wav';
  if (ext === '.m4a' || ext === '.aac') return 'audio/mp4';
  if (ext === '.ogg') return 'audio/ogg';
  return 'application/octet-stream';
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'GET' && parsedUrl.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, proofDir: PROOF_DIR, soundsDir: SOUNDS_DIR }));
    return;
  }

  if (req.method === 'GET' && parsedUrl.pathname === '/sounds') {
    ensureDefaultAlarmWav();
    const files = fs
      .readdirSync(SOUNDS_DIR)
      .filter((f) => AUDIO_EXTS.has(path.extname(f).toLowerCase()))
      .sort((a, b) => a.localeCompare(b));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, dir: SOUNDS_DIR, files }));
    return;
  }

  if (req.method === 'GET' && parsedUrl.pathname.startsWith('/sounds/')) {
    const rawName = decodeURIComponent(parsedUrl.pathname.slice('/sounds/'.length));
    const safeName = path.basename(rawName);
    const fullPath = path.join(SOUNDS_DIR, safeName);
    if (!AUDIO_EXTS.has(path.extname(safeName).toLowerCase()) || !fs.existsSync(fullPath)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Sound not found' }));
      return;
    }

    const stat = fs.statSync(fullPath);
    const total = stat.size;
    const range = req.headers.range;
    const mime = contentTypeFor(safeName);

    if (range) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      const start = match ? Number(match[1]) : 0;
      const end = match && match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
      res.writeHead(206, {
        'Content-Type': mime,
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
      });
      fs.createReadStream(fullPath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': total,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(fullPath).pipe(res);
    }
    return;
  }

  if (req.method === 'POST' && parsedUrl.pathname === '/upload') {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
        if (!rawBase64) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'Missing imageBase64' }));
          return;
        }
        const safeTrack = String(body.track || 'quest').replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'quest';
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const filename = `${stamp}_${safeTrack}.jpg`;
        const fullPath = path.join(PROOF_DIR, filename);
        fs.writeFileSync(fullPath, Buffer.from(rawBase64, 'base64'));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, filename }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: false, error: 'Not found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[PC SERVER] Listening on http://0.0.0.0:${PORT}`);
  console.log(`  Proofs -> ${PROOF_DIR}`);
  console.log(`  Sounds -> ${SOUNDS_DIR}`);
});
