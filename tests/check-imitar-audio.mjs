import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { commands } from '../src/imitar/session.mjs';
import { clipFor } from '../src/imitar/clips.mjs';

// Observe the real WAV player and the existing post-gain music output.
// Do not replace playback, advance the clock or synthesize media events.
function observe() {
  if (location.search !== '?jogo=mestre-mandou') return;
  localStorage.setItem('evolui-settings', JSON.stringify({ music: true, musicVolume: 0.2 }));
  const probe = window.probe = { plays: [], players: new Set(), loops: 0, ended: [] };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (this.src.endsWith('.wav')) {
      probe.plays.push(this.src.split('/').pop());
      if (!probe.players.has(this)) {
        probe.players.add(this);
        this.addEventListener('ended', () => probe.ended.push(this.currentSrc.split('/').pop()));
      }
      probe.voice = this;
    }
    return play.call(this);
  };
  window.addEventListener('click', () => {
    const context = new AudioContext();
    const source = context.createMediaElementSource(probe.voice);
    probe.meter = context.createAnalyser();
    source.connect(probe.meter).connect(context.destination);
    context.resume();
  }, { capture: true, once: true });
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (target, ...args) {
    if (this instanceof AudioBufferSourceNode && this.loop) {
      probe.loops++;
      probe.gain = target.gain;
      probe.music = this.context.createAnalyser();
      target.connect(probe.music);
    }
    return connect.call(this, target, ...args);
  };
  const stop = AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.stop = function (...args) {
    if (this.loop) probe.stopped = true;
    return stop.apply(this, args);
  };
  probe.peak = meter => {
    if (!meter) return 0;
    const values = new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(values);
    return Math.max(...values.map(Math.abs));
  };
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 820, height: 600 }, reducedMotion: 'reduce', hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.addInitScript(observe);
  await page.goto(server.resolvedUrls.local[0] + '?jogo=mestre-mandou');
  await page.waitForSelector('.progress .filled');
  console.log('WebGL', await page.evaluate(() => document.querySelector('.stage canvas').getContext('webgl2').getParameter(0x1f02)));
  const listen = page.locator('.listen');
  const next = page.locator('footer button').first();
  const wait = (fn, arg) => page.waitForFunction(fn, arg, { polling: 50, timeout: 15000 });
  await listen.tap();
  for (let i = 1; i <= 6; i++) {
    if (i !== 1) await next.tap();
    const name = i + '.wav';
    const title = await page.locator('h1 span').textContent();
    assert.equal(title, i === 6 ? 'Que legal brincar com você!' : commands[i - 1] + '!');
    assert.equal(await page.locator('.stage').getAttribute('data-clip'), clipFor(i === 6 ? 'complete' : i - 1));
    await wait(file => probe.voice.currentSrc.endsWith('/' + file) && !probe.voice.paused &&
      probe.voice.currentTime > 0.25 && probe.peak(probe.meter) > 0.001 &&
      probe.peak(probe.music) > 0 && Math.abs(probe.gain.value - 0.0112) < 0.001, name);
    console.log(name, title, await page.evaluate(() => ({
      seconds: probe.voice.currentTime, voicePeak: probe.peak(probe.meter),
      musicPeak: probe.peak(probe.music), gain: probe.gain.value,
    })));
    if (i === 1) {
      await listen.tap();
      await wait(() => probe.plays.length === 3 && !probe.voice.paused);
    }
    if (i === 6) {
      assert.match(await page.locator('h1').textContent(), /^Muito bem!/);
      assert.equal((await listen.textContent()).trim(), 'Jogar de novo');
    }
    await wait(file => probe.ended.at(-1) === file && probe.gain.value > 0.069, name);
  }
  const done = await page.evaluate(() => ({
    ended: probe.ended, players: probe.players.size, loops: probe.loops, gain: probe.gain.value,
    farewells: probe.plays.filter(name => name === '6.wav').length,
  }));
  console.log('Conclusão', done);
  assert.deepEqual(done.ended, ['1.wav', '2.wav', '3.wav', '4.wav', '5.wav', '6.wav']);
  assert.ok(done.players === 1 && done.loops === 1 && done.farewells === 1);
  await listen.tap();
  await wait(() => probe.voice.currentSrc.endsWith('/1.wav') && !probe.voice.paused);
  await next.tap();
  await wait(() => probe.voice.currentSrc.endsWith('/2.wav') && !probe.voice.paused);
  await page.getByRole('button', { name: 'Parar' }).tap();
  await wait(() => probe.voice.paused);
  await page.locator('.confirm-stop').tap();
  await wait(() => probe.ended.includes('ate-a-proxima.wav'));
  await wait(() => probe.voice.paused && probe.gain.value > 0.069);
  assert.match(await page.locator('h1').textContent(), /incompleta/);
  assert.equal(await page.evaluate(() => probe.plays.filter(n => n === '6.wav').length), 1);
  console.log('Parar com despedida curta. Sequência', await page.evaluate(() => probe.plays));
  await listen.tap();
  await wait(() => !probe.voice.paused && probe.peak(probe.meter) > 0.001);
  await page.evaluate(() => window.addEventListener('pagehide', () => {
    // Console messages from an outgoing document can be dropped by Chromium.
    sessionStorage.setItem('exit', JSON.stringify({ paused: probe.voice.paused, stopped: probe.stopped }));
  }));
  await page.goto(server.resolvedUrls.local[0] + 'imitar/Fredoka-OFL.txt');
  const exit = await page.evaluate(() => JSON.parse(sessionStorage.getItem('exit')));
  assert.deepEqual(exit, { paused: true, stopped: true });
  assert.deepEqual(errors, []);
  console.log('Saída', exit);
} finally {
  await browser.close();
  await server.close();
}
