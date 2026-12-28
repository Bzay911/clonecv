import { useMutation, useQuery } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { useApplications } from '@/features/applications/queries/get-all-applications';
import { useResumes } from '@/features/resumes/queries/get-all-resumes';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import type { CareerProfile, Me } from './types';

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

// GET /api/v1/career-profile
export function getCareerProfile() {
  return api<CareerProfile>('/career-profile');
}

export function useCareerProfile() {
  return useQuery({
    queryKey: ['career-profile'],
    queryFn: getCareerProfile,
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

/** Deletes the account and everything in it, then signs out, which returns the user to the login screen. */
export function useDeleteAccount() {
  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.deleteUser();
      if (!error) return;

      // The server only allows this within a day of logging in.
      if (error.code === 'SESSION_EXPIRED')
        throw new Error('To keep your account safe, log out, log in again, then delete it.');
      // The server hasn't switched account deletion on.
      if (error.status === 404) throw new Error("Deleting accounts isn't available yet.");
      throw new Error('Something went wrong. Try again.');
    },
    onSuccess: () => authClient.signOut(),
  });
}
