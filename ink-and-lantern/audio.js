/* Voice clips, impact sounds and optional record-and-compare. */
(function (root) {
  const player = new Audio();
  let queue = [], ctx = null, mine = null, recorder = null, token = 0;

  function next(slow) {
    const key = queue.shift();
    if (!key) return;
    player.src = `audio/${key}.mp3`;
    player.defaultPlaybackRate = player.playbackRate = slow ? 0.65 : 1; // browsers keep the pitch
    player.onended = () => next(slow);
    const mineToken = token;
    player.play().catch(() => {
      if (mineToken !== token) return;
      document.dispatchEvent(new CustomEvent('audio-blocked'));
    });
  }
  // keys: one clip name or a list played in order.
  function say(keys, slow) {
    token++;
    player.pause();
    queue = [].concat(keys);
    next(slow);
  }

  function thud(kind) {
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)();
      ctx.resume();
      const t = ctx.currentTime, len = 0.28;
      const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf;
      f.type = 'lowpass';
      f.frequency.value = kind === 'splash' ? 3000 : kind === 'bad' ? 180 : 700;
      g.gain.value = 0.5;
      src.connect(f).connect(g).connect(ctx.destination);
      src.start(t);
    } catch (e) { /* sound effects are optional */ }
  }

  const canRecord = () => !!(root.navigator.mediaDevices && root.MediaRecorder);
  async function record() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      if (mine) URL.revokeObjectURL(mine);
      mine = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      document.dispatchEvent(new CustomEvent('recorded'));
    };
    recorder.start();
    setTimeout(stop, 5000);
  }
  function stop() { if (recorder && recorder.state === 'recording') recorder.stop(); }
  function playMine() {
    if (!mine) return;
    token++;
    queue = [];
    player.src = mine;
    player.defaultPlaybackRate = player.playbackRate = 1;
    player.onended = null;
    player.play().catch(() => {});
  }

  root.SOUND = { say, thud, record, stop, playMine, canRecord, hasMine: () => !!mine,
    recording: () => !!recorder && recorder.state === 'recording',
    clear: () => { if (mine) URL.revokeObjectURL(mine); mine = null; } };
})(this);
