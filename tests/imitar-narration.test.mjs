import test from 'node:test';
import assert from 'node:assert/strict';
import { start, mark, commands } from '../src/imitar/session.mjs';
import { createNarration } from '../src/imitar/narration.mjs';

function setup() {
  const sources = [];
  let speaking = false;
  const audio = new EventTarget();
  audio.paused = true;
  audio.pause = () => { audio.paused = true; };
  audio.play = async () => {
    assert.ok(audio.paused);
    assert.equal(audio.currentTime, 0);
    sources.push(audio.src);
    audio.paused = false;
    audio.dispatchEvent(new Event('playing'));
  };
  const voice = createNarration(audio, value => { speaking = value; });
  return { audio, voice, sources, speaking: () => speaking };
}

test('Cada comando aceita replay. Só a quinta marca toca a despedida e ela não se repete', async () => {
  const { audio, voice, sources, speaking } = setup();
  let state = start();
  for (let i = 0; i < commands.length; i++) {
    await voice.play(state);
    audio.currentTime = 2;
    await voice.play(state);
    assert.deepEqual(sources.slice(-2), Array(2).fill(`./imitar/${i + 1}.wav`));
    state = mark(state, 'Com ajuda');
  }
  await voice.play(state);
  await voice.play(state);
  assert.equal(sources.at(-1), './imitar/6.wav');
  assert.equal(sources.length, 11);
  assert.ok(speaking());
  audio.dispatchEvent(new Event('ended'));
  assert.ok(!speaking());
  await voice.play(start());
  assert.equal(sources.at(-1), './imitar/1.wav');
});

test('Parar em qualquer etapa troca o comando pela despedida curta uma única vez', async () => {
  let state = start();
  for (const command of commands) {
    const { audio, voice, sources, speaking } = setup();
    await voice.play(state);
    const stopped = mark(state, 'Parar');
    await voice.play(stopped);
    await voice.play(stopped);
    assert.equal(sources.length, 2, command);
    assert.equal(sources.at(-1), './imitar/ate-a-proxima.wav');
    assert.ok(!audio.paused && speaking());
    state = mark(state, 'Sozinho');
  }
});

test('A trilha volta em pausa, espera, falha ou saída e baixa novamente ao retomar', async () => {
  const { audio, voice, speaking } = setup();
  await voice.play(start());
  for (const type of ['waiting', 'pause', 'error']) {
    audio.dispatchEvent(new Event(type));
    assert.ok(!speaking());
    audio.dispatchEvent(new Event('playing'));
    assert.ok(speaking());
  }
  voice.stop();
  audio.dispatchEvent(new Event('playing'));
  assert.ok(audio.paused && !speaking());
});
