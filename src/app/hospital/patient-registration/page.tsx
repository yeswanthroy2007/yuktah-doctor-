
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function PatientRegistrationPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold font-headline">Patient Registration</h1>
            <p className="text-muted-foreground">Create new patient profiles for Out-Patient (OP) or In-Patient (IP) services.</p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>New Patient Details</CardTitle>
                <CardDescription>Fill in the form to register a new patient.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" placeholder="John Doe" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="dob">Date of Birth</Label>
                        <Input id="dob" type="date" />
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="contact">Contact Number</Label>
                    <Input id="contact" placeholder="9876543210" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" placeholder="123 Main St, Anytown" />
                </div>
                 <Button className="w-full">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Register Patient
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}
