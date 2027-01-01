import { act, renderHook } from "@testing-library/react-native";

import { useAutosave } from "../hooks/use-autosave";

const idle = { isPending: false, isError: false, isSuccess: false };

/** Opens a resume with `saved` already on the server, then lets a test change it. */
async function open(saved: string) {
  const mutate = jest.fn();
  const flush = jest.fn(async (_value: string) => {});
  const hook = await renderHook(
    ({ value, state }: { value: string; state: typeof idle }) =>
      useAutosave<string>({ value, flush, mutate, state }),
    { initialProps: { value: saved, state: idle } },
  );
  return {
    mutate,
    flush,
    status: () => hook.result.current.status,
    retry: () => act(async () => hook.result.current.retry()),
    flushNow: () => act(() => hook.result.current.flushNow()),
    type: (value: string, state = idle) => hook.rerender({ value, state }),
    wait: (ms: number) => act(async () => jest.advanceTimersByTime(ms)),
    leave: () => hook.unmount(),
  };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test("opening a resume doesn't save anything", async () => {
  const resume = await open("Maya");
  await resume.wait(5000);

  expect(resume.mutate).not.toHaveBeenCalled();
});

test("saves once, 0.8 seconds after the last change", async () => {
  const resume = await open("Maya");
  await resume.type("Maya L");
  await resume.wait(500);
  await resume.type("Maya Lee");
  await resume.wait(799);
  expect(resume.mutate).not.toHaveBeenCalled();

  await resume.wait(1);
  expect(resume.mutate.mock.calls).toEqual([["Maya Lee"]]);
});

test("leaving the screen saves an edit that's still waiting", async () => {
  const resume = await open("Maya");
  await resume.type("Maya Lee");
  await resume.leave();

  expect(resume.flush.mock.calls).toEqual([["Maya Lee"]]);
});

test("opening the PDF saves a waiting edit first, and only once", async () => {
  const resume = await open("Maya");
  await resume.type("Maya Lee");
  await resume.flushNow();
  await resume.wait(5000);

  expect(resume.flush.mock.calls).toEqual([["Maya Lee"]]);
  expect(resume.mutate).not.toHaveBeenCalled();
});

test("opening the PDF skips saving when nothing changed", async () => {
  const resume = await open("Maya");
  await resume.flushNow();

  expect(resume.flush).not.toHaveBeenCalled();
});

test("a failed save shows an error and can be tried again", async () => {
  const resume = await open("Maya");
  await resume.type("Maya Lee", { ...idle, isError: true });
  expect(resume.status()).toBe("error");

  await resume.retry();
  expect(resume.mutate).toHaveBeenCalledWith("Maya Lee");
});

// Known bug, left for later. test.failing passes while the bug is there, and goes red once it's
// fixed: change it to a plain test() then.
test.failing("an edit isn't lost when saving fails just before the PDF opens", async () => {
  const resume = await open("Maya");
  await resume.type("Maya Lee");
  resume.flush.mockRejectedValueOnce(new Error("No connection"));
  await expect(resume.flushNow()).rejects.toThrow("No connection");

  await resume.flushNow(); // tapped again, now back online
  expect(resume.flush).toHaveBeenCalledTimes(2);
});
