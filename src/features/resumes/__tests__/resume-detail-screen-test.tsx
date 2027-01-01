import { act, screen, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";

import { fakeServer, pdfFile, requests, serverError } from "@/test/fake-server";
import { renderScreen } from "@/test/render-screen";
import { useResumeChat } from "../hooks/use-resume-chat";
import ResumeDetailScreen from "../screens/resume-detail-screen";
import type { ChatMessage } from "../types/types";

const mockPreview = jest.fn(async () => {});

// The iPhone's PDF viewer and the AI chat can't run here, so both are stand-ins.
jest.mock("expo-file-system", () => ({
  Paths: { cache: "cache" },
  File: class {
    exists = false;
    write = async () => {};
    preview = mockPreview;
  },
}));
jest.mock("../hooks/use-resume-chat", () => ({ useResumeChat: jest.fn() }));

const resume = {
  id: "r1",
  resumeName: "My resume",
  updatedAt: "2026-12-20T00:00:00Z",
  content: {
    basics: { fullName: "Maya Lee", headline: "Designer" },
    skills: [{ name: "Figma" }],
  },
  designLayout: {
    template: "Classic",
    fontFamily: "Inter",
    fontSize: "Medium",
    spacing: "Normal",
    skillsLayout: "list",
    resumeSections: [{ key: "basics", label: "Summary", visible: true }],
  },
  messages: [],
};
const server = {
  "GET /resumes/r1": resume,
  "GET /resumes/r1/pdf": pdfFile,
  "PATCH /resumes/r1": null,
};

/** Opens the resume. `reply` makes the AI finish a message that rewrites one section. */
async function open() {
  let onReply: (message: ChatMessage) => void = () => {};
  jest.mocked(useResumeChat).mockImplementation((_resume, onReplyComplete) => {
    onReply = onReplyComplete;
    return {
      messages: [{ id: "m0", role: "user", parts: [{ type: "text", text: "Hello" }] }],
      status: "ready",
      sendMessage: jest.fn(async () => {}),
    } as any;
  });
  const { user } = await renderScreen(<ResumeDetailScreen id="r1" />);
  await screen.findByLabelText("Chat");

  return {
    user,
    openTab: (name: "Chat" | "Edit" | "Design") => user.press(screen.getByLabelText(name)),
    openPdf: () => user.press(screen.getByLabelText("View or download resume")),
    askAi: async () => {
      await user.type(screen.getByPlaceholderText("Message the resume assistant"), "Improve it");
      await user.press(screen.getByLabelText("Send"));
    },
    reply: (section: string, data: unknown) =>
      act(async () =>
        onReply({
          id: "m1",
          role: "assistant",
          parts: [
            {
              type: "tool-edit",
              toolCallId: "t1",
              state: "output-available",
              input: {},
              output: { section, data },
            },
          ],
        } as unknown as ChatMessage),
      ),
  };
}

const routes = () => requests.map(({ route }) => route);
const lastSaved = () => requests.findLast(({ route }) => route === "PATCH /resumes/r1")?.body;

test("an edit saves by itself", async () => {
  fakeServer(server);
  const { user, openTab } = await open();
  await openTab("Edit");
  await user.type(screen.getByLabelText("Full name"), " Jones");

  await waitFor(() => expect(lastSaved()?.content.basics.fullName).toBe("Maya Lee Jones"), {
    timeout: 3000,
  });
  expect(await screen.findByText("Saved")).toBeOnTheScreen();
  expect(routes().filter((route) => route.startsWith("PATCH"))).toHaveLength(1);
});

test("switching tabs keeps an unsent message and asks the server for nothing", async () => {
  fakeServer(server);
  const { user, openTab } = await open();
  await user.type(screen.getByPlaceholderText("Message the resume assistant"), "Half written");
  const before = routes();
  await openTab("Edit");
  await openTab("Design");
  await openTab("Chat");

  expect(screen.getByPlaceholderText("Message the resume assistant")).toHaveDisplayValue(
    "Half written",
  );
  expect(routes()).toEqual(before);
});

test("the eye button saves the newest edit, then opens the PDF", async () => {
  fakeServer(server);
  const { user, openTab, openPdf } = await open();
  await openTab("Edit");
  await user.type(screen.getByLabelText("Full name"), " Jones");
  await openPdf();

  await waitFor(() => expect(mockPreview).toHaveBeenCalledWith({ title: "My resume" }));
  const order = routes();
  expect(order.indexOf("PATCH /resumes/r1")).toBeGreaterThan(-1);
  expect(order.indexOf("PATCH /resumes/r1")).toBeLessThan(order.indexOf("GET /resumes/r1/pdf"));
  expect(lastSaved()?.content.basics.fullName).toBe("Maya Lee Jones");
});

test("the PDF doesn't open when the newest edit couldn't be saved", async () => {
  fakeServer({ ...server, "PATCH /resumes/r1": serverError("Nope", 500) });
  const { user, openTab, openPdf } = await open();
  await openTab("Edit");
  await user.type(screen.getByLabelText("Full name"), " Jones");
  await openPdf();

  await waitFor(() =>
    expect(Alert.alert).toHaveBeenCalledWith(
      "Couldn't open the PDF",
      "Couldn't save your latest changes. Try again.",
    ),
  );
  expect(routes()).not.toContain("GET /resumes/r1/pdf");
});

test("says why when the server can't make the PDF", async () => {
  fakeServer({ ...server, "GET /resumes/r1/pdf": serverError("Resume data is invalid.") });
  const { openPdf } = await open();
  await openPdf();

  await waitFor(() =>
    expect(Alert.alert).toHaveBeenCalledWith("Couldn't open the PDF", "Resume data is invalid."),
  );
  expect(mockPreview).not.toHaveBeenCalled();
});

test("the assistant's edit goes into the resume and is saved", async () => {
  fakeServer(server);
  const { openTab, askAi, reply } = await open();
  await askAi();
  await reply("basics", { fullName: "Maya Lee", headline: "Senior Designer" });
  await openTab("Edit");

  expect(screen.getByLabelText("Headline")).toHaveDisplayValue("Senior Designer");
  await waitFor(() => expect(lastSaved()?.content.basics.headline).toBe("Senior Designer"), {
    timeout: 3000,
  });
  expect(lastSaved()?.content.skills).toEqual([{ name: "Figma" }]); // the rest is untouched
});

test("the assistant never overwrites what you changed while it was replying", async () => {
  fakeServer(server);
  const { user, openTab, askAi, reply } = await open();
  await askAi();
  await openTab("Edit");
  await user.type(screen.getByLabelText("Headline"), " and artist");
  await reply("basics", { fullName: "Maya Lee", headline: "Senior Designer" });

  expect(screen.getByLabelText("Headline")).toHaveDisplayValue("Designer and artist");
  await openTab("Chat");
  expect(screen.getByText(/Kept your changes to Personal information/)).toBeOnTheScreen();
});

test("a reply with broken data is ignored", async () => {
  fakeServer(server);
  const { openTab, askAi, reply } = await open();
  await askAi();
  await reply("basics", ["not", "the", "right", "shape"]);
  await openTab("Edit");

  expect(screen.getByLabelText("Full name")).toHaveDisplayValue("Maya Lee");
});
