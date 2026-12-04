// node render.js jobs.json [workerIndex workerCount] [--preview]
// Each job: {out, spec:{type,dur,...}}. Writes MOV (PNG codec, rgba, 30 fps).
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = __dirname, FPS = 30;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.otf': 'font/otf', '.woff2': 'font/woff2' };

function serve() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(r);
    }).listen(0, () => res(s));
  });
}

(async () => {
  const [jobsFile, wi = '0', wc = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const stills = process.argv.includes('--stills');
  const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8')).filter((_, i) => i % +wc === +wi);
  const srv = await serve();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGE', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/page.html`);
  await page.evaluate(() => window.ready);
  for (const job of jobs) {
    fs.mkdirSync(path.dirname(job.out), { recursive: true });
    const t0 = Date.now();
    if (stills) {
      for (const t of job.stills || [job.spec.dur * 0.6]) {
        const b64 = await page.evaluate(([s, t]) => { window.renderFrame(s, t); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, [job.spec, t]);
        fs.writeFileSync(job.out.replace(/\.mov$/, `_${t.toFixed(2)}.png`), Buffer.from(b64, 'base64'));
      }
      continue;
    }
    const n = Math.round(job.spec.dur * FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'png', '-compression_level', '9', '-pix_fmt', 'rgba', '-r', String(FPS), job.out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
    for (let f = 0; f < n; f++) {
      const b64 = await page.evaluate(([s, t]) => { window.renderFrame(s, t); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, [job.spec, f / FPS]);
      if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await done;
    console.log(`${path.basename(job.out)} ${n}f ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
