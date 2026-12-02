import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApplicationDetail } from "../types/types";
import { applicationKeys } from "./keys";


export function getApplication(id:string){
    return api<ApplicationDetail>(`/applications/${id}`);
}

export function useApplication(id:string){
    return useQuery({
        queryKey: applicationKeys.detail(id),
        queryFn: () => getApplication(id),
    });
}