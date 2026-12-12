export type ApplicationStatus =
  | "processing"
  | "awaiting_response"
  | "generating_resume"
  | "generating_cover_letter"
  | "scoring"
  | "ready"
  | "failed";

export type FitInsights = {
  fitScore: number;
  summary?: string;
  strengths?: string[];
  gaps?: string[];
};

export type Application = {
  id: string;
  title: string;
  jobTitle: string;
  company: string;
  location: string;
  status: ApplicationStatus;
  fitInsights: FitInsights | null;
  createdAt: string;
};

type ApplicationDocument = {
  id: string;
  name: string;
  updatedAt: string;
};

type ApplicationQuizQuestion = {
  id: string;
  question: string;
  hint?: string;
  type: "single" | "multi" | "text";
  options?: string[];
  allowCustom?: boolean;
  placeholder?: string;
};

export type ApplicationQuizAnswer = {
  questionId: string;
  question: string;
  type: ApplicationQuizQuestion["type"];
  options: string[];
  selected: string[];
  custom?: string;
};

export type ApplicationDetail = Omit<Application, "createdAt"> & {
  errorMessage: string | null;
  jobDescription: string;
  quizQuestions: ApplicationQuizQuestion[];
  resume: ApplicationDocument | null;
  coverLetter: (ApplicationDocument & { body: string }) | null;
};
