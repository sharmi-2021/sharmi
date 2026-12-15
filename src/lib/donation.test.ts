import { describe, expect, it } from "vitest";
import { donationRows, donationSchema, EMPTY_DONATION } from "./donation";

describe("bank donation details", () => {
  it("shows 'Contact the trust' for every field until the admin fills it in", () => {
    expect(donationRows(EMPTY_DONATION).every((r) => r.value === "Contact the trust")).toBe(true);
  });
  it("accepts manually entered bank details and uppercases IFSC", () => {
    const d = donationSchema.parse({ bankName: "State Bank of India", accountName: "Shalom Life Center", accountNumber: "1234 5678 9012", ifsc: "sbin0001234", upiId: "shalom@sbi" });
    expect(d.ifsc).toBe("SBIN0001234");
    expect(donationRows(d).find((r) => r.label === "Bank Name")?.value).toBe("State Bank of India");
  });
  it("rejects an invalid IFSC code", () => expect(donationSchema.safeParse({ ifsc: "SBIN123" }).success).toBe(false));
  it("rejects letters in the account number", () => expect(donationSchema.safeParse({ accountNumber: "12AB34" }).success).toBe(false));
  it("rejects a UPI ID without @", () => expect(donationSchema.safeParse({ upiId: "shalomsbi" }).success).toBe(false));
});
