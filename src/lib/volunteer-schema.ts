import { z } from "zod";

export const INTERESTS = ["Teaching", "Healthcare Support", "Event Organizing", "Elder Care"] as const;
export const volunteerSchema = z.object({
  full_name: z.string().trim().min(1, "Please enter your full name.").max(100),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(20).regex(/^[+0-9 ()-]+$/, "Please enter a valid phone number."),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  city: z.string().trim().min(1, "Please enter your city or location.").max(100),
  interest: z.enum(INTERESTS),
});