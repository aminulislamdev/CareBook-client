import type { NextRequest } from "next/server";
import { proxyAuthRequest } from "@/lib/auth/auth";

export function GET(request: NextRequest) {
  return proxyAuthRequest(request);
}

export function POST(request: NextRequest) {
  return proxyAuthRequest(request);
}

export function PUT(request: NextRequest) {
  return proxyAuthRequest(request);
}

export function PATCH(request: NextRequest) {
  return proxyAuthRequest(request);
}

export function DELETE(request: NextRequest) {
  return proxyAuthRequest(request);
}

export function OPTIONS(request: NextRequest) {
  return proxyAuthRequest(request);
}
