import "server-only";
import { z } from "zod";
import { telefonuDuzelt } from "@/lib/telefon";
import { konular, mesajlar, secimler, telefonMesaji } from "./tipler";

const kisaMetin = (en: number) =>
  z
    .string()
    .trim()
    .max(en, mesajlar.uzun)
    // Denetim karakterleri CRM tarafına geçmesin
    .transform((s) => s.replace(/[\u0000-\u001f\u007f]+/g, " "))
    .default("");

export const gorusmeSemasi = z.strictObject({
  konu: z.enum(konular, { error: mesajlar.konu }),
  telefon: z
    .string({ error: mesajlar.telefonBos })
    .trim()
    .min(1, mesajlar.telefonBos)
    .max(32, mesajlar.telefonHatali)
    .transform((ham, ctx) => {
      const no = telefonuDuzelt(ham);
      if (!no) {
        ctx.addIssue({ code: "custom", message: telefonMesaji(ham) ?? mesajlar.telefonHatali });
        return z.NEVER;
      }
      return no;
    }),
  ad: kisaMetin(80),
  /** Sitede beğenilen oda; yalnız listedeki değerler */
  secim: z.union([z.literal(""), z.enum(secimler)]).default(""),
  /** Aynı talebin yeniden denemesi CRM’de tek kayıt olsun diye */
  istekNo: z.uuid().optional(),
  /** Görünmez alan: insanlar boş bırakır */
  web: z.string().max(200).default(""),
});

export type GorusmeTalebi = Omit<z.output<typeof gorusmeSemasi>, "web" | "istekNo"> & { istekNo: string };
