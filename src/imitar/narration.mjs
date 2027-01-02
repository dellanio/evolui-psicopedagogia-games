// One player owns both commands and the farewell. Replacing a clip cancels
// even a pending play() before another command or a new session can start.
export function createNarration(audio, speaking) {
  let celebrated;
  for (const event of ['playing', 'pause', 'ended', 'error', 'waiting']) {
    audio.addEventListener(event, () => {
      speaking(event === 'playing' && !audio.paused && !audio.ended);
    });
  }

  function stop() {
    audio.pause();
    speaking(false);
  }

  async function play(state) {
    if (state === celebrated) return;
    stop();
    if (state.status !== 'playing') celebrated = state;
    const clip = state.status === 'incomplete' ? 'ate-a-proxima' : state.marks.length + 1;
    audio.src = `./imitar/${clip}.wav`;
    audio.currentTime = 0;
    await audio.play();
  }

  return { play, stop };
}
