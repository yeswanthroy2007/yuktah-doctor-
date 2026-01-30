
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function PatientLookupPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Scan QR / Patient Lookup</h1>
            <p className="text-muted-foreground">Quickly find patient records.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Scan Patient QR Code</CardTitle>
                    <CardDescription>Use the device camera to scan the patient's QR code for instant access.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center text-center p-8">
                     <div className="p-4 bg-muted rounded-lg border-2 border-dashed">
                        <QrCode className="h-32 w-32 text-muted-foreground" />
                    </div>
                    <Button className="mt-6">
                        <QrCode className="mr-2 h-4 w-4" />
                        Start Camera Scan
                    </Button>
                </CardContent>
            </Card>
            <Card>
                 <CardHeader>
                    <CardTitle>Manual Patient Lookup</CardTitle>
                    <CardDescription>Search for a patient by their name, ID, or phone number.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search by name, ID, or phone..."
                            className="pl-10"
                        />
                    </div>
                    <Button className="w-full">
                        <Search className="mr-2 h-4 w-4" />
                        Search Patient
                    </Button>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
