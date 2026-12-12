"use client";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ reset }: ErrorProps) {
  return (
    <main>
      <h1>Something went wrong</h1>
      <p>Try again. If it keeps happening, contact support with the reference.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
