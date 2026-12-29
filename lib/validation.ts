import { z } from "zod";
import { getMetro, getOffice, metros } from "@/lib/locations";
import {
  VERTICAL_IDS,
  getVertical,
  getVerticalMetro,
  getVerticalOffice,
  isVerticalId,
  verticalFromAppointmentType,
  type VerticalId,
} from "@/lib/verticals";

export const appointmentTypes = [
  "road-test",
  "first-time-license",
  "teen-permit",
  "out-of-state-transfer",
] as const;

export const timeOfDayOptions = ["morning", "afternoon", "any", "asap-day-of"] as const;

const texasMetroSlugs = metros.map((metro) => metro.slug);

function resolveVertical(vertical: string | undefined, appointmentType: string): VerticalId {
  if (vertical && isVerticalId(vertical)) return vertical;
  const inferred = verticalFromAppointmentType(appointmentType);
  if (inferred.id !== "texas-dps") return inferred.id;
  return "texas-dps";
}

export const requestSchema = z
  .object({
    vertical: z.enum(VERTICAL_IDS).optional(),
    appointmentType: z.string().trim().min(1, "Choose an appointment type."),
    metroSlug: z.string().trim().optional().default(""),
    officeSlugs: z.array(z.string()).min(1, "Choose at least one office.").max(10, "Choose up to 10 locations."),
    dateStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a start date."),
    dateEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter an end date."),
    timeOfDay: z.enum(timeOfDayOptions).optional().default("any"),
    fullName: z.string().trim().max(120).optional().default(""),
    email: z.string().trim().email("Enter a valid email.").max(160),
    phone: z
      .string()
      .trim()
      .transform((value) => value.replace(/[^\d+]/g, ""))
      .refine((value) => /^\+?1?\d{10}$/.test(value), "Enter a US mobile number."),
    smsOptIn: z.literal(true, { error: "SMS consent is required so we can text booking updates." }),
    notes: z.string().trim().max(1000).optional().default(""),
    company: z.string().max(0).optional().default(""),
    conditionalApproved: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.dateEnd < value.dateStart) {
      ctx.addIssue({
        code: "custom",
        path: ["dateEnd"],
        message: "The end date must be on or after the start date.",
      });
    }

    const verticalId = resolveVertical(value.vertical, value.appointmentType);
    const vertical = getVertical(verticalId);

    if (value.vertical && value.vertical !== verticalFromAppointmentType(value.appointmentType).id) {
      const typeBelongs = vertical.appointmentTypes.some((type) => type.id === value.appointmentType);
      if (!typeBelongs) {
        ctx.addIssue({
          code: "custom",
          path: ["appointmentType"],
          message: "Choose an appointment type for this service.",
        });
      }
    }

    if (!vertical.appointmentTypes.some((type) => type.id === value.appointmentType)) {
      ctx.addIssue({
        code: "custom",
        path: ["appointmentType"],
        message: "Choose an appointment type for this service.",
      });
    }

    if (verticalId === "global-entry") {
      if (typeof value.conditionalApproved !== "boolean") {
        ctx.addIssue({
          code: "custom",
          path: ["conditionalApproved"],
          message: "Tell us whether CBP has conditionally approved the application.",
        });
      }
      for (const slug of value.officeSlugs) {
        if (!getVerticalOffice("global-entry", slug)) {
          ctx.addIssue({
            code: "custom",
            path: ["officeSlugs"],
            message: "Choose enrollment centers for Global Entry or NEXUS.",
          });
        }
      }
      return;
    }

    if (value.fullName.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["fullName"],
        message: "Enter your full name.",
      });
    }

    if (value.officeSlugs.length > 3) {
      ctx.addIssue({
        code: "custom",
        path: ["officeSlugs"],
        message: "Choose up to 3 offices.",
      });
    }

    if (!value.metroSlug) {
      ctx.addIssue({
        code: "custom",
        path: ["metroSlug"],
        message: "Choose a location.",
      });
      return;
    }

    if (verticalId === "texas-dps") {
      if (!texasMetroSlugs.includes(value.metroSlug)) {
        ctx.addIssue({
          code: "custom",
          path: ["metroSlug"],
          message: "Choose a Texas metro.",
        });
        return;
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
      return;
    }

    const metro = getVerticalMetro(verticalId, value.metroSlug);
    if (!metro) {
      ctx.addIssue({
        code: "custom",
        path: ["metroSlug"],
        message: "Choose a location for this service.",
      });
      return;
    }

    for (const slug of value.officeSlugs) {
      if (!metro.offices.some((office) => office.slug === slug)) {
        ctx.addIssue({
          code: "custom",
          path: ["officeSlugs"],
          message: "Choose offices that match the selected location.",
        });
      }
    }
  })
  .transform((value) => {
    const vertical = resolveVertical(value.vertical, value.appointmentType);
    const metroSlug =
      vertical === "global-entry" ? value.metroSlug || value.officeSlugs[0] || "" : value.metroSlug;
    const fullName =
      value.fullName.trim() ||
      (vertical === "global-entry" ? value.email.split("@")[0] || "Alert customer" : value.fullName);
    return {
      ...value,
      vertical,
      metroSlug,
      fullName,
    };
  });

export type BookingRequestInput = z.infer<typeof requestSchema>;

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return phone;
}
