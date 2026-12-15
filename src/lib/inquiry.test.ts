import { describe, expect, it } from "vitest";
import { inquirySchema, inquiryWhatsAppUrl } from "./inquiry";

const inquiry = { name: "Jyoti & Team", phone: "+91 90000 00000", email: "team@example.org", type: "Booking", message: "Meals for elders\nRice & dal?" };
describe("inquiry WhatsApp integration", () => {
  it("addresses the user-specified WhatsApp number", () => expect(new URL(inquiryWhatsAppUrl(inquiry)).pathname).toBe("/919965232672"));
  it("preserves structured submitted details including special characters", () => {
    expect(new URL(inquiryWhatsAppUrl(inquiry)).searchParams.get("text")).toBe("New Inquiry from Shalom Life Center Website:\nName: Jyoti & Team\nPhone: +91 90000 00000\nMessage: Meals for elders\nRice & dal?\nEmail: team@example.org\nInquiry type: Booking");
  });
  it("rejects missing required details before saving or redirecting", () => {
    for (const key of ["name", "phone", "message"]) expect(inquirySchema.safeParse({ ...inquiry, [key]: " " }).success).toBe(false);
  });
});
import { volunteerWhatsAppUrl } from "./inquiry";
import { SITE } from "./site";
describe("contact numbers", () => {
  it("removes the two retired numbers", () => expect(SITE.phones).toEqual(["+91 99652 32672", "+91 87542 03832"]));
  it("sends volunteer registrations to 9965232672", () => expect(new URL(volunteerWhatsAppUrl({ full_name: "A", phone: "1234567", email: "a@b.co", city: "Sivakasi", interest: "Teaching" })).pathname).toBe("/919965232672"));
});
