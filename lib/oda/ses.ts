import type { Senaryo } from "@/lib/isik/ses";
import { FILM_SURESI } from "./an";

const dizi = (bas: number, ara: number, adet: number, ses: Omit<Senaryo["sesler"][number], "t">, kay = 0) =>
  Array.from({ length: adet }, (_, i) => ({ ...ses, t: bas + ara * i + kay * ((i * 7) % 3), ton: ses.ton * (1 + 0.04 * ((i * 5) % 4)) }));

/** Tadilatın sesi. Her ses, işin göründüğü karede başlar; lambalar yanmadan önce yarım saniye her şey susar. */
export const ODA_SESI: Senaryo = {
  sure: FILM_SURESI,
  sus: [9.36, 9.9],
  sesler: [
    // söküm: dolaplar iner, fayans dökülür
    { t: 1.0, tur: "tok", guc: 0.5, ton: 78, sure: 0.5 },
    { t: 1.24, tur: "tok", guc: 0.62, ton: 62, sure: 0.7 },
    ...dizi(1.42, 0.075, 9, { tur: "vurus", guc: 0.2, ton: 620, sure: 0.12 }, 0.02),
    { t: 1.62, tur: "tok", guc: 0.55, ton: 70, sure: 0.6 },
    // tesisat: borular yerine oturur
    ...dizi(2.85, 0.4, 4, { tur: "vurus", guc: 0.3, ton: 980, sure: 0.3 }),
    // sıva ve boya: rulo gider gelir
    ...dizi(4.45, 0.4, 4, { tur: "hisirti", guc: 0.3, ton: 2300, sure: 0.42 }),
    // zemin: parke tıkırdar
    ...dizi(6.15, 0.17, 8, { tur: "vurus", guc: 0.34, ton: 240, sure: 0.18 }, 0.012),
    // mutfak: ada, dolap, sonra fayans
    { t: 7.62, tur: "tok", guc: 0.6, ton: 66, sure: 0.7 },
    { t: 7.95, tur: "tok", guc: 0.42, ton: 88, sure: 0.5 },
    ...dizi(8.3, 0.07, 8, { tur: "vurus", guc: 0.14, ton: 880, sure: 0.1 }),
    // ışık: şantiye lambası söner, evin lambaları yanar
    { t: 9.26, tur: "anahtar", guc: 0.34, ton: 190, sure: 0.12 },
    { t: 9.92, tur: "anahtar", guc: 0.4, ton: 262, sure: 0.2 },
    { t: 9.95, tur: "tok", guc: 0.6, ton: 54, sure: 1.1 },
    { t: 9.98, tur: "parilti", guc: 0.28, ton: 587, sure: 1.4 },
  ],
};
