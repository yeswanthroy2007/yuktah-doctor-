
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

const outPatients = mockPatients.slice(2, 5).map((p, i) => ({
    ...p,
    opNumber: `OP-20240728-${101+i}`,
    doctor: i % 2 === 0 ? "Dr. Ellie Sattler" : "Dr. Evelyn Reed",
    status: i === 1 ? "Consulted" : "Waiting"
}));


export default function OPSheetsPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Digital Out-Patient (OP) Sheets</h1>
            <p className="text-muted-foreground">View and manage records for today's out-patients.</p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Out-Patient Lookup</CardTitle>
                 <div className="flex items-center gap-2 mt-2">
                    <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search by patient name or OP number..."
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
                            <TableHead>OP Number</TableHead>
                            <TableHead>Consulting Doctor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {outPatients.map(patient => (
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
                                <TableCell>{patient.opNumber}</TableCell>
                                <TableCell>{patient.doctor}</TableCell>
                                <TableCell>
                                    <Badge variant={patient.status === 'Consulted' ? 'secondary' : 'default'}>
                                        {patient.status}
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
