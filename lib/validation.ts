import { z } from "zod";
import { getMetro, getOffice, metros } from "@/lib/locations";

export const appointmentTypes = [
  "road-test",
  "first-time-license",
  "teen-permit",
  "out-of-state-transfer",
] as const;

export const timeOfDayOptions = ["morning", "afternoon", "any", "asap-day-of"] as const;

const metroSlugs = metros.map((metro) => metro.slug);

export const requestSchema = z
  .object({
    appointmentType: z.enum(appointmentTypes),
    metroSlug: z.string().refine((slug) => metroSlugs.includes(slug), "Choose a Texas metro."),
    officeSlugs: z.array(z.string()).min(1, "Choose at least one office.").max(3, "Choose up to 3 offices."),
    dateStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a start date."),
    dateEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter an end date."),
    timeOfDay: z.enum(timeOfDayOptions),
    fullName: z.string().trim().min(2, "Enter your full name.").max(120),
    email: z.string().trim().email("Enter a valid email.").max(160),
    phone: z
      .string()
      .trim()
      .transform((value) => value.replace(/[^\d+]/g, ""))
      .refine((value) => /^\+?1?\d{10}$/.test(value), "Enter a US mobile number."),
    smsOptIn: z.literal(true, { error: "SMS consent is required so we can text booking updates." }),
    notes: z.string().trim().max(1000).optional().default(""),
    company: z.string().max(0).optional().default(""),
  })
  .superRefine((value, ctx) => {
    if (value.dateEnd < value.dateStart) {
      ctx.addIssue({
        code: "custom",
        path: ["dateEnd"],
        message: "The end date must be on or after the start date.",
      });
    }

    const metro = getMetro(value.metroSlug);
    if (!metro) return;

    for (const slug of value.officeSlugs) {
      if (value.metroSlug === "el-paso" && slug === "el-paso-any") continue;
      const office = getOffice(slug);
      if (!office) {
        ctx.addIssue({
          code: "custom",
          path: ["officeSlugs"],
          message: "One of the selected offices is not recognized.",
        });
        continue;
      }
      const allowed =
        metro.officeSlugs.includes(slug) ||
        office.metroSlug === value.metroSlug ||
        (value.metroSlug === "arlington" && metro.officeSlugs.includes(slug)) ||
        (value.metroSlug === "round-rock" && metro.officeSlugs.includes(slug));
      if (!allowed) {
        ctx.addIssue({
          code: "custom",
          path: ["officeSlugs"],
          message: "Choose offices that match the selected metro.",
        });
      }
    }
  });

export type BookingRequestInput = z.infer<typeof requestSchema>;

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return phone;
}
