
"use client";

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function WritePrescriptionRedirectPage() {
    const router = useRouter();
    const params = useParams();
    const patientId = params.patientId as string;

    useEffect(() => {
        if (patientId) {
            router.replace(`/doctor/patient/${patientId}`);
        }
    }, [patientId, router]);

    return (
        <div className="flex flex-col h-full w-full items-center justify-center text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin" />
            <h1 className="text-xl font-semibold">Redirecting...</h1>
            <p className="text-muted-foreground">The prescription workflow has been updated. Redirecting you to the patient's page.</p>
        </div>
    );
}

    