import { z } from "zod";

const text = (max: number) => z.string().trim().max(max).default("");

export const donationSchema = z.object({
  bankName: text(120),
  accountName: text(160),
  accountNumber: z.string().trim().max(34).regex(/^[0-9 ]*$/, "Account number can contain digits only").default(""),
  ifsc: z.string().trim().toUpperCase().regex(/^$|^[A-Z]{4}0[A-Z0-9]{6}$/, "Enter a valid 11-character IFSC code").default(""),
  branch: text(160),
  upiId: z.string().trim().regex(/^$|^[\w.-]{2,256}@[a-zA-Z][\w.-]{1,64}$/, "Enter a valid UPI ID, e.g. name@bank").default(""),
  note: text(1000),
  qrPath: z.string().min(1).nullable().default(null),
});
export type Donation = z.infer<typeof donationSchema>;

export const EMPTY_DONATION: Donation = donationSchema.parse({});

/** Rows shown publicly; blank fields fall back to asking donors to contact the trust. */
export function donationRows(d: Donation) {
  return [
    { label: "Account Name", value: d.accountName },
    { label: "Bank Name", value: d.bankName },
    { label: "Account Number", value: d.accountNumber },
    { label: "IFSC Code", value: d.ifsc },
    { label: "Branch", value: d.branch },
    { label: "UPI ID", value: d.upiId },
  ].map((row) => ({ ...row, value: row.value || "Contact the trust", missing: !row.value }));
}
