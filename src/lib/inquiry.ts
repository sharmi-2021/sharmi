import { z } from "zod";
import { SITE } from "./site";

export const inquirySchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(1).max(20),
  email: z.union([z.string().trim().email().max(255), z.null()]),
  type: z.string().trim().min(1).max(100),
  message: z.string().trim().min(1).max(1000),
});
export type Inquiry = z.infer<typeof inquirySchema>;

export function inquiryWhatsAppUrl(input: Inquiry) {
  const inquiry = inquirySchema.parse(input);
  const lines = ["New Inquiry from Shalom Life Center Website:", `Name: ${inquiry.name}`, `Phone: ${inquiry.phone}`, `Message: ${inquiry.message}`];
  if (inquiry.email) lines.push(`Email: ${inquiry.email}`);
  lines.push(`Inquiry type: ${inquiry.type}`);
  return `https://wa.me/${SITE.inquiryWhatsApp}?text=${encodeURIComponent(lines.join("\n"))}`;
}
export function volunteerWhatsAppUrl(v: { full_name: string; phone: string; email: string; city: string; interest: string }) {
  const lines = ["New Volunteer Registration from Shalom Life Center Website:", `Name: ${v.full_name}`, `Phone: ${v.phone}`, `Email: ${v.email}`, `City: ${v.city}`, `Interest: ${v.interest}`];
  return `https://wa.me/${SITE.inquiryWhatsApp}?text=${encodeURIComponent(lines.join("\n"))}`;
}
