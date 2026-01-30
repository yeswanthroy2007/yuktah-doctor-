
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Activity, Clock } from 'lucide-react';


const doctorPerformance = [
    { name: "Dr. Evelyn Reed", patientCount: 35, avgWaitTime: 15, satisfaction: 95 },
    { name: "Dr. Alan Grant", patientCount: 28, avgWaitTime: 25, satisfaction: 92 },
    { name: "Dr. Ellie Sattler", patientCount: 42, avgWaitTime: 18, satisfaction: 98 },
];

const departmentPerformance = [
    { name: "Cardiology", patientCount: 80, avgWaitTime: 20 },
    { name: "Neurology", patientCount: 65, avgWaitTime: 30 },
    { name: "Pediatrics", patientCount: 110, avgWaitTime: 12 },
];

const chartConfig = {
  patientCount: {
    label: "Patients",
    color: "hsl(var(--chart-1))",
  },
} satisfies import("@/components/ui/chart").ChartConfig;


export default function PerformancePage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Doctor & Department Performance</h1>
            <p className="text-muted-foreground">Analyze performance metrics and workload for today.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Activity /> Doctor Performance</CardTitle>
                    <CardDescription>Patient load and satisfaction scores.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Patients Seen</TableHead>
                                <TableHead>Avg. Wait</TableHead>
                                <TableHead>Satisfaction</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {doctorPerformance.map(doc => (
                                <TableRow key={doc.name}>
                                    <TableCell className="font-medium">{doc.name}</TableCell>
                                    <TableCell>{doc.patientCount}</TableCell>
                                    <TableCell>{doc.avgWaitTime} min</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Progress value={doc.satisfaction} className="w-20" />
                                            <span>{doc.satisfaction}%</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Clock /> Department Workload</CardTitle>
                    <CardDescription>Patient traffic across major departments.</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="h-[250px]">
                        <ChartContainer config={chartConfig} className="w-full h-full">
                             <ResponsiveContainer>
                                <BarChart data={departmentPerformance}>
                                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                                    <Bar dataKey="patientCount" fill="hsl(var(--primary))" radius={4} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
