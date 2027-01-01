require('../lib/env');
const fs = require('fs');
const path = require('path');
const ai = require('../lib/ai');
const gen = require('../lib/gen');
(async () => {
  const brief = process.argv[2] || 'A one-page site for a specialty coffee roastery in Cairo called Roast & Co: hero, a menu of 4 coffees with EGP prices, and a subscribe form that validates the email and shows a success message. Warm dark design.';
  const t0 = Date.now();
  try {
    const out = await ai.generate({
      task: 'codegen', system: gen.systemPrompt('en'),
      prompt: gen.buildPrompt({ brief, type: 'restaurant', name: 'Roast & Co', lang: 'en' }),
      json: true, maxTokens: Number(process.env.GEN_MAX_TOKENS || 16384), temperature: 0.6,
    });
    console.log(`model ${out.provider}:${out.model} in ${((Date.now() - t0) / 1000).toFixed(1)}s, ${out.text.length} chars`);
    const parsed = gen.parseJson(out.text);
    const { files, rejected } = gen.validateFiles(parsed.files);
    console.log('files:', Object.entries(files).map(([k, v]) => `${k} (${v.length})`).join(', '));
    console.log('rejected:', JSON.stringify(rejected));
    console.log('plan:', JSON.stringify(parsed.plan || {}).slice(0, 300));
    const dir = '/tmp/gen-out'; fs.rmSync(dir, { recursive: true, force: true });
    for (const [k, v] of Object.entries(files)) { const p = path.join(dir, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
    console.log('written to', dir, '| index.html present:', !!files['index.html']);
  } catch (e) {
    console.error('FAILED:', e.message);
    if (e.attempts) console.error(JSON.stringify(e.attempts, null, 1));
    process.exitCode = 1;
  }
})();
