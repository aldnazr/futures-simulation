import { z } from "zod";
import { MAX_LEVERAGE, MIN_LEVERAGE } from "@/lib/sim/constants";

export const calculatorSchema = z
  .object({
    dir: z.enum(["long", "short"]),
    entry: z
      .number({ error: "Harga entry harus berupa angka." })
      .positive("Harga entry harus lebih besar dari nol."),
    margin: z
      .number({ error: "Modal margin harus berupa angka." })
      .positive("Modal margin harus lebih besar dari nol."),
    currency: z.enum(["USD", "IDR"]),
    rate: z
      .number({ error: "Kurs harus berupa angka." })
      .min(0, "Kurs tidak boleh negatif."),
    leverage: z
      .number({ error: "Leverage harus berupa angka." })
      .int("Leverage harus bilangan bulat.")
      .min(MIN_LEVERAGE, `Leverage minimal ${MIN_LEVERAGE}x.`)
      .max(MAX_LEVERAGE, `Leverage maksimal ${MAX_LEVERAGE}x.`),
    mark: z
      .number({ error: "Harga pasar harus berupa angka." })
      .min(0, "Harga pasar tidak boleh negatif."),
  })
  .superRefine((value, ctx) => {
    if (value.currency === "IDR" && value.rate <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["rate"],
        message: "Kurs harus lebih besar dari nol.",
      });
    }
  });

export type CalculatorFormValues = z.infer<typeof calculatorSchema>;
