import type { RegisterFormValues } from "@/types/auth";

export const PASSWORD_MIN_LENGTH = 8;

export const INITIAL_REGISTER_VALUES: RegisterFormValues = {
  fullName: "",
  mobile: "",
  email: "",
  password: ""
};
