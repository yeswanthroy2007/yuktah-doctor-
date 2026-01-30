
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { mockPatients } from "@/lib/data";

const priorityPatientsData = [
    { id: 'patient-001', reason: 'Low medication adherence (85%) and high cholesterol.' },
    { id: 'patient-003', reason: 'Newly diagnosed with Type 2 Diabetes (HbA1c 7.8%), needs monitoring.' },
    { id: 'patient-005', reason: 'Post-operative follow-up required.' },
];

const priorityPatients = priorityPatientsData.map(priority => {
    const patientDetails = mockPatients.find(p => p.id === priority.id);
    return {
        ...patientDetails,
        ...priority
    }
}).filter(p => p.name);


export default function PriorityPatientsPage() {
    const router = useRouter();

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/doctor')}>
                <ArrowLeft />
            </Button>
            <div>
                <h1 className="text-3xl font-bold font-headline">High-Priority Patients</h1>
                <p className="text-muted-foreground">Patients flagged for immediate attention.</p>
            </div>
        </header>

      <Card>
        <CardContent className="p-0">
            <div className="divide-y">
                {priorityPatients.map(patient => (
                    <div key={patient.id} className="p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Avatar>
                                    <AvatarImage src={`https://picsum.photos/seed/${patient.id}/100/100`} alt={patient.name} data-ai-hint="person portrait" />
                                    <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{patient.name}</p>
                                    <p className="text-sm text-muted-foreground">{patient.email}</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={`/doctor/patient/${patient.id}`}>
                                    View Record <ChevronRight className="h-4 w-4 ml-1" />
                                </Link>
                            </Button>
                        </div>
                        <div className="mt-4 ml-14 p-3 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-r-md">
                            <div className="flex items-start gap-2">
                                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                                <div>
                                    <h4 className="font-semibold text-red-800 dark:text-red-300">Reason for Priority</h4>
                                    <p className="text-sm text-red-700 dark:text-red-400">{patient.reason}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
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
