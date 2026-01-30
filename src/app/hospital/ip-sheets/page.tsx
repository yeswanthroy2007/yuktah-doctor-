
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, QrCode } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { mockPatients } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const inPatients = mockPatients.slice(0, 3).map((p, i) => ({
    ...p,
    room: `ICU-${i+1}`,
    admitted: `2024-07-2${i+3}`,
    doctor: i % 2 === 0 ? "Dr. Evelyn Reed" : "Dr. Alan Grant",
    condition: i === 0 ? "Critical" : "Stable"
}));

export default function IPSheetsPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Digital In-Patient (IP) Sheets</h1>
            <p className="text-muted-foreground">Access and manage records for currently admitted patients.</p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>In-Patient Lookup</CardTitle>
                 <div className="flex items-center gap-2 mt-2">
                    <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search by patient name, IP number, or room..."
                            className="pl-10"
                        />
                    </div>
                    <Button variant="outline" size="icon">
                        <QrCode className="h-5 w-5" />
                        <span className="sr-only">Scan QR Code</span>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Patient</TableHead>
                            <TableHead>Room No.</TableHead>
                            <TableHead>Admitting Doctor</TableHead>
                            <TableHead>Condition</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {inPatients.map(patient => (
                            <TableRow key={patient.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={`https://picsum.photos/seed/${patient.id}/40/40`} alt={patient.name} data-ai-hint="person portrait" />
                                            <AvatarFallback>{patient.name?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium">{patient.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{patient.room}</TableCell>
                                <TableCell>{patient.doctor}</TableCell>
                                <TableCell>
                                    <Badge variant={patient.condition === 'Critical' ? 'destructive' : 'secondary'}>
                                        {patient.condition}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={`/doctor/patient/${patient.id}`}>View Sheet</Link>
                                    </Button>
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
