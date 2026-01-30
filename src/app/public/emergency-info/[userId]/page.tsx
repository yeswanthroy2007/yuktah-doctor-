
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, User, HeartPulse, ShieldAlert, Pill, Phone } from 'lucide-react';
import type { PublicPatientInfo } from '@/lib/data';

type Status = 'loading' | 'success' | 'error';

export default function PublicEmergencyInfoPage() {
  const params = useParams();
  const userId = params.userId as string;

  const [status, setStatus] = useState<Status>('loading');
  const [patientInfo, setPatientInfo] = useState<PublicPatientInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      const fetchInfo = async () => {
        setStatus('loading');
        try {
          const response = await fetch(`/api/emergency-info/${userId}`);
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Error: ${response.status}`);
          }
          const data: PublicPatientInfo = await response.json();
          setPatientInfo(data);
          setStatus('success');
        } catch (e: any) {
          console.error(e);
          setError(e.message || 'An unknown error occurred.');
          setStatus('error');
        }
      };
      fetchInfo();
    }
  }, [userId]);

  const InfoItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | undefined | null }) => (
    <div className="flex items-start gap-4">
      <div className="text-muted-foreground mt-1">{icon}</div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="font-semibold text-lg">{value || 'Not provided'}</p>
      </div>
    </div>
  );

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-lg">
        {status === 'loading' && (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
            <h2 className="text-xl font-semibold">Loading Emergency Info...</h2>
          </div>
        )}
        {status === 'error' && (
          <Alert variant="destructive">
            <AlertTitle>Could Not Load Information</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {status === 'success' && patientInfo && (
          <Card className="shadow-2xl">
            <CardHeader className="text-center bg-red-600 text-white rounded-t-lg p-6">
              <HeartPulse className="mx-auto h-12 w-12 mb-2" />
              <CardTitle className="font-headline text-2xl">Emergency Medical File</CardTitle>
              <CardDescription className="text-red-100">This information is confidential.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-2xl bg-gray-200">
                    {patientInfo.name ? patientInfo.name.charAt(0) : <User />}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Patient Name</p>
                  <p className="text-2xl font-bold">{patientInfo.name}</p>
                </div>
              </div>

              <div className="space-y-5">
                <InfoItem 
                  icon={<HeartPulse className="h-6 w-6"/>}
                  label="Blood Group" 
                  value={patientInfo.emergencyInfo.bloodGroup === 'Other' ? patientInfo.emergencyInfo.bloodGroupOther : patientInfo.emergencyInfo.bloodGroup} 
                />
                <InfoItem 
                  icon={<ShieldAlert className="h-6 w-6"/>}
                  label="Allergies" 
                  value={patientInfo.emergencyInfo.allergies === 'Other' ? patientInfo.emergencyInfo.allergiesOther : patientInfo.emergencyInfo.allergies} 
                />
                <InfoItem 
                  icon={<Pill className="h-6 w-6"/>}
                  label="Current Medications" 
                  value={patientInfo.emergencyInfo.medications === 'Other' ? patientInfo.emergencyInfo.medicationsOther : patientInfo.emergencyInfo.medications} 
                />
                <InfoItem 
                  icon={<Phone className="h-6 w-6"/>}
                  label="Emergency Contact" 
                  value={patientInfo.emergencyInfo.emergencyContact} 
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
