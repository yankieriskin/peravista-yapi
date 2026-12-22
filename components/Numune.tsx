import { dosya } from "@/lib/yol";
import s from "./Numune.module.css";

/** Malzeme örneği: iki parçanın arasındaki kesik logonun açısındadır. */
export const Numune = ({ parca, className }: { parca: readonly string[]; className: string }) => (
  <span className={`${s.numune} ${className}`} aria-hidden="true">
    {parca.map((p) => (
      <span key={p} style={{ backgroundImage: `url(${dosya(`/pv/numune-${p}.webp`)})` }} />
    ))}
  </span>
);
