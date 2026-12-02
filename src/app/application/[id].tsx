import { useLocalSearchParams } from "expo-router";

import ApplicationDetailScreen from "@/features/applications/screens/application-detail-screen";

export default function ApplicationDetailRoute() {
    const { id } = useLocalSearchParams<{ id: string }>();
    
    return <ApplicationDetailScreen id={id} />;
}