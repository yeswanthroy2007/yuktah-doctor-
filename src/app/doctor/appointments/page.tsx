
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight, Video } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

const mockAppointments = [
  { id: 'appt-1', patientId: 'patient-001', patientName: 'John Doe', time: '09:00 AM', type: 'Virtual Follow-up', avatarSeed: 'patient-001' },
  { id: 'appt-2', patientId: 'patient-002', patientName: 'Alice Johnson', time: '10:30 AM', type: 'In-person Check-up', avatarSeed: 'patient-002' },
  { id: 'appt-3', patientId: 'patient-003', patientName: 'Robert Williams', time: '11:15 AM', type: 'In-person Check-up', avatarSeed: 'patient-003' },
  { id: 'appt-4', patientId: 'patient-004', patientName: 'Maria Garcia', time: '01:00 PM', type: 'Virtual Consultation', avatarSeed: 'patient-004' },
];


export default function AppointmentsPage() {
    const router = useRouter();

  return (
    <div className="space-y-6">
       <header className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/doctor')}>
                <ArrowLeft />
            </Button>
            <h1 className="text-3xl font-bold font-headline">Today's Appointments</h1>
        </header>

      <Card>
        <CardContent className="p-0">
            <div className="divide-y">
                {mockAppointments.map(appt => (
                    <div key={appt.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <Avatar>
                                <AvatarImage src={`https://picsum.photos/seed/${appt.avatarSeed}/100/100`} alt={appt.patientName} data-ai-hint="person portrait" />
                                <AvatarFallback>{appt.patientName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{appt.patientName}</p>
                                <p className="text-sm text-muted-foreground">{appt.time}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Badge variant={appt.type.startsWith('Virtual') ? 'secondary' : 'outline'}>{appt.type}</Badge>
                            {appt.type.startsWith('Virtual') && (
                                <Button variant="outline" size="icon">
                                    <Video className="h-4 w-4"/>
                                </Button>
                            )}
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={`/doctor/patient/${appt.patientId}`}>
                                    View Record <ChevronRight className="h-4 w-4 ml-1" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
