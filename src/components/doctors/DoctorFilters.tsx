"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export type SpecialtyOption = {
  id: string;
  name: string;
};

export type ClinicOption = {
  id: string;
  name: string;
};

export type DoctorFilterValues = {
  specialty: string;
  clinic: string;
};

export type DoctorFilterKey = keyof DoctorFilterValues;

type DoctorFiltersProps = {
  idPrefix: string;
  specialties: SpecialtyOption[];
  clinics: ClinicOption[];
  values: DoctorFilterValues;
  onChange: (key: DoctorFilterKey, value: string) => void;
  onClear: () => void;
  showClear: boolean;
};

type FilterSelectProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
};

function FilterSelect({ id, label, value, onChange, children }: FilterSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {children}
      </select>
    </div>
  );
}

export function DoctorFilters({
  idPrefix,
  specialties,
  clinics,
  values,
  onChange,
  onClear,
  showClear
}: DoctorFiltersProps) {
  return (
    <div className="space-y-5">
      <FilterSelect
        id={`${idPrefix}-specialty`}
        label="Specialty"
        value={values.specialty}
        onChange={(value) => onChange("specialty", value)}
      >
        <option value="">All specialties</option>
        {specialties.map((specialty) => (
          <option key={specialty.id} value={specialty.id}>
            {specialty.name}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        id={`${idPrefix}-clinic`}
        label="Clinic"
        value={values.clinic}
        onChange={(value) => onChange("clinic", value)}
      >
        <option value="">All clinics</option>
        {clinics.map((clinic) => (
          <option key={clinic.id} value={clinic.id}>
            {clinic.name}
          </option>
        ))}
      </FilterSelect>

      {showClear ? (
        <Button type="button" variant="ghost" className="w-full" onClick={onClear}>
          Clear all
        </Button>
      ) : null}
    </div>
  );
}
