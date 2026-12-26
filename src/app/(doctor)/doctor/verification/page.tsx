"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { ProviderShell } from "@/components/layouts/ProviderShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, apiRequest } from "@/lib/api/client";

type Verification = {
  doctorId: string;
  status: string;
  submittedAt: string | null;
  verifiedAt: string | null;
  rejectionReason: string | null;
  documents: Array<{ id: string; fileName: string; status: string; createdAt: string }>;
};

export default function DoctorVerificationPage() {
  const [verification, setVerification] = useState<Verification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: Verification }>("/doctors/me/verification");
      setVerification(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not load verification status.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function requestUploadUrl() {
    setError(null);
    setNotice(null);
    try {
      await apiRequest("/doctors/me/verification/upload-url", {
        method: "POST",
        body: { fileName: "credential.pdf", mimeType: "application/pdf", sizeBytes: 1024 }
      });
    } catch (caught) {
      if (caught instanceof ApiError && caught.problem.code === "FILE_STORAGE_NOT_CONFIGURED") {
        setNotice(
          "Document upload is not available yet: the file storage provider has not been selected. Once configured, you can upload credentials and submit them here."
        );
      } else {
        setError(caught instanceof ApiError ? caught.problem.detail ?? caught.problem.title : "Could not request upload URL.");
      }
    }
  }

  return (
    <ProviderShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Verification</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your credential review status and submitted documents.
        </p>

        {error !== null ? (
          <p role="alert" className="mt-6 flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        {notice !== null ? (
          <p className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
            {notice}
          </p>
        ) : null}

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Status: {verification?.status ?? "Loading…"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {verification?.submittedAt !== null && verification?.submittedAt !== undefined ? (
              <p>Submitted: {verification.submittedAt}</p>
            ) : null}
            {verification?.verifiedAt !== null && verification?.verifiedAt !== undefined ? (
              <p>Verified: {verification.verifiedAt}</p>
            ) : null}
            {verification?.rejectionReason !== null && verification?.rejectionReason !== undefined ? (
              <p className="rounded-lg border border-destructive/40 p-3 text-destructive">
                Rejection reason: {verification.rejectionReason}
              </p>
            ) : null}
            {verification !== null && verification.documents.length === 0 ? (
              <p className="text-muted-foreground">No documents uploaded yet.</p>
            ) : null}
            {verification !== null && verification.documents.length > 0 ? (
              <ul className="divide-y">
                {verification.documents.map((doc) => (
                  <li key={doc.id} className="py-2">
                    {doc.fileName} — {doc.status}
                  </li>
                ))}
              </ul>
            ) : null}
            <Button type="button" variant="outline" onClick={() => void requestUploadUrl()}>
              Upload credential document
            </Button>
          </CardContent>
        </Card>
      </div>
    </ProviderShell>
  );
}
