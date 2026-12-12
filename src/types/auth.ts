export type AccountType = "patient" | "doctor" | "clinic";

export type RegisterFormValues = {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
};

export type RegisterFormErrors = Partial<Record<keyof RegisterFormValues, string>>;
