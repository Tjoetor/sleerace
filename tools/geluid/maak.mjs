// Maakt de geluiden van tools/geluid/geluiden.json met ElevenLabs (sound-generation) en zet ze klaar in docs/assets/geluid/<naam>.mp3.
// De sleutel zit niet hier: de cloudomgeving voegt de header xi-api-key toe (Network secret voor api.elevenlabs.io).
// Gebruik: NODE_USE_ENV_PROXY=1 node tools/geluid/maak.mjs [naam ...]   (zonder namen: alleen wat nog ontbreekt; --alles: alles opnieuw)
// Nabewerking met ffmpeg: stilte vooraan weg (anders klinkt het te laat), mono, piek op -1 dB, korte fade-out; loops alleen mono + volume.
import fs from 'node:fs'; import { execFileSync, spawnSync } from 'node:child_process';
const SPEC = JSON.parse(fs.readFileSync(new URL('./geluiden.json', import.meta.url)));
const OUT = new URL('../../docs/assets/geluid/', import.meta.url).pathname, RAW = '/tmp/geluid-ruw/';
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true });
const args = process.argv.slice(2), alles = args.includes('--alles'), namen = args.filter((a) => !a.startsWith('--'));
const file = (n) => n.replace(/:/g, '-');
const todo = SPEC.lijst.filter(([n]) => (namen.length ? namen.includes(n) : alles || !fs.existsSync(OUT + file(n) + '.mp3')));
async function gen([naam, sec, tekst]) {
  const loop = tekst.startsWith('LOOP:'), text = (loop ? tekst.slice(5).trim() : tekst) + ', ' + SPEC.stijl;
  const body = { text, duration_seconds: Math.max(0.5, sec), prompt_influence: 0.6, ...(loop ? { loop: true, model_id: 'eleven_text_to_sound_v2' } : {}) };
  for (let poging = 0; poging < 3; poging++) {
    const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', { method: 'POST', headers: { 'Content-Type': 'application/json', 'xi-api-key': 'via-proxy' }, body: JSON.stringify(body) });
    if (r.ok) { fs.writeFileSync(RAW + file(naam) + '.mp3', Buffer.from(await r.arrayBuffer())); return true; }
    console.error(naam, r.status, (await r.text()).slice(0, 200)); await new Promise((res) => setTimeout(res, 2000 * (poging + 1)));
  }
  return false;
}
function bewerk(naam) {
  const inp = RAW + file(naam) + '.mp3', out = OUT + file(naam) + '.mp3', loop = naam.startsWith('loop-');
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', inp]).toString();
  const pre = loop ? 'aformat=channel_layouts=mono' : 'silenceremove=start_periods=1:start_threshold=-45dB,aformat=channel_layouts=mono';
  const st = spawnSync('ffmpeg', ['-hide_banner', '-i', inp, '-af', pre + ',volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;   // volumedetect schrijft naar stderr
  const m = /max_volume: (-?[\d.]+) dB/.exec(st), gain = m ? -1 - +m[1] : 0;
  const fade = loop ? '' : `,afade=t=out:st=${Math.max(0, dur - 0.12).toFixed(2)}:d=0.12`;
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', inp, '-af', `${pre},volume=${gain.toFixed(1)}dB${fade}`, '-ar', '44100', '-b:a', '96k', out]);
}
let ok = 0;
for (let i = 0; i < todo.length; i += 3) {   // drie tegelijk (Starter laat er 3 toe, Free 2: bij 429 volgt een nieuwe poging)
  const part = todo.slice(i, i + 3), res = await Promise.all(part.map(gen));
  part.forEach((p, j) => { if (res[j]) { bewerk(p[0]); ok++; process.stdout.write(p[0] + ' '); } });
}
console.log(`\n${ok}/${todo.length} gemaakt in ${OUT}`);
