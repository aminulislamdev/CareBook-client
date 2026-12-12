import Link from "next/link";
import { Logo } from "@/components/shared/Logo";

type AuthHeaderProps = {
  prompt?: string;
  actionLabel?: string;
  actionHref?: string;
};

export function AuthHeader({
  prompt = "Already have an account?",
  actionLabel = "Sign in",
  actionHref = "/sign-in"
}: AuthHeaderProps) {
  return (
    <header className="mx-auto flex w-full max-w-[520px] flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-0">
      <Logo />
      <p className="text-xs text-muted-foreground sm:text-sm">
        {prompt ? `${prompt} ` : null}
        <Link href={actionHref} className="font-medium text-foreground underline-offset-4 hover:underline">
          {actionLabel}
        </Link>
      </p>
    </header>
  );
}
