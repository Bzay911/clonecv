import { useQuery } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { useApplications } from '@/features/applications/queries/get-all-applications';
import { useResumes } from '@/features/resumes/queries/get-all-resumes';
import { api } from '@/lib/api';
import type { Me } from './types';

// The fetch function: calls GET /api/v1/me
export function getMe() {
  return api<Me>('/me');
}

// The hook screens use: caching, loading and error state on top of getMe()
export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: getMe,
  });
}

/** How many of each the user has, counted from the same lists the tabs show. undefined = not loaded yet. */
export function useCounts() {
  const { data: applications, refetch: refetchApplications } = useApplications();
  const { data: resumes, refetch: refetchResumes } = useResumes();

  // The server adds a resume when an application finishes, so check again each time the screen opens.
  useFocusEffect(
    useCallback(() => {
      refetchApplications({ cancelRefetch: false });
      refetchResumes({ cancelRefetch: false });
    }, [refetchApplications, refetchResumes]),
  );

  return {
    applications: applications?.length,
    resumes: resumes?.length,
    // The server writes one cover letter per application, then marks the application ready.
    coverLetters: applications?.filter(({ status }) => status === 'ready').length,
  };
}
