"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { SharedShell } from "@/components/layouts/SharedShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest } from "@/lib/api/client";

export default function SupportPage() {
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setReference(null);

    try {
      const result = await apiRequest<{ data: { reference: string } }>("/reports", {
        method: "POST",
        body: { subject: subject.trim(), details: details.trim(), targetType: "other" }
      });
      setReference(result.data.reference);
      setSubject("");
      setDetails("");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? (caught.problem.detail ?? caught.problem.title)
          : "Could not submit your report. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SharedShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Support</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Report a profile or appointment issue to the platform team.
        </p>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Submit a report</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  required
                  minLength={2}
                  maxLength={200}
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="details">Details</Label>
                <Textarea
                  id="details"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                />
              </div>
              {error !== null ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              {reference !== null ? (
                <p className="flex items-center gap-2 text-sm text-emerald-700">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Report submitted. Your reference is {reference}.
                </p>
              ) : null}
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit report"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </SharedShell>
  );
}
