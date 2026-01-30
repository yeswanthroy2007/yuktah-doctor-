
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function UploadPrescriptionPage() {

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Page Deprecated</h1>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>This Page is No Longer in Use</CardTitle>
          <CardDescription>
            Prescriptions are now written directly from the patient's detail page to improve workflow efficiency.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Button asChild>
                <Link href="/doctor">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Patient Directory
                </Link>
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}

    