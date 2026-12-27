import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const BD_MOBILE_PATTERN = /^(?:\+880|0)1[3-9]\d{8}$/;
const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i;

function normalizeMobile(value) {
  return value.replace(/[\s-]/g, "");
}

test("Bangladesh mobile validation accepts local and international forms", () => {
  assert.equal(BD_MOBILE_PATTERN.test(normalizeMobile("01712-345678")), true);
  assert.equal(BD_MOBILE_PATTERN.test(normalizeMobile("+880 1712 345678")), true);
  assert.equal(BD_MOBILE_PATTERN.test(normalizeMobile("0112345678")), false);
});

test("appointment id validation rejects malformed values", () => {
  assert.equal(OBJECT_ID_PATTERN.test("65f000000000000000000001"), true);
  assert.equal(OBJECT_ID_PATTERN.test("not-an-object-id"), false);
});

test("registered patient pages exist in the App Router", () => {
  const files = [
    "src/app/(patient)/patient/page.tsx",
    "src/app/(patient)/patient/appointments/page.tsx",
    "src/app/(patient)/patient/appointments/[appointmentId]/page.tsx",
    "src/app/(patient)/patient/book/[slotId]/review/page.tsx",
    "src/app/(doctor)/doctor/page.tsx",
    "src/app/(clinic)/clinic/page.tsx",
    "src/app/(admin)/admin/page.tsx",
    "src/app/(shared)/account/page.tsx",
    "src/app/403/page.tsx"
  ];
  for (const file of files) {
    assert.doesNotThrow(() => readFileSync(file, "utf8"), `${file} should exist`);
  }
});

test("booking review redirects with the created appointment id", () => {
  const source = readFileSync("src/components/patient/BookingReviewView.tsx", "utf8");
  assert.ok(source.includes("appointmentId="));
  assert.ok(!source.includes("`${result.data.id}`") === false || source.includes("result.data.id"));
});

test("sign-in form honors returnTo", () => {
  const source = readFileSync("src/components/auth/SignInForm.tsx", "utf8");
  assert.ok(source.includes("get(\"returnTo\")"));
});

test("patient registration sends normalized phone and never sends accountType", () => {
  const source = readFileSync("src/components/auth/RegisterForm.tsx", "utf8");
  assert.ok(source.includes("phone: normalizeMobile(values.mobile)"));
  assert.equal(source.includes("accountType"), false);
  assert.equal(source.includes("AccountTypeSelector"), false);
  assert.ok(source.includes("Create Patient Account"));
});

test("admin provisioning form collects the required mobile number", () => {
  const source = readFileSync("src/app/(admin)/admin/users/page.tsx", "utf8");
  assert.ok(source.includes("phone: phone.trim()"));
  assert.ok(source.includes("id=\"provisionPhone\""));
});
