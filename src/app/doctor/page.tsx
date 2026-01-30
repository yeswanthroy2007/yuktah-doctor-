"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2, Search, Users, Calendar, Bell, Handshake } from "lucide-react";
import { mockPatients, UserProfile } from "@/lib/data";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DoctorDashboardPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const router = useRouter();

    // Use mock data instead of Firestore
    const allPatients = mockPatients;
    const loading = false; // Not loading from a database anymore

    const filteredPatients = useMemo(() => {
        if (!allPatients) return [];
        if (!searchTerm) return allPatients;
        // Client-side filtering for the search term
        return allPatients.filter(patient => 
            patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
            patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allPatients, searchTerm]);

    const dashboardStats = [
        { title: "Today's Appointments", value: "4", icon: Calendar, href: "/doctor/appointments", color: "text-sky-500" },
        { title: "High-Priority Patients", value: "3", icon: Users, href: "/doctor/priority-patients", color: "text-red-500" },
        { title: "Cross Consultations", value: "2", icon: Handshake, href: "/doctor/consultations", color: "text-green-500" },
    ]

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Doctor's Dashboard</h1>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {dashboardStats.map(stat => (
                    <Link href={stat.href} key={stat.title}>
                        <Card className="hover:bg-muted/50 transition-colors">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                                <stat.icon className={`h-4 w-4 text-muted-foreground ${stat.color}`} />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stat.value}</div>
                                <p className="text-xs text-muted-foreground">View Details</p>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Patient Directory</CardTitle>
                    <div className="relative mt-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search by name or email..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Patient</TableHead>
                                <TableHead className="hidden sm:table-cell">Email</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center h-24">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                                    </TableCell>
                                </TableRow>
                            ) : filteredPatients.length > 0 ? (
                                filteredPatients.map((patient) => (
                                    <TableRow key={patient.id} className="cursor-pointer" onClick={() => router.push(`/doctor/patient/${patient.id}`)}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarImage src={`https://picsum.photos/seed/${patient.id}/100/100`} alt={patient.name} data-ai-hint="person portrait" />
                                                    <AvatarFallback>{patient.name?.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <span className="font-medium">{patient.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">{patient.email}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">
                                                View Record <ChevronRight className="h-4 w-4 ml-1" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center h-24">
                                        No patients found in mock data.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
