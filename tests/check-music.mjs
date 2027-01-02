import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { browser, prepare, errors, external, out } from '../scripts/test-lab.mjs';

// Observe actual decoded sources and sample their output after the volume control.
function observe() {
  window.tracks = [];
  const start = AudioBufferSourceNode.prototype.start;
  const stop = AudioBufferSourceNode.prototype.stop;
  const connect = AudioNode.prototype.connect;
  const outputs = new WeakMap();
  AudioNode.prototype.connect = function (target, ...args) {
    if (this instanceof AudioBufferSourceNode) outputs.set(this, target);
    return connect.call(this, target, ...args);
  };
  AudioBufferSourceNode.prototype.start = function (when = 0, ...args) {
    if (this.loop && !(this.context instanceof OfflineAudioContext)) {
      const gain = outputs.get(this);
      const meter = this.context.createAnalyser();
      gain.connect(meter);
      tracks.push({ node: this, gain, meter, when });
    }
    return start.call(this, when, ...args);
  };
  AudioBufferSourceNode.prototype.stop = function (when = 0) {
    const track = tracks.find(t => t.node === this);
    if (track) track.until = when;
    return stop.call(this, when);
  };
  window.signal = () => {
    const values = new Float32Array(2048);
    tracks.at(-1)?.meter.getFloatTimeDomainData(values);
    return Math.max(...values.map(Math.abs));
  };
}
async function audible(page, count) {
  await page.waitForFunction(n => tracks.length === n && signal() > 0.0001, count);
  const proof = await page.evaluate(async () => {
    const { node, when } = tracks.at(-1);
    const samples = node.buffer.getChannelData(0);
    // Render across the real seam without waiting two minutes per track.
    const offline = new OfflineAudioContext(1, 9600, node.buffer.sampleRate);
    const loop = offline.createBufferSource();
    loop.buffer = node.buffer;
    loop.loop = node.loop;
    loop.connect(offline.destination);
    loop.start(0, node.buffer.duration - 4800 / node.buffer.sampleRate);
    const seam = (await offline.startRendering()).getChannelData(0);
    return {
      restarted: seam.slice(5000).some(value => Math.abs(value) > 0.00001),
      jump: Math.abs(seam[4800] - seam[4799]),
      seconds: node.buffer.duration, peak: signal(),
      edges: [samples[0], samples.at(-1)],
      exclusive: tracks.length === 1 || tracks.at(-2).until <= when,
    };
  });
  console.log(proof);
  assert(proof.seconds > 119 && proof.seconds < 121);
  assert(proof.edges.every(sample => sample === 0));
  assert(proof.exclusive && proof.restarted && proof.jump < 0.001);
}
try {
  const { page, ctx } = await prepare({ width: 1280, height: 900 }, true, false, '#painel');
  const requests = [];
  page.on('request', r => { if (r.url().endsWith('.mp3')) requests.push(r.url()); });
  await ctx.addInitScript(observe);
  await page.reload();
  await page.click('#motion');
  await page.evaluate(() => {
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      constructor() {
        super();
        window.AudioContext = Original;
        this.close();
        throw new DOMException('Gesture blocked', 'NotAllowedError');
      }
    };
  });
  assert.equal(await page.isChecked('#opt-music'), false);
  assert.equal(requests.length, 0);
  await page.check('#opt-music');
  assert.equal(requests.length, 0);
  await page.keyboard.press('Tab');
  await audible(page, 1);
  assert.match(requests[0], /painel-/);
  await page.check('#opt-sound');
  await page.locator('#music-volume').press('ArrowRight');
  await page.locator('#volume').press('ArrowLeft');
  await page.screenshot({ path: out + '/ajustes.png' });
  await page.reload();
  await page.waitForSelector('#motion');
  assert.equal(await page.evaluate(() => tracks.length), 0);
  await page.click('#motion');
  await audible(page, 1);
  assert.equal(await page.inputValue('#music-volume'), '25');
  assert.equal(await page.inputValue('#volume'), '45');
  assert(await page.isChecked('#opt-sound'));
  await page.uncheck('#opt-sound');
  await page.click('#resume-game');
  await page.click('#home');
  await page.waitForSelector('#world canvas');
  await audible(page, 2);
  assert.match(requests.at(-1), /sala-/);
  await page.keyboard.press('Escape');
  await page.click('#atlas-page');
  await audible(page, 3);
  assert.match(requests.at(-1), /painel-/);
  await page.click('#ad-all');
  await page.click('[data-game="voz"]');
  // Headless Chromium lacks a Brazilian voice. Drive the speech events only.
  await page.evaluate(() => {
    speechSynthesis.speak = line => { window.line = line; line.onstart(); };
  });
  await page.click('[data-key="agua"]');
  await page.waitForFunction(() => window.line && tracks.at(-1).gain.gain.value < 0.02);
  await page.evaluate(() => line.onend());
  await page.waitForFunction(() => tracks.at(-1).gain.gain.value > 0.08);
  await page.click('#back');
  await page.click('#motion');
  await page.uncheck('#opt-music');
  await page.waitForFunction(() => signal() === 0);
  assert.equal(await page.evaluate(() => tracks.length), 3);
  await ctx.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await mobile.addInitScript(observe);
  await mobile.context().setOffline(true);
  await mobile.goto(pathToFileURL(resolve('dist/Evolui-Atlas.html')).href);
  await mobile.tap('#motion');
  await mobile.tap('#opt-music');
  await audible(mobile, 1);
  await mobile.screenshot({ path: out + '/ajustes-mobile.png' });
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('OK: painel, sala, lista, voz, persistência, silêncio e HTML offline.');
} finally {
  await browser.close();
}
