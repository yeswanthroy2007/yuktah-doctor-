
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function UploadReportsPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Upload Test Reports</h1>
            <p className="text-muted-foreground">Upload lab results or other reports directly to a patient's profile.</p>
        </div>

        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Upload New Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Patient Identifier</Label>
                    <Input placeholder="Enter Patient ID or search for patient..." />
                </div>
                 <div className="space-y-2">
                    <Label>Report Title</Label>
                    <Input placeholder="e.g., Complete Blood Count" />
                </div>
                 <div className="space-y-2">
                    <Label>Select File</Label>
                    <Input type="file" />
                </div>
                 <Button className="w-full">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Report
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}
