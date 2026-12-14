import { FocusedFlowShell } from "@/components/layouts/FocusedFlowShell";

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-[var(--color-bg-subtle)] ${className}`} />;
}

export default function Loading() {
  return (
    <FocusedFlowShell title="Book appointment" backHref="/doctors">
      <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
        <Block className="h-3 w-20" />
        <Block className="mt-2 h-7 w-64" />
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div className="rounded-xl border bg-card p-5">
              <div className="flex gap-3">
                <Block className="size-14 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Block className="h-5 w-1/2" />
                  <Block className="h-4 w-1/3" />
                </div>
              </div>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <Block className="h-4 w-32" />
              <Block className="mt-4 h-7 w-48" />
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="rounded-xl border bg-card p-5">
              <Block className="h-5 w-36" />
              <Block className="mt-4 h-10 w-full" />
            </div>
          </div>
        </div>
      </div>
    </FocusedFlowShell>
  );
}
