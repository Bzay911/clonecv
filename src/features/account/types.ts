import type { ResumeContent } from '@/features/resumes/types/types';

export type Me = {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    onboardedAt: string | null;
    createdAt: string;
  };
  subscription: { plan: string; status: string; currentPeriodEnd: string | null } | null;
  usage: { applicationsCount: number; resumesCount: number; coverLettersCount: number } | null;
};

/** What the server has read from the user's imported resumes. Empty until they import one. */
export type CareerProfile = { content: ResumeContent; completion: number };
