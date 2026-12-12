const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

export type FieldError = {
  field: string;
  code: string;
  message: string;
};

export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code: string;
  traceId: string;
  retryable?: boolean;
  errors?: FieldError[];
  alternatives?: Array<{ startAt: string; endAt: string; clinicId?: string }>;
  currentStatus?: string;
};

export class ApiError extends Error {
  readonly problem: ProblemDetails;

  constructor(problem: ProblemDetails) {
    super(problem.title);
    this.name = "ApiError";
    this.problem = problem;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

function isProblemDetails(value: unknown): value is ProblemDetails {
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    "code" in value &&
    "traceId" in value
  );
}

function fallbackProblem(status: number): ProblemDetails {
  return {
    type: "about:blank",
    title: "Request failed",
    status,
    code: "UNEXPECTED_RESPONSE",
    traceId: "unknown",
    retryable: status >= 500
  };
}

/**
 * Typed fetch wrapper for the ForCareBook REST API.
 * Sends cookies, parses problem details, and never returns an error as success.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  if (!response.ok) {
    const problem: unknown = await response.json().catch(() => null);
    throw new ApiError(isProblemDetails(problem) ? problem : fallbackProblem(response.status));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
