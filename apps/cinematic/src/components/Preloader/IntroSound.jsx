import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// A short pair of mechanical clicks followed by the quieter film advance.
function projector(context) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.round(rate * 0.48), rate);
  const samples = buffer.getChannelData(0);
  for (const [offset, volume] of [
    [0, 0.12],
    [0.045, 0.07],
    [0.24, 0.04],
  ]) {
    const start = Math.round(offset * rate);
    for (let i = 0; i < rate * 0.04; i++) {
      const t = i / rate;
      const noise = Math.random() * 2 - 1;
      samples[start + i] =
        volume *
        Math.exp(-160 * t) *
        (noise + 0.6 * Math.sin(2 * Math.PI * 420 * t));
    }
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(context.destination);
  source.start();
}

export default function IntroSound() {
  const audio = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(
    () => () => {
      audio.current?.close().catch(() => {});
      audio.current = null;
    },
    [],
  );

  async function toggle() {
    if (audio.current) {
      audio.current.close().catch(() => {});
      audio.current = null;
      setEnabled(false);
      return;
    }
    let context;
    try {
      context = new AudioContext();
      audio.current = context;
      await context.resume();
      if (audio.current !== context) return;
      projector(context);
      setEnabled(true);
    } catch {
      if (context && audio.current !== context) return;
      context?.close().catch(() => {});
      audio.current = null;
      setUnavailable(true);
    }
  }

  return (
    <button
      className="introSound"
      aria-label={unavailable ? "Sound unavailable" : "Intro sound"}
      aria-pressed={enabled}
      disabled={unavailable}
      onClick={toggle}
    >
      {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
      {unavailable ? "Unavailable" : enabled ? "Sound on" : "Sound off"}
    </button>
  );
}
