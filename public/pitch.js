const noteNames = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const flatNames = { 'C♯':'D♭', 'D♯':'E♭', 'F♯':'G♭', 'G♯':'A♭', 'A♯':'B♭' };
const lowestHz = 15; // Room to tune slightly below C0.

export function tunerFrameSize(sampleRate) {
  // At least two periods of the lowest note, within the Web Audio analyser limit.
  return Math.min(32768, 2 ** Math.ceil(Math.log2(2 * sampleRate / lowestHz + 4)));
}

export function tuningReading(hz) {
  if (!Number.isFinite(hz) || hz <= 0) return null;
  const pitch = 69 + 12 * Math.log2(hz / 440);
  const midi = Math.round(pitch);
  const note = noteNames[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return { name:note + octave, alternate:flatNames[note] ? flatNames[note] + octave : '', cents:100 * (pitch - midi) };
}

// Band-limited interpolation of the correlation curve at short periods.
// A high note with strong overtones can peak halfway between two samples.
function fractionalScore(scores, period) {
  const radius = 12, center = Math.floor(period);
  let sum = 0, weights = 0;
  for (let i = center - radius + 1; i <= center + radius; i++) {
    const x = Math.PI * (period - i);
    if (Math.abs(x) < 1e-8) return scores[Math.abs(i)];
    const weight = Math.sin(x) / x * Math.sin(x / radius) / (x / radius);
    sum += weight * scores[Math.abs(i)];
    weights += weight;
  }
  return sum / weights;
}

export function detectPitch(samples, sampleRate) {
  const maxLag = Math.min(Math.ceil(sampleRate / lowestHz), Math.floor(samples.length / 2) - 2);
  if (maxLag < 6) return null;
  const size = samples.length - maxLag - 1;

  // Compare short runs across the waveform. This keeps a bass-length window
  // inexpensive and avoids sampling just one phase of a high note.
  const offsets = [];
  const stride = Math.max(8, Math.floor(size / 64));
  for (let start = 0; start < size; start += stride) {
    for (let i = start; i < Math.min(start + 8, size); i++) offsets.push(i);
  }
  let mean = 0, energy = 0;
  for (const i of offsets) mean += samples[i];
  mean /= offsets.length;
  const reference = Float32Array.from(offsets, i => samples[i] - mean);
  for (const value of reference) energy += value * value;
  if (energy / offsets.length < 0.000045) return null;

  const scores = new Float32Array(maxLag + 2);
  scores[0] = 1;
  for (let lag = 1; lag <= maxLag + 1; lag++) {
    let product = 0, shifted = 0;
    for (let n = 0; n < offsets.length; n++) {
      const value = samples[offsets[n] + lag] - mean;
      product += reference[n] * value;
      shifted += value * value;
    }
    scores[lag] = 2 * product / (energy + shifted);
  }

  // Interpolate before comparing peaks. At high pitches a fractional sample
  // can otherwise make a later multiple look stronger than the true period.
  const peaks = [];
  let best = 0;
  for (let lag = 3; lag <= maxLag; lag++) {
    const left = scores[lag - 1], center = scores[lag], right = scores[lag + 1];
    if (center < .4 || center < left || center <= right) continue;
    let offset = .5 * (left - right) / (left - 2 * center + right);
    let strength = center + .25 * (right - left) * offset;
    if (lag < 32 && lag + 13 <= maxLag) {
      const period = lag + offset, step = .125;
      const a = fractionalScore(scores, period - step), b = fractionalScore(scores, period), c = fractionalScore(scores, period + step);
      const curvature = a - 2 * b + c;
      if (curvature < 0) {
        const correction = Math.max(-1, Math.min(1, .5 * (a - c) / curvature));
        offset += step * correction;
        strength = b + .25 * (c - a) * correction;
      }
    }
    if (strength < .85) continue;
    peaks.push({ period:lag + offset, strength });
    best = Math.max(best, strength);
  }
  if (best < .88) return null;
  const first = peaks.find(p => p.strength >= best * .97);
  // Several cycles give a more precise reading when one cycle has few samples.
  const cycles = Math.min(24, Math.floor(maxLag / first.period));
  const expected = cycles * first.period;
  const later = peaks.find(p => Math.abs(p.period - expected) < first.period * .2 && p.strength >= best * .97);
  return later ? sampleRate * cycles / later.period : sampleRate / first.period;
}
