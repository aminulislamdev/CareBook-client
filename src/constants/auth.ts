import type { AccountType, RegisterFormValues } from "@/types/auth";

export const ACCOUNT_TYPES: ReadonlyArray<{ value: AccountType; label: string }> = [
  { value: "patient", label: "Patient" },
  { value: "doctor", label: "Doctor" },
  { value: "clinic", label: "Clinic" }
];

export const PASSWORD_MIN_LENGTH = 8;

export const INITIAL_REGISTER_VALUES: RegisterFormValues = {
  fullName: "",
  mobile: "",
  email: "",
  password: ""
};
