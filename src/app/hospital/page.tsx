
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  QrCode,
  Calendar,
  UserPlus,
  FileText,
  Clipboard,
  Upload,
  AlertTriangle,
  Send,
  BarChart,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { useUser } from "@/firebase";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { cn } from "@/lib/utils";

const dashboardFeatures = [
    { href: "/hospital/patient-lookup", icon: QrCode, label: "Scan QR / Patient Lookup", description: "Quickly find patient records by scanning their QR code or searching." },
    { href: "/hospital/appointments", icon: Calendar, label: "Centralized Scheduling", description: "Manage appointments for all doctors and departments." },
    { href: "/hospital/patient-registration", icon: UserPlus, label: "Patient Registration", description: "Create new Out-Patient (OP) and In-Patient (IP) records." },
    { href: "/hospital/op-sheets", icon: FileText, label: "Digital OP Sheets", description: "View and manage digital Out-Patient sheets." },
    { href: "/hospital/ip-sheets", icon: Clipboard, label: "Digital IP Sheets", description: "Access and update digital In-Patient records." },
    { href: "/hospital/reports", icon: Upload, label: "Upload Test Reports", description: "Directly upload lab results and reports to patient profiles." },
    { href: "/hospital/alerts", icon: AlertTriangle, label: "Critical Alerts Dashboard", description: "Monitor real-time alerts for critical patient values." },
    { href: "/hospital/emergency", icon: Send, label: "Emergency Priority Push", description: "Push emergency alerts to relevant staff via QR scan." },
    { href: "/hospital/summary", icon: BarChart, label: "Daily OP/IP Summary", description: "View summaries of daily patient visits and admissions." },
    { href: "/hospital/performance", icon: BarChart, label: "Doctor & Dept. Performance", description: "Analyze performance metrics for doctors and departments." },
];

const kpiCards = [
    { title: "Total Patients Today", value: "245", href: "/hospital/summary", icon: UserPlus },
    { title: "Appointments Booked", value: "180", href: "/hospital/appointments", icon: Calendar },
    { title: "Critical Alerts", value: "8", href: "/hospital/alerts", icon: AlertTriangle, color: "text-red-500" },
    { title: "Avg. Wait Time", value: "22 min", href: "/hospital/performance", icon: BarChart },
];

const weeklyPatientData = [
  { week: "Week 1", patients: 1250 },
  { week: "Week 2", patients: 1380 },
  { week: "Week 3", patients: 1520 },
  { week: "Week 4", patients: 1450 },
];

const departmentWorkload = [
  { name: 'Cardio', patients: 80 },
  { name: 'Neuro', patients: 65 },
  { name: 'Peds', patients: 110 },
  { name: 'Ortho', patients: 75 },
  { name: 'Onco', patients: 40 },
  { name: 'General', patients: 95 },
];

const chartConfig = {
  patients: {
    label: "Patients",
    color: "hsl(var(--chart-1))",
  },
} satisfies import("@/components/ui/chart").ChartConfig;


export default function HospitalDashboardPage() {
    const { user } = useUser();

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Hospital Administration Dashboard</h1>
                <p className="text-muted-foreground">Welcome, {user?.displayName || user?.email}.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {kpiCards.map((kpi) => (
                    <Link href={kpi.href} key={kpi.title}>
                        <Card className="hover:bg-muted/50 transition-colors">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                                <kpi.icon className={cn("h-4 w-4 text-muted-foreground", kpi.color)} />
                            </CardHeader>
                            <CardContent>
                                <div className={cn("text-2xl font-bold", kpi.color)}>{kpi.value}</div>
                                <p className="text-xs text-muted-foreground">View Details</p>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
            
            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Weekly Patient Trends</CardTitle>
                        <CardDescription>Total patient visits over the past 4 weeks.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px] w-full">
                            <ChartContainer config={chartConfig} className="w-full h-full">
                                <ResponsiveContainer>
                                    <RechartsBarChart data={weeklyPatientData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                                        <Bar dataKey="patients" fill="hsl(var(--primary))" radius={4} />
                                    </RechartsBarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Department Workload</CardTitle>
                        <CardDescription>Patient distribution across departments today.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px] w-full">
                            <ChartContainer config={chartConfig} className="w-full h-full">
                                <ResponsiveContainer>
                                    <RechartsBarChart data={departmentWorkload} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                                        <Bar dataKey="patients" fill="hsl(var(--primary))" radius={4} />
                                    </RechartsBarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Dashboard Features</CardTitle>
                    <CardDescription>Select a feature to get started.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        {dashboardFeatures.map((feature) => (
                             <Link href={feature.href} key={feature.label} className="block">
                                <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-primary/10 rounded-lg">
                                            <feature.icon className="h-6 w-6 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">{feature.label}</p>
                                            <p className="text-sm text-muted-foreground">{feature.description}</p>
                                        </div>
                                    </div>
                                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
