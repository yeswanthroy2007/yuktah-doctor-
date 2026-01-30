
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Send, QrCode } from "lucide-react";

export default function EmergencyPushPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Emergency Priority Push (QR)</h1>
            <p className="text-muted-foreground">Push emergency alerts to relevant staff via a QR scan.</p>
        </div>

        <Card className="max-w-md mx-auto text-center">
            <CardHeader>
                <CardTitle>Initiate Emergency Alert</CardTitle>
                <CardDescription>Scan an emergency location QR code to push a "Code Blue" or other priority alert to all relevant personnel.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button size="lg">
                    <QrCode className="mr-2 h-5 w-5" />
                    Scan Location QR & Send Alert
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}
