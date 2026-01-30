
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight, FileWarning } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { mockPatientReports, mockPatients, Report } from "@/lib/data";
import { format, parseISO } from "date-fns";

type ReportAlert = Report & { patientName: string; avatarSeed: string | undefined; alerts: string };

const reportAlerts = mockPatientReports.map(report => {
    const alerts = report.analysis?.healthParameters.filter(p => p.change.includes('🔴'));
    if (alerts && alerts.length > 0) {
        const patient = mockPatients.find(p => p.id === report.patientId);
        return {
            ...report,
            patientName: patient?.name || 'Unknown Patient',
            avatarSeed: report.patientId,
            alerts: alerts.map(a => a.name).join(', '),
        }
    }
    return null;
}).filter(Boolean) as ReportAlert[];

export default function ReportAlertsPage() {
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
                <h1 className="text-3xl font-bold font-headline">Recent Report Alerts</h1>
                <p className="text-muted-foreground">Newly uploaded patient reports with critical values.</p>
            </div>
        </header>

      <Card>
        <CardContent className="p-0">
            <div className="divide-y">
                {reportAlerts.length > 0 ? reportAlerts.map(report => {
                    const dateValue = report.date;
                    const parsedDate = typeof dateValue === 'string' ? parseISO(dateValue) : dateValue;
                    return (
                        <div key={report.id} className="p-4 hover:bg-muted/50 transition-colors">
                             <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <Avatar>
                                        <AvatarImage src={`https://picsum.photos/seed/${report.avatarSeed}/100/100`} alt={report.patientName} data-ai-hint="person portrait" />
                                        <AvatarFallback>{report.patientName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{report.patientName}</p>
                                        <p className="text-sm text-muted-foreground">{report.title}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <p className="text-sm text-muted-foreground">
                                        {isClient && parsedDate ? format(parsedDate, 'PPp') : '...'}
                                    </p>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href={`/doctor/patient/${report.patientId}`}>
                                            View Record <ChevronRight className="h-4 w-4 ml-1" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                             <div className="mt-4 ml-14 p-3 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-r-md">
                                <div className="flex items-start gap-2">
                                    <FileWarning className="h-5 w-5 text-amber-600 mt-0.5" />
                                    <div>
                                        <h4 className="font-semibold text-amber-800 dark:text-amber-300">Critical Parameters</h4>
                                        <p className="text-sm text-amber-700 dark:text-amber-400">{report.alerts}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                }) : (
                    <div className="p-10 text-center">
                        <p className="text-muted-foreground">No recent report alerts found.</p>
                    </div>
                )}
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

    