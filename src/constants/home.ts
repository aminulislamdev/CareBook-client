import {
  Building2,
  CalendarCheck,
  Search,
  ShieldCheck,
  Wallet,
  type LucideIcon
} from "lucide-react";

export type NavLink = {
  label: string;
  href: string;
};

export type TrustPoint = {
  icon: LucideIcon;
  label: string;
};

export type HowItWorksStep = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type FooterGroup = {
  title: string;
  links: NavLink[];
};

export const NAV_LINKS: NavLink[] = [
  { label: "Find Doctors", href: "/doctors" },
  { label: "Specialties", href: "/specialties" },
  { label: "Clinics", href: "/clinics" },
  { label: "How it works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" }
];

export const TRUST_POINTS: TrustPoint[] = [
  { icon: CalendarCheck, label: "Instant & approval-based slots" },
  { icon: Wallet, label: "Consultation fees paid at the clinic" },
  { icon: ShieldCheck, label: "No advance online payment required" }
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    icon: Search,
    title: "Search verified specialists",
    description:
      "Filter doctors by specialty, city, area, qualifications, and chamber availability."
  },
  {
    icon: CalendarCheck,
    title: "Pick a date and time slot",
    description:
      "See clearly whether a slot confirms instantly or requires doctor approval."
  },
  {
    icon: Building2,
    title: "Visit and pay at the clinic",
    description:
      "Arrive with your booking reference and pay the consultation fee directly at reception."
  }
];

export const FAQS: FaqItem[] = [
  {
    question: "How do I pay for my appointment?",
    answer:
      "All appointments booked on ForCareBook are paid directly at the clinic reception when you arrive for your visit."
  },
  {
    question: "What is the difference between Instant Booking and Approval Required?",
    answer:
      "Instant Booking confirms your appointment immediately. Approval Required sends your request to the doctor, who accepts or declines it before the appointment is confirmed."
  },
  {
    question: "How are doctors verified on ForCareBook?",
    answer:
      "Doctors submit their registration and credentials, which are reviewed before their profile is listed. Clinics also complete facility verification. Verification means credentials were checked - it is not a medical endorsement."
  }
];

export const FOOTER_GROUPS: FooterGroup[] = [
  {
    title: "Patients",
    links: [
      { label: "Find Doctors", href: "/doctors" },
      { label: "Specialties", href: "/specialties" },
      { label: "Partner Clinics", href: "/clinics" }
    ]
  },
  {
    title: "Providers",
    links: [
      { label: "Doctor Registration", href: "/register" },
      { label: "Clinic Registration", href: "/register" },
      { label: "Verification Policy", href: "/help" }
    ]
  },
  {
    title: "Support",
    links: [
      { label: "About ForCareBook", href: "/about" },
      { label: "Contact Us", href: "/help" },
      { label: "Privacy Policy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" }
    ]
  }
];
