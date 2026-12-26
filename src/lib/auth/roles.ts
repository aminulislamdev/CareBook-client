import type { NavSession } from "@/types/api";

export const ROLE_HOME: Record<NavSession["role"], string> = {
  patient: "/patient",
  doctor: "/doctor",
  clinic: "/clinic",
  admin: "/admin"
};

export const ROLE_LABEL: Record<NavSession["role"], string> = {
  patient: "Patient",
  doctor: "Doctor",
  clinic: "Clinic",
  admin: "Admin"
};

export function roleHome(role: NavSession["role"]): string {
  return ROLE_HOME[role];
}

export function roleLabel(role: NavSession["role"]): string {
  return ROLE_LABEL[role];
}
