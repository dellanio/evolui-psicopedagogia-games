import test from 'node:test';
import assert from 'node:assert/strict';
import { speak, stopSpeech } from '../src/voice.mjs';

function device(voices = []) {
  const lines = [];
  const host = {
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text;
      }
    },
    speechSynthesis: {
      getVoices: () => voices,
      speak: (line) => lines.push(line),
      cancel() {
        lines.at(-1)?.onerror();
      },
    },
  };
  return { lines, host };
}

test('a fala prefere a voz brasileira local e usa a frase inteira', (t) => {
  t.after(stopSpeech);
  const brazilian = { lang: 'pt-BR', localService: true };
  const { host, lines } = device([
    { lang: 'pt-BR', localService: false },
    { lang: 'pt-PT', localService: true },
    brazilian,
  ]);
  speak('Preciso de ajuda.', assert.fail, host);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].voice, brazilian);
  assert.equal(lines[0].lang, 'pt-BR');
  assert.equal(lines[0].text, 'Preciso de ajuda.');
  lines[0].onstart();
  lines[0].onend();
});

test('trocar de cartão ou parar ignora os eventos atrasados da frase anterior', (t) => {
  t.after(stopSpeech);
  const { host, lines } = device();
  let warnings = 0;
  const unavailable = () => warnings++;
  speak('Quero água.', unavailable, host);
  speak('Quero uma pausa.', unavailable, host);
  assert.deepEqual(lines.map((line) => line.text), ['Quero água.', 'Quero uma pausa.']);
  lines[0].onerror();
  lines[0].onend();
  assert.equal(warnings, 0);
  lines[1].onerror();
  assert.equal(warnings, 1);
  speak('Quero mais.', unavailable, host);
  stopSpeech();
  lines[2].onerror();
  assert.equal(warnings, 1);
});

test('a falta de síntese informa indisponibilidade uma vez por pedido', (t) => {
  t.after(stopSpeech);
  let warnings = 0;
  const unavailable = () => warnings++;
  speak('', unavailable, {});
  assert.equal(warnings, 0);
  speak('Quero água.', unavailable, {});
  assert.equal(warnings, 1);
  const { host } = device();
  host.speechSynthesis.speak = () => {
    throw new Error('Serviço indisponível');
  };
  speak('Quero uma maçã.', unavailable, host);
  assert.equal(warnings, 2);
});
