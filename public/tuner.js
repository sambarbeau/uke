import { audioContext, pluck, silence } from './audio.js';
import { strings, frequency } from './music.js';
import { detectPitch, tunerFrameSize, tuningReading } from './pitch.js';

export function makeTuner() {
  const byId = id => document.getElementById(id);
  let generation = 0, active = false, stream, source, analyser, frame, referenceTimer;
  const mic = byId('mic'), message = byId('mic-message'), needle = byId('needle');
  const detected = byId('detected'), reading = byId('reading');

  function display(note, caption, cents) {
    if (detected.textContent !== note) detected.textContent = note;
    if (reading.textContent !== caption) reading.textContent = caption;
    needle.hidden = cents == null;
    if (cents != null) needle.style.left = Math.max(0, Math.min(100, 50 + cents)) + '%';
  }

  function stop() {
    generation++; active = false;
    cancelAnimationFrame(frame); clearTimeout(referenceTimer);
    source?.disconnect(); analyser?.disconnect();
    stream?.getTracks().forEach(t => { t.onended = null; t.stop(); });
    source = analyser = stream = null;
    silence();
    byId('reference-buttons').querySelector('.active')?.classList.remove('active');
    mic.textContent = 'Start microphone'; message.textContent = '';
    display('—', 'Microphone off', null);
  }

  async function start() {
    stop();
    const current = generation;
    if (!navigator.mediaDevices?.getUserMedia) {
      message.textContent = 'Microphone access needs HTTPS or localhost and a supported browser. You can use the reference tones below.';
      return;
    }
    active = true; mic.textContent = 'Cancel'; display('—', 'Waiting for microphone permission', null);
    try {
      // Request microphone permission on the same tap that activates Web Audio.
      const [audio] = await Promise.all([
        audioContext(),
        navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:false, noiseSuppression:false, autoGainControl:false }, video:false }).then(input => {
          if (current !== generation) { input.getTracks().forEach(t => t.stop()); return; }
          stream = input;
          stream.getAudioTracks()[0].onended = () => { stop(); message.textContent = 'The microphone disconnected. Reconnect it and try again.'; };
        }),
      ]);
      if (current !== generation) return;
      source = audio.createMediaStreamSource(stream); analyser = audio.createAnalyser();
      analyser.fftSize = tunerFrameSize(audio.sampleRate); source.connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);
      mic.textContent = 'Stop microphone'; display('—', 'Listening for a note…', null);
      let last = -Infinity, lastSignal = -Infinity, recent = [];
      function listen(time) {
        if (current !== generation) return;
        if (time - last >= 75) {
          last = time;
          analyser.getFloatTimeDomainData(buffer);
          const hz = detectPitch(buffer, audio.sampleRate);
          if (hz) {
            lastSignal = time;
            recent.push(hz); if (recent.length > 3) recent.shift();
            const stable = [...recent].sort((a,b) => a-b)[Math.floor(recent.length/2)];
            const result = tuningReading(stable);
            const cents = Math.round(result.cents), deviation = Math.abs(cents);
            const label = deviation <= 5 ? 'In tune' : deviation + ' cents ' + (cents < 0 ? 'flat · tune up' : 'sharp · tune down');
            display(result.alternate ? result.name + ' / ' + result.alternate : result.name, label, cents);
          } else if (time - lastSignal > 450) {
            recent = []; display('—', 'Listening for a note…', null);
          }
        }
        frame = requestAnimationFrame(listen);
      }
      frame = requestAnimationFrame(listen);
    } catch (err) {
      if (current !== generation) return;
      stop();
      message.textContent = err.name === 'NotAllowedError' ? 'Microphone access was blocked. Allow it in your browser or use a reference tone.' :
        err.name === 'NotFoundError' ? 'No microphone found. Connect one or use a reference tone.' :
        'Couldn’t start the microphone. Check your input device and try again.';
    }
  }
  mic.onclick = () => active ? stop() : start();
  for (const string of [...strings].reverse()) {
    const button = document.createElement('button');
    const { name } = tuningReading(frequency(string.midi));
    button.textContent = name;
    button.setAttribute('aria-label', 'Play ' + name + ' reference tone');
    button.onclick = async () => {
      stop();
      const current = generation;
      try {
        const ctx = await audioContext();
        if (generation !== current) return;
        pluck(string.midi, ctx.currentTime, 1.8);
        button.classList.add('active');
        display(name, 'Reference tone', null);
        referenceTimer = setTimeout(() => { button.classList.remove('active'); display('—', 'Microphone off', null); }, 1800);
      } catch { if (generation === current) message.textContent = 'Audio is unavailable. Check your browser’s sound settings.'; }
    };
    byId('reference-buttons').append(button);
  }
  return { stop };
}
