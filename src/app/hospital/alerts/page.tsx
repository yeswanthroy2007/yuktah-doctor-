
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const alerts = [
    {
        id: 'alert-1',
        patientId: 'patient-001',
        patientName: 'John Doe',
        room: 'IP-102',
        alert: 'High Blood Pressure',
        details: 'BP: 180/110 mmHg. Immediate attention required.',
        priority: 'High',
        timestamp: '2 mins ago'
    },
    {
        id: 'alert-2',
        patientId: 'patient-002',
        patientName: 'Alice Johnson',
        room: 'OPD-3',
        alert: 'Low O2 Saturation',
        details: 'SpO2: 89%. Please monitor.',
        priority: 'Medium',
        timestamp: '15 mins ago'
    },
    {
        id: 'alert-3',
        patientId: 'patient-003',
        patientName: 'Robert Williams',
        room: 'ICU-5',
        alert: 'Arrhythmia Detected',
        details: 'Irregular heartbeat detected on ECG.',
        priority: 'High',
        timestamp: '1 hour ago'
    }
];

export default function AlertsDashboardPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Critical Alerts Dashboard</h1>
            <p className="text-muted-foreground">Real-time monitoring of critical patient values and events.</p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Active Alerts</CardTitle>
                <CardDescription>3 active alerts requiring attention.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {alerts.map(alert => {
                        const isHighPriority = alert.priority === 'High';
                        return (
                             <Card key={alert.id} className={isHighPriority ? "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800" : "bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800"}>
                                <CardContent className="p-4 flex items-center space-x-4">
                                    <div className={isHighPriority ? "text-red-600" : "text-amber-600"}>
                                        <AlertTriangle className="h-8 w-8" />
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-bold">{alert.patientName} <span className="font-normal text-muted-foreground">({alert.room})</span></p>
                                                <p className="text-sm font-semibold">{alert.alert}</p>
                                                <p className="text-sm text-muted-foreground">{alert.details}</p>
                                            </div>
                                             <Badge variant={isHighPriority ? "destructive" : "default"} className={!isHighPriority ? "bg-amber-500 hover:bg-amber-600" : ""}>{alert.priority} Priority</Badge>
                                        </div>
                                         <div className="flex items-center justify-between mt-2">
                                            <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
                                            <Button asChild variant="link" size="sm" className="p-0 h-auto">
                                                <Link href={`/hospital/patient-lookup?id=${alert.patientId}`}>View Patient File</Link>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
