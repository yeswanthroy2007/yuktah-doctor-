
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight, Handshake } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { mockPatients, mockConsultationRequests } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from 'date-fns';

const consultationData = mockConsultationRequests.map(consult => {
    const patientDetails = mockPatients.find(p => p.id === consult.patientId);
    return {
        ...consult,
        patientName: patientDetails?.name,
        patientAvatarSeed: patientDetails?.id,
    }
}).filter(c => c.patientName);


export default function ConsultationsPage() {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/doctor')}>
                <ArrowLeft />
            </Button>
            <div>
                <h1 className="text-3xl font-bold font-headline">Cross-Consultation Requests</h1>
                <p className="text-muted-foreground">All pending and completed consultation requests.</p>
            </div>
        </header>

      <Card>
        <CardContent className="p-0">
            <div className="divide-y">
                {consultationData.map(consult => {
                    const dateValue = consult.createdAt;
                    const parsedDate = typeof dateValue === 'string' ? parseISO(dateValue) : dateValue;
                    
                    return (
                        <div key={consult.id} className="p-4 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <Avatar>
                                        <AvatarImage src={`https://picsum.photos/seed/${consult.patientAvatarSeed}/100/100`} alt={consult.patientName!} data-ai-hint="person portrait" />
                                        <AvatarFallback>{consult.patientName!.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{consult.patientName}</p>
                                        <p className="text-sm text-muted-foreground">{consult.specialty}{consult.toDoctorName ? ` - Ref. to ${consult.toDoctorName}` : ''}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Badge variant={consult.status === 'Pending' ? 'destructive' : 'secondary'}>{consult.status}</Badge>
                                    <p className="text-sm text-muted-foreground">
                                        {isClient && parsedDate ? format(parsedDate, 'PPp') : '...'}
                                    </p>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href={`/doctor/patient/${consult.patientId}`}>
                                            View Record <ChevronRight className="h-4 w-4 ml-1" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                            <div className="mt-4 ml-14 p-3 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded-r-md">
                                <div className="flex items-start gap-2">
                                    <Handshake className="h-5 w-5 text-green-600 mt-0.5" />
                                    <div>
                                        <h4 className="font-semibold text-green-800 dark:text-green-300">Reason for Consultation</h4>
                                        <p className="text-sm text-green-700 dark:text-green-400">{consult.reason}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </CardContent>
      </Card>
       <div className="flex justify-center mt-6">
            <Button asChild variant="outline">
                <Link href="/doctor">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>
            </Button>
        </div>
    </div>
  );
}

    