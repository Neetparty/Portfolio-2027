export type RequestOptions<T = unknown> = RequestInit & {
    json?: unknown;
    schema?: { parse(input: unknown): T };
};

export type RequestResult<T> =
    | { data: T; error: null; status: number }
    | { data: null; error: RequestError; status?: number };

export class RequestError extends Error {
    constructor(
        message: string,
        readonly status?: number,
        readonly data?: unknown,
        options?: ErrorOptions,
    ) {
        super(message, options);
        this.name = "RequestError";
    }
}

function resolveApiUrl(path: string) {
    const base = new URL(
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
    );
    const url = new URL(path, base);

    if (
        !path.startsWith("/") ||
        path.startsWith("//") ||
        url.origin !== base.origin
    ) {
        throw new TypeError(
            "Use a root-relative API path, such as /api/projects.",
        );
    }

    return url;
}

async function readResponse(response: Response): Promise<unknown> {
    const text = await response.text();
    if (!text) return undefined;

    const contentType = response.headers.get("content-type");
    const mediaType = contentType?.split(";")[0]?.trim().toLowerCase();

    if (mediaType === "application/json" || mediaType?.endsWith("+json")) {
        return JSON.parse(text) as unknown;
    }

    return text;
}

function getHttpErrorMessage(data: unknown, status: number) {
    if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string" &&
        data.message.trim()
    ) {
        return data.message;
    }

    return `API request failed (HTTP ${status}).`;
}

export async function request<T = unknown>(
    path: string,
    { json, schema, ...options }: RequestOptions<T> = {},
): Promise<RequestResult<T>> {
    const url = resolveApiUrl(path);
    const headers = new Headers(options.headers);
    if (!headers.has("accept")) headers.set("accept", "application/json");

    let { body } = options;
    if (json !== undefined) {
        if (body != null)
            throw new TypeError("Provide either json or body, not both.");
        body = JSON.stringify(json);
        if (!headers.has("content-type"))
            headers.set("content-type", "application/json");
    } else if (body instanceof FormData) {
        // fetch adds the multipart boundary when it builds the request.
        headers.delete("content-type");
    }

    let response: Response | undefined;

    try {
        response = await fetch(url, { ...options, body, headers });
        const payload = await readResponse(response);
        const { status } = response;

        if (!response.ok) {
            const error = new RequestError(
                getHttpErrorMessage(payload, status),
                status,
                payload,
            );
            return { data: null, error, status };
        }

        const data = schema ? schema.parse(payload) : (payload as T);
        return { data, error: null, status };
    } catch (cause) {
        if (options.signal?.aborted) throw cause;

        const status = response?.status;
        const message = response
            ? "Invalid API response."
            : "Could not reach the API.";
        const error = new RequestError(message, status, undefined, { cause });
        return { data: null, error, status };
    }
}

export async function requestQuery<T = unknown>(
    path: string,
    options?: RequestOptions<T>,
): Promise<T> {
    const result = await request(path, options);
    if (result.error !== null) throw result.error;
    return result.data;
}
