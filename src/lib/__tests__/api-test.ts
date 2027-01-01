import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { fakeServer, goOffline, requests, serverError } from "@/test/fake-server";

test("returns the data and sends the body", async () => {
  fakeServer({ "POST /resumes": { id: "r1" } });

  await expect(api("/resumes", "POST", { name: "My resume" })).resolves.toEqual({ id: "r1" });
  expect(requests).toEqual([{ route: "POST /resumes", body: { name: "My resume" } }]);
});

test("shows the server's own error message", async () => {
  fakeServer({ "GET /resumes/r1": serverError("Resume not found.", 404) });

  await expect(api("/resumes/r1")).rejects.toThrow("Resume not found.");
  expect(authClient.signOut).not.toHaveBeenCalled();
});

test("says to check the connection when there's no internet", async () => {
  goOffline();

  await expect(api("/resumes")).rejects.toThrow("Check your connection");
});

test("signs the user out when their login has expired", async () => {
  fakeServer({ "GET /resumes": serverError("Unauthorized", 401) });

  await expect(api("/resumes")).rejects.toThrow("Unauthorized");
  expect(authClient.signOut).toHaveBeenCalledTimes(1);
});

test("copes when the server sends something that isn't JSON", async () => {
  globalThis.fetch = jest.fn(async () => ({
    status: 502,
    json: async () => {
      throw new SyntaxError("Unexpected token <");
    },
  })) as unknown as typeof fetch;

  await expect(api("/resumes")).rejects.toThrow("Something went wrong. Try again.");
});
