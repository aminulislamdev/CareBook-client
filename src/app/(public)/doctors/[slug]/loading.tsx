import { PublicShell } from "@/components/layouts/PublicShell";

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-[var(--color-bg-subtle)] ${className}`} />;
}

export default function Loading() {
  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10">
        <Block className="h-4 w-24" />
        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <div className="rounded-xl border bg-card p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="size-14 shrink-0 animate-pulse rounded-full bg-[var(--color-bg-subtle)]" />
                <div className="flex-1 space-y-2">
                  <Block className="h-6 w-2/3" />
                  <Block className="h-4 w-24" />
                  <Block className="h-4 w-1/2" />
                </div>
              </div>
            </div>
            <div className="rounded-xl border bg-card p-5 sm:p-6">
              <Block className="h-5 w-48" />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 6 }, (_, index) => (
                  <Block key={index} className="h-11 w-full" />
                ))}
              </div>
            </div>
            <div className="rounded-xl border bg-card p-5 sm:p-6">
              <Block className="h-5 w-24" />
              <Block className="mt-4 h-16 w-full" />
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="rounded-xl border bg-card p-5">
              <Block className="h-5 w-40" />
              <Block className="mt-4 h-24 w-full" />
              <Block className="mt-4 h-10 w-full" />
            </div>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
