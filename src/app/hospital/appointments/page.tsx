
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, User, Calendar as CalendarIcon } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { mockDoctors } from "@/lib/data";

const appointments = [
    { id: 1, time: "09:00 AM", patientName: "John Doe", avatarSeed: "patient-001", doctor: "Dr. Evelyn Reed", department: "Cardiology", status: "Confirmed" },
    { id: 2, time: "09:30 AM", patientName: "Alice Johnson", avatarSeed: "patient-002", doctor: "Dr. Alan Grant", department: "Neurology", status: "Confirmed" },
    { id: 3, time: "10:00 AM", patientName: "Robert Williams", avatarSeed: "patient-003", doctor: "Dr. Ellie Sattler", department: "Endocrinology", status: "Arrived" },
    { id: 4, time: "10:30 AM", patientName: "Maria Garcia", avatarSeed: "patient-004", doctor: "Dr. Evelyn Reed", department: "Cardiology", status: "Confirmed" },
    { id: 5, time: "11:00 AM", patientName: "James Smith", avatarSeed: "patient-005", doctor: "Dr. Alan Grant", department: "Neurology", status: "New" },
];

export default function HospitalAppointmentsPage() {
  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold font-headline">Centralized Appointment Scheduling</h1>
                <p className="text-muted-foreground">Manage appointments across all departments and doctors.</p>
            </div>
            <Button>
                <Plus className="mr-2 h-4 w-4" />
                Schedule Appointment
            </Button>
        </div>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Today's Schedule
                </CardTitle>
                <CardDescription>A complete view of all appointments scheduled for today.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Time</TableHead>
                            <TableHead>Patient</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Doctor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {appointments.map(appt => (
                            <TableRow key={appt.id}>
                                <TableCell className="font-medium">{appt.time}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={`https://picsum.photos/seed/${appt.avatarSeed}/40/40`} alt={appt.patientName} data-ai-hint="person portrait" />
                                            <AvatarFallback>{appt.patientName.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span>{appt.patientName}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{appt.department}</TableCell>
                                <TableCell>{appt.doctor}</TableCell>
                                <TableCell>
                                    <Badge variant={
                                        appt.status === 'Arrived' ? 'default' :
                                        appt.status === 'Confirmed' ? 'secondary' : 'outline'
                                    }>{appt.status}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm">Manage</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}
