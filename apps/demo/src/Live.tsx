import { For, createSignal, onSettled } from "solid-js";

import "./live.css";

const samples = [
  {
    raw: "SQ *JNPR HDWR 0418",
    name: "Juniper Hardware",
    detail: "Hardware store",
    amount: "$48.20",
    place: "418 Alder St, Tacoma, WA",
    ground: "clay",
  },
  {
    raw: "TST* LITTLE HERON 22",
    name: "Little Heron",
    detail: "Coffee and bakery",
    amount: "$11.75",
    place: "22 Quay Rd, Portland, ME",
    ground: "olive",
  },
  {
    raw: "PY *BLKLINE CYC 3391",
    name: "Blackline Cycles",
    detail: "Bicycle repair",
    amount: "$86.00",
    place: "907 Mission Ave, Tucson, AZ",
    ground: "pine",
  },
  {
    raw: "FERN+FOLD ONLN 8005",
    name: "Fern & Fold",
    detail: "Stationery, online",
    amount: "$23.40",
    place: "fernandfold.example",
    ground: "lemon",
  },
];

/**
 * A charge and what it turns into. It runs through the samples twice, then
 * rests on the first. It holds while the pointer is on it.
 */
export function Live() {
  const [step, setStep] = createSignal(0);
  const [held, setHeld] = createSignal(false);

  onSettled(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (held() || document.hidden) return;
      const next = step() + 1;
      setStep(next);
      if (next === samples.length * 2) clearInterval(timer);
    }, 3400);
    return () => clearInterval(timer);
  });

  return (
    <div
      class="live"
      aria-hidden="true"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <For each={[samples[step() % samples.length]!]}>
        {(sample) => (
          <>
            <div class="live-card">
              <span class="live-face" data-ground={sample.ground}>
                {sample.name[0]}
              </span>
              <span class="live-name">
                <strong>{sample.name}</strong>
                <span>{sample.detail}</span>
              </span>
              <span class="live-amount">{sample.amount}</span>
            </div>
            <div class="frame live-note raw">
              <span class="tag mark">Raw line</span>
              <span>{sample.raw}</span>
            </div>
            <div class="frame live-note place">
              <span class="tag mark">Location</span>
              <span>{sample.place}</span>
            </div>
          </>
        )}
      </For>
    </div>
  );
}
