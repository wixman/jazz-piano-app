import { useState, useEffect } from 'react';
import * as Tone from 'tone';

export function usePianoAudio() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Built once per mount. The sampler goes straight to the speakers (the path that always worked)
  // and also through the reverb -> limiter -> output for the wet sound.
  const [chain] = useState(() => {
    const limiter = new Tone.Limiter(-2).toDestination();
    const reverb = new Tone.Reverb({ decay: 2.5, wet: 0.2 }).connect(limiter);
    const sampler = new Tone.Sampler({
      urls: {
        "A0": "A0.mp3", "C1": "C1.mp3", "D#1": "Ds1.mp3", "F#1": "Fs1.mp3",
        "A1": "A1.mp3", "C2": "C2.mp3", "D#2": "Ds2.mp3", "F#2": "Fs2.mp3",
        "A2": "A2.mp3", "C3": "C3.mp3", "D#3": "Ds3.mp3", "F#3": "Fs3.mp3",
        "A3": "A3.mp3", "C4": "C4.mp3", "D#4": "Ds4.mp3", "F#4": "Fs4.mp3",
        "A4": "A4.mp3", "C5": "C5.mp3", "D#5": "Ds5.mp3", "F#5": "Fs5.mp3",
      },
      release: 1,
      volume: -12,
      baseUrl: "https://tonejs.github.io/audio/salamander/",
      onload: () => setIsLoaded(true),
      onerror: () => setLoadError(true)
    }).toDestination();
    sampler.connect(reverb);
    return { sampler, reverb, limiter };
  });

  // Free the audio nodes when the game unmounts (previously they piled up on every mount).
  useEffect(() => {
    return () => {
      chain.sampler.dispose();
      chain.reverb.dispose();
      chain.limiter.dispose();
    };
  }, [chain]);

  return { sampler: chain.sampler, isLoaded, loadError };
}
