import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { api } from '@/lib/api';
import { isGenerating } from '../lib/is-generating';
import type { Application } from '../types/types';
import { applicationKeys } from './keys';

export function getApplications() {
    return api<Application[]>("/applications");
}

/** Pass `live` on screens that show statuses, to keep refetching while the server is generating. */
export function useApplications({ live = false }: { live?: boolean } = {}) {
    const isFocused = useIsFocused();

    return useQuery({
        queryKey: applicationKeys.all,
        queryFn: getApplications,
        refetchInterval: (query) => {
            const generating = query.state.data?.some(({ status }) => isGenerating(status));

            return live && isFocused && generating ? 2000 : false;
        },
    });
}
