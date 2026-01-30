
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BarChart, Users, Bed, UserPlus, ArrowUp, ArrowDown } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartStyle } from '@/components/ui/chart';
import { Bar, XAxis, YAxis, ResponsiveContainer, BarChart as RechartsBarChart } from 'recharts';
import Link from "next/link";

const opSummaryData = [
    { department: "Cardiology", visits: 45 },
    { department: "Neurology", visits: 30 },
    { department: "Orthopedics", visits: 25 },
    { department: "Pediatrics", visits: 50 },
    { department: "General", visits: 35 },
];

const ipSummaryData = [
    { unit: "ICU", patients: 8 },
    { unit: "General Ward", patients: 25 },
    { unit: "Maternity", patients: 5 },
    { unit: "Pediatric Ward", patients: 4 },
];

const chartConfig = {
  visits: {
    label: "Visits",
    color: "hsl(var(--chart-1))",
  },
  patients: {
      label: "Patients",
      color: "hsl(var(--chart-2))",
  }
} satisfies import("@/components/ui/chart").ChartConfig;


export default function DailySummaryPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Daily OP/IP Summary</h1>
            <p className="text-muted-foreground">A summary of patient visits, admissions, and discharges for today.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <Link href="/hospital/op-sheets">
                <Card className="hover:bg-muted/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total OP Visits</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">185</div>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/hospital/patient-registration">
                <Card className="hover:bg-muted/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">New OP Patients</CardTitle>
                        <UserPlus className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">+32</div>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/hospital/ip-sheets">
                <Card className="hover:bg-muted/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total In-Patients</CardTitle>
                        <Bed className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">42</div>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/hospital/ip-sheets">
                <Card className="hover:bg-muted/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Admitted Today</CardTitle>
                        <ArrowUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">+8</div>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/hospital/ip-sheets">
                <Card className="hover:bg-muted/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Discharged Today</CardTitle>
                        <ArrowDown className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">-5</div>
                    </CardContent>
                </Card>
            </Link>
        </div>


        <div className="grid gap-6 md:grid-cols-2">
             <Card>
                <CardHeader>
                    <CardTitle>Out-Patient Department Visits</CardTitle>
                </CardHeader>
                <CardContent>
                     <div className="h-[250px]">
                        <ChartContainer config={chartConfig} className="w-full h-full">
                            <RechartsBarChart accessibilityLayer data={opSummaryData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                                <XAxis dataKey="department" tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                <YAxis tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="visits" fill="hsl(var(--primary))" radius={4} />
                            </RechartsBarChart>
                        </ChartContainer>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>In-Patient Unit Distribution</CardTitle>
                </CardHeader>
                 <CardContent>
                    <div className="h-[250px]">
                        <ChartContainer config={chartConfig} className="w-full h-full">
                           <RechartsBarChart accessibilityLayer data={ipSummaryData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                                <XAxis dataKey="unit" tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                <YAxis tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="patients" fill="hsl(var(--primary))" radius={4} />
                            </RechartsBarChart>
                        </ChartContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
