import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { audio } from "../audio";

const WAVEFORMS = ["sine", "square", "sawtooth", "triangle"];

// Mirrors audio.js's real option names/defaults 1:1 — see the comment above
// playShimmer in audio.js. Add a param here whenever one's added there.
const SOUNDS = [
  {
    id: "shimmer",
    label: "Shimmer",
    usedBy: "crane hover-in",
    method: "playShimmer",
    params: [
      { key: "waveform", label: "waveform", type: "select", options: WAVEFORMS, default: "sine" },
      { key: "freqStart", label: "freq start", type: "range", min: 200, max: 6000, step: 50, default: 2000 },
      { key: "freqEnd", label: "freq end", type: "range", min: 200, max: 6000, step: 50, default: 4000 },
      { key: "duration", label: "duration", type: "range", min: 0.05, max: 0.6, step: 0.01, default: 0.2 },
      { key: "peakGain", label: "volume", type: "range", min: 0.005, max: 0.1, step: 0.005, default: 0.02 },
    ],
  },
  {
    id: "tug",
    label: "Tug",
    usedBy: "crane drag · theme toggle · theme transition",
    method: "playTug",
    params: [
      { key: "waveform", label: "waveform", type: "select", options: WAVEFORMS, default: "sawtooth" },
      { key: "freqStart", label: "freq start", type: "range", min: 20, max: 400, step: 5, default: 100 },
      { key: "freqEnd", label: "freq end", type: "range", min: 20, max: 400, step: 5, default: 40 },
      { key: "filterFreq", label: "filter cutoff", type: "range", min: 100, max: 2000, step: 50, default: 500 },
      { key: "duration", label: "duration", type: "range", min: 0.05, max: 0.6, step: 0.01, default: 0.15 },
      { key: "peakGain", label: "volume", type: "range", min: 0.01, max: 0.2, step: 0.005, default: 0.05 },
    ],
  },
  {
    id: "fly",
    label: "Fly",
    usedBy: "crane fly-away · theme toggle",
    method: "playFly",
    params: [
      { key: "freqStart", label: "filter start", type: "range", min: 100, max: 4000, step: 50, default: 800 },
      { key: "freqEnd", label: "filter end", type: "range", min: 100, max: 8000, step: 50, default: 4000 },
      { key: "filterQ", label: "resonance (Q)", type: "range", min: 0.1, max: 5, step: 0.1, default: 0.5 },
      { key: "duration", label: "duration", type: "range", min: 0.1, max: 1.2, step: 0.05, default: 0.5 },
      { key: "peakGain", label: "volume", type: "range", min: 0.02, max: 0.4, step: 0.01, default: 0.15 },
    ],
  },
  {
    id: "unfold",
    label: "Unfold",
    usedBy: "page transition start",
    method: "playUnfold",
    params: [
      { key: "bursts", label: "taps", type: "range", min: 1, max: 12, step: 1, default: 5 },
      { key: "gap", label: "tap gap", type: "range", min: 0.02, max: 0.3, step: 0.01, default: 0.1 },
      { key: "tapDuration", label: "tap length", type: "range", min: 0.02, max: 0.2, step: 0.01, default: 0.05 },
      { key: "peakGain", label: "volume", type: "range", min: 0.01, max: 0.2, step: 0.005, default: 0.05 },
    ],
  },
];

function Field({ label, children }) {
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-24 shrink-0 text-slate-500 dark:text-slate-400">{label}</span>
      {children}
    </div>
  );
}

function SoundRow({ config }) {
  const [pitch, setPitch] = useState(1);
  const [jitter, setJitter] = useState(true);
  const [values, setValues] = useState(() => Object.fromEntries(config.params.map((p) => [p.key, p.default])));

  const setParam = (key, v) => setValues((prev) => ({ ...prev, [key]: v }));
  const play = () => audio[config.method](pitch, { ...values, jitter });

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-2">
      <div className="flex items-baseline justify-between mb-1">
        <div>
          <h3 className="font-medium">{config.label}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{config.usedBy}</p>
        </div>
        <button
          onClick={play}
          className="px-4 py-1.5 text-sm rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
        >
          Play
        </button>
      </div>

      <Field label="pitch">
        <input
          type="range"
          min={0.5}
          max={2}
          step={0.01}
          value={pitch}
          onChange={(e) => setPitch(Number(e.target.value))}
          className="flex-1"
        />
        <span className="w-12 text-right tabular-nums">{pitch.toFixed(2)}</span>
      </Field>
      <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pl-[7.25rem]">
        <input type="checkbox" checked={jitter} onChange={(e) => setJitter(e.target.checked)} />
        random jitter (±3%, on by default at every real call site)
      </label>

      {config.params.map((p) => (
        <Field key={p.key} label={p.label}>
          {p.type === "select" ? (
            <select
              value={values[p.key]}
              onChange={(e) => setParam(p.key, e.target.value)}
              className="flex-1 bg-transparent border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
            >
              {p.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ) : (
            <>
              <input
                type="range"
                min={p.min}
                max={p.max}
                step={p.step}
                value={values[p.key]}
                onChange={(e) => setParam(p.key, Number(e.target.value))}
                className="flex-1"
              />
              <span className="w-14 text-right tabular-nums">{values[p.key]}</span>
            </>
          )}
        </Field>
      ))}
    </div>
  );
}

export function SfxLab() {
  const navigate = useNavigate();

  return (
    <div className="w-full min-h-screen bg-[#FBFBF9] dark:bg-[#020617] text-slate-900 dark:text-slate-100 px-6 py-16 md:py-24">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 mb-12 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <h1 className="text-2xl font-bold tracking-tight mb-1">SFX Lab</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
          Dev-only. Tunes the real synths in <code>audio.js</code> live — nothing here is saved, note down
          numbers you like and I'll bake them in as new defaults.
        </p>

        <div className="space-y-6">
          {SOUNDS.map((s) => (
            <SoundRow key={s.id} config={s} />
          ))}
        </div>
      </div>
    </div>
  );
}
