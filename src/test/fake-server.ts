type Answer = unknown | ((body: any) => unknown);

/** Everything the app asked the pretend server for, oldest first. */
export const requests: { route: string; body?: any }[] = [];

class ServerError {
  constructor(
    readonly message: string,
    readonly status: number,
  ) {}
}

/** An answer that says no, like the real server does: { ok: false, error }. */
export const serverError = (message: string, status = 400) =>
  new ServerError(message, status);

/** An answer that sends a PDF instead of data. */
export const pdfFile = Symbol("a PDF");

/**
 * Pretends to be the CloneCV server, so tests never touch the real one.
 * Keys look like "GET /resumes". An answer can be data, serverError(), or a function of the body.
 */
export function fakeServer(answers: Record<string, Answer>) {
  globalThis.fetch = jest.fn(async (url: unknown, init?: RequestInit) => {
    const route = `${init?.method ?? "GET"} ${String(url).split("/api/v1")[1]}`;
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    requests.push({ route, body });

    let answer =
      route in answers
        ? answers[route]
        : serverError(`The test has no answer for ${route}`, 500);
    if (typeof answer === "function") answer = await answer(body);

    const failed = answer instanceof ServerError;
    return {
      ok: !failed,
      status: failed ? (answer as ServerError).status : 200,
      headers: new Headers({
        "content-type": answer === pdfFile ? "application/pdf" : "application/json",
      }),
      arrayBuffer: async () => new ArrayBuffer(4),
      json: async () =>
        failed
          ? { ok: false, error: (answer as ServerError).message }
          : { ok: true, data: answer },
    } as Response;
  }) as typeof fetch;
}

/** Every request fails, like a phone with no internet. */
export function goOffline() {
  globalThis.fetch = jest.fn(async () => {
    throw new TypeError("Network request failed");
  });
}
