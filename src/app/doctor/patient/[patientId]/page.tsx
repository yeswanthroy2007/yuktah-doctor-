
"use client";

import { useParams, useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { UserProfile, Report, ClinicalNote, Prescription, mockPatients, mockPatientReports, mockPatientNotes, mockPrescriptions, PrescribedMedication, ConsultationRequest, mockConsultationRequests, mockDoctors, commonMedicationsList } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Loader2, Mail, AlertTriangle, Pill, Plus, Send, Trash2, Handshake } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { collection, addDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertTitle, AlertDescription as AlertDesc } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";


const getBadgeVariant = (change: string) => {
    if (change.includes('🟢')) return 'secondary';
    if (change.includes('🟡')) return 'outline';
    if (change.includes('🔴')) return 'destructive';
    return 'default';
}

const getChangeDescription = (change: string) => {
  if (change.includes('🟢')) return "Stable";
  if (change.includes('🟡')) return "Caution";
  if (change.includes('🔴')) return "Alert";
  if (change.includes('🔵')) return "Initial";
  return "Status"
}

const specialties = [
    'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology', 'Neurology', 'Oncology', 'Orthopedics', 'Pediatrics', 'Psychiatry', 'Pulmonology'
];

const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
const minutes = ['00', '15', '30', '45'];

// Helper function to safely parse dates from various sources
const safeParseDate = (date: Date | string | Timestamp | undefined): Date | null => {
    if (!date) return null;
    if (date instanceof Timestamp) return date.toDate();
    if (typeof date === 'string') {
        try {
            return parseISO(date);
        } catch (e) {
            return null; // Invalid ISO string
        }
    }
    // Assumes it's already a Date object
    return date;
}


export default function DoctorPatientDetailPage() {
    const router = useRouter();
    const params = useParams();
    const patientId = params.patientId as string;
    const { user: doctor } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    // --- MOCK DATA INSTEAD OF FIRESTORE ---
    const patient = useMemo(() => mockPatients.find(p => p.id === patientId), [patientId]);
    const reports = useMemo(() => mockPatientReports.filter(r => r.patientId === patientId), [patientId]);
    const [notes, setNotes] = useState(() => mockPatientNotes.filter(n => n.patientId === patientId));
    const [prescriptions, setPrescriptions] = useState(() => mockPrescriptions.filter(p => p.patientId === patientId));
    const [consultations, setConsultations] = useState(() => mockConsultationRequests.filter(c => c.patientId === patientId));
    const patientLoading = false;
    // --- END MOCK DATA ---

    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [newNote, setNewNote] = useState('');
    const [isSavingNote, setIsSavingNote] = useState(false);

    const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
    const [newPrescriptionMeds, setNewPrescriptionMeds] = useState<Partial<PrescribedMedication>[]>([{ timings: ['09:00'] }]);
    const [newPrescriptionNotes, setNewPrescriptionNotes] = useState('');
    const [isSavingPrescription, setIsSavingPrescription] = useState(false);

    const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
    const [newConsultationSpecialty, setNewConsultationSpecialty] = useState('');
    const [newConsultationDoctorId, setNewConsultationDoctorId] = useState('');
    const [newConsultationReason, setNewConsultationReason] = useState('');
    const [newConsultationNotes, setNewConsultationNotes] = useState('');
    const [isSavingConsultation, setIsSavingConsultation] = useState(false);

    const patientAlerts = useMemo(() => {
        if (!reports) return [];
        return reports.map(report => {
            const criticalParams = report.analysis?.healthParameters.filter(p => p.change.includes('🔴'));
            if (criticalParams && criticalParams.length > 0) {
                return {
                    reportTitle: report.title,
                    reportDate: report.date,
                    reportId: report.id,
                    params: criticalParams.map(p => p.name).join(', ')
                };
            }
            return null;
        }).filter((r): r is NonNullable<typeof r> => r !== null);
    }, [reports]);

    const handleMedicationChange = (index: number, field: keyof Omit<PrescribedMedication, 'timings'>, value: string) => {
        const newMeds = [...newPrescriptionMeds];
        newMeds[index] = { ...newMeds[index], [field]: value };
        setNewPrescriptionMeds(newMeds);
    };

    const handleTimingChange = (medIndex: number, timingIndex: number, part: 'hour' | 'minute', value: string) => {
        const newMeds = [...newPrescriptionMeds];
        const timings = [...(newMeds[medIndex].timings || [])];
        const currentTime = timings[timingIndex] || '09:00';
        let [hour, minute] = currentTime.split(':');

        if (part === 'hour') {
            hour = value;
        } else {
            minute = value;
        }
        
        timings[timingIndex] = `${hour}:${minute}`;

        newMeds[medIndex] = { ...newMeds[medIndex], timings };
        setNewPrescriptionMeds(newMeds);
    };

    const addTimingField = (medIndex: number) => {
        const newMeds = [...newPrescriptionMeds];
        const timings = [...(newMeds[medIndex].timings || []), '09:00'];
        newMeds[medIndex] = { ...newMeds[medIndex], timings };
        setNewPrescriptionMeds(newMeds);
    };

    const removeTimingField = (medIndex: number, timingIndex: number) => {
        const newMeds = [...newPrescriptionMeds];
        const timings = (newMeds[medIndex].timings || []).filter((_, i) => i !== timingIndex);
        newMeds[medIndex] = { ...newMeds[medIndex], timings };
        setNewPrescriptionMeds(newMeds);
    };

    const addMedicationField = () => {
        setNewPrescriptionMeds([...newPrescriptionMeds, { timings: ['09:00'] }]);
    };

    const removeMedicationField = (index: number) => {
        const newMeds = newPrescriptionMeds.filter((_, i) => i !== index);
        setNewPrescriptionMeds(newMeds);
    };

    const handleAddNote = async () => {
        if (!newNote.trim() || !doctor || !patient) return;
        setIsSavingNote(true);

        // Add to mock data
        const noteData: ClinicalNote = {
            id: `note-${Date.now()}`,
            text: newNote,
            doctorId: doctor.uid,
            doctorName: doctor.displayName || 'Dr. Smith',
            createdAt: new Date().toISOString(),
            patientId: patient.id
        };
        setNotes(prev => [noteData, ...prev]);
        setNewNote('');
        toast({ title: "Note added successfully." });
        setIsSavingNote(false);
        
        // Also attempt to save to Firestore if available
        if (db) {
            const notesCollection = collection(db, `users/${patientId}/clinicalNotes`);
            addDoc(notesCollection, { ...noteData, createdAt: serverTimestamp() }).catch(err => {
                const permissionError = new FirestorePermissionError({
                    path: notesCollection.path,
                    operation: 'create',
                    requestResourceData: noteData,
                });
                errorEmitter.emit('permission-error', permissionError);
                console.error("Error adding note to Firestore: ", err);
                toast({ variant: "destructive", title: "Failed to save note to database." });
            });
        }
    };

    const handleSavePrescription = async () => {
        if (!doctor || !patient) return;
        
        const finalMedications = newPrescriptionMeds.filter(
            med => med.name && med.dosage
        ) as PrescribedMedication[];

        if (finalMedications.length === 0) {
            toast({
                variant: 'destructive',
                title: 'No Medications Added',
                description: 'Please add at least one medication with a name and dosage.',
            });
            return;
        }

        setIsSavingPrescription(true);
        
        const presData: Omit<Prescription, 'id'> = {
            patientId: patient.id,
            medications: finalMedications,
            notes: newPrescriptionNotes,
            doctorId: doctor.uid,
            doctorName: doctor.displayName || 'Dr. Smith',
            createdAt: new Date().toISOString(),
        };
        
        // Optimistic UI update with mock data
        setPrescriptions(prev => [{...presData, id: `presc-${Date.now()}`}, ...prev]);

        // Also try to save to Firestore
        if(db) {
            const presCollection = collection(db, `users/${patientId}/prescriptions`);
            const { patientId: _patientId, ...firestorePresData } = { ...presData, createdAt: serverTimestamp() };

            addDoc(presCollection, firestorePresData)
                .catch(err => {
                    const permissionError = new FirestorePermissionError({
                        path: presCollection.path,
                        operation: 'create',
                        requestResourceData: firestorePresData,
                    });
                    errorEmitter.emit('permission-error', permissionError);
                    console.error("Error adding prescription: ", err);
                    // The success toast will show from the mock update anyway, but we can add an error one
                    toast({ variant: "destructive", title: "Failed to save prescription to database." });
                });
        }
        
        // Give feedback and reset form
        setTimeout(() => {
            toast({
                title: 'Prescription Saved',
                description: `A new prescription has been created for ${patient.name}.`
            });
            setIsSavingPrescription(false);
            setIsPrescriptionModalOpen(false);
            setNewPrescriptionMeds([{ timings: ['09:00'] }]);
            setNewPrescriptionNotes('');
        }, 500);
    };

    const handleSaveConsultation = async () => {
        if (!newConsultationSpecialty || !newConsultationReason.trim() || !doctor || !patient) {
             toast({
                variant: 'destructive',
                title: 'Incomplete Form',
                description: 'Please select a specialty and provide a reason for the consultation.',
            });
            return;
        }

        setIsSavingConsultation(true);

        const selectedDoctor = mockDoctors.find(d => d.id === newConsultationDoctorId);

        const newConsultation: ConsultationRequest = {
            id: `consult-${Date.now()}`,
            patientId: patient.id,
            specialty: newConsultationSpecialty,
            reason: newConsultationReason,
            notes: newConsultationNotes,
            status: 'Pending',
            fromDoctorId: doctor.uid,
            fromDoctorName: doctor.displayName || 'Dr. Smith',
            createdAt: new Date().toISOString(),
            toDoctorId: selectedDoctor?.id,
            toDoctorName: selectedDoctor?.name,
        };

        setConsultations(prev => [newConsultation, ...prev]);
        
        // Mock saving to Firestore
        setTimeout(() => {
            toast({
                title: 'Consultation Requested',
                description: `A request has been sent for a ${newConsultationSpecialty} consultation.`
            });
            setIsSavingConsultation(false);
            setIsConsultationModalOpen(false);
            setNewConsultationSpecialty('');
            setNewConsultationReason('');
            setNewConsultationNotes('');
            setNewConsultationDoctorId('');
        }, 500);
    };

    if (patientLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!patient) {
        return (
            <div className="text-center">
                <h2 className="text-xl font-semibold">Patient Not Found</h2>
                <p className="text-muted-foreground">Could not find patient in mock data.</p>
                <Button variant="link" onClick={() => router.back()} className="mt-4">Go Back</Button>
            </div>
        )
    }

    const { emergencyInfo } = patient;
    const bloodGroupText = emergencyInfo?.bloodGroup === 'Other' ? emergencyInfo.bloodGroupOther : emergencyInfo?.bloodGroup;
    const allergiesText = emergencyInfo?.allergies === 'Other' ? emergencyInfo.allergiesOther : emergencyInfo?.allergies;
    const medicationsText = emergencyInfo?.medications === 'Other' ? emergencyInfo.medicationsOther : emergencyInfo?.medications;
    
    return (
        <div className="space-y-6">
            <header className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.push('/doctor')}>
                    <ArrowLeft />
                </Button>
                <div className="flex items-center gap-4">
                     <Avatar className="h-16 w-16 border-2 border-primary">
                        <AvatarImage src={`https://picsum.photos/seed/${patient.id}/100/100`} alt={patient.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                     <div>
                        <h1 className="text-3xl font-bold font-headline">{patient.name}</h1>
                        <p className="text-muted-foreground flex items-center gap-2"><Mail className="h-4 w-4"/> {patient.email}</p>
                    </div>
                </div>
                 <div className="ml-auto">
                    <Button variant="outline" onClick={() => setIsConsultationModalOpen(true)}>
                        <Handshake className="mr-2 h-4 w-4" />
                        Request Consultation
                    </Button>
                </div>
            </header>

            {patientAlerts.length > 0 && (
                <Card className="bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-500/30">
                    <CardHeader>
                        <CardTitle className="font-headline text-red-900 dark:text-red-300 flex items-center gap-2">
                            <AlertTriangle />
                            Active Report Alerts
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-red-800/90 dark:text-red-400">
                        {patientAlerts.map(alert => {
                            const parsedDate = safeParseDate(alert.reportDate);
                            return (
                                <div key={alert.reportId} className="text-sm border-l-2 border-red-500/50 pl-3">
                                    <p className="font-semibold">
                                        {alert.reportTitle} ({parsedDate ? (isClient ? format(parsedDate, 'PPP') : '...') : 'N/A'})
                                    </p>
                                    <p className="text-xs">Critical values found for: {alert.params}</p>
                                    <Button variant="link" size="sm" className="h-auto p-0 mt-1 text-red-700 dark:text-red-300" onClick={() => {
                                        const reportToView = reports.find(r => r.id === alert.reportId);
                                        if (reportToView) setSelectedReport(reportToView);
                                    }}>
                                        View Report
                                    </Button>
                                </div>
                            )
                        })}
                    </CardContent>
                </Card>
            )}

            <Tabs defaultValue="overview">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="reports">Reports ({reports?.length || 0})</TabsTrigger>
                    <TabsTrigger value="notes">Clinical Notes ({notes?.length || 0})</TabsTrigger>
                    <TabsTrigger value="prescriptions">Prescriptions ({prescriptions?.length || 0})</TabsTrigger>
                    <TabsTrigger value="consultations">Consultations ({consultations?.length || 0})</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="mt-6 space-y-6">
                     <Card className="bg-amber-50 border-amber-200">
                        <CardHeader>
                            <CardTitle className="font-headline text-amber-900">Emergency Info</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-amber-900/80">
                             <div className="flex flex-col">
                                <span className="text-xs font-medium text-amber-900/60">Blood Group</span>
                                <span className="font-semibold">{bloodGroupText || 'Not set'}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs font-medium text-amber-900/60">Allergies</span>
                                <span className="font-semibold">{allergiesText || 'Not set'}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs font-medium text-amber-900/60">Current Medications</span>
                                <span className="font-semibold">{medicationsText || 'Not set'}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs font-medium text-amber-900/60">Emergency Contact</span>
                                <span className="font-semibold">{emergencyInfo?.emergencyContact || 'Not set'}</span>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Medication Adherence</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {patient.adherence !== undefined ? (
                                <>
                                <div className="flex items-center justify-between">
                                    <p className="text-3xl font-bold">{patient.adherence}%</p>
                                    <div className="w-2/3">
                                        <Progress value={patient.adherence} />
                                    </div>
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">Patient's self-reported medication adherence this week.</p>
                                </>
                            ) : (
                                <p className="text-muted-foreground text-sm">No adherence data available.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="reports" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Analyzed Reports</CardTitle>
                            <CardDescription>Full history of the patient's uploaded and analyzed lab reports.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             {reports && reports.length > 0 ? (
                                <div className="space-y-3">
                                    {reports.map((report) => {
                                        const parsedDate = safeParseDate(report.date);
                                        return (
                                            <Card key={report.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedReport(report)}>
                                                <CardContent className="p-4 flex items-center gap-4">
                                                    <FileText className="h-6 w-6 text-primary"/>
                                                    <div className="flex-grow">
                                                        <p className="font-semibold">{report.title}</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {parsedDate ? (isClient ? format(parsedDate, 'PPP') : '...') : 'N/A'}
                                                        </p>
                                                    </div>
                                                    <Button variant="link" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedReport(report); }}>View Analysis</Button>
                                                </CardContent>
                                            </Card>
                                        )
                                    })}
                                </div>
                             ) : (
                                 <div className="text-center py-10 border-2 border-dashed rounded-lg">
                                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                                    <h3 className="mt-4 text-lg font-medium">No Reports Found</h3>
                                    <p className="mt-1 text-sm text-muted-foreground">This patient has not uploaded any reports yet.</p>
                                </div>
                             )}
                        </CardContent>
                    </Card>
                </TabsContent>

                 <TabsContent value="notes" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Clinical Notes</CardTitle>
                            <CardDescription>Add and view notes for this patient.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Textarea
                                    placeholder="Write a new clinical note... (e.g., Patient reports feeling better...)"
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    disabled={isSavingNote}
                                />
                                <Button onClick={handleAddNote} disabled={isSavingNote || !newNote.trim()}>
                                    {isSavingNote && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    <Send className="mr-2 h-4 w-4"/>
                                    Save Note
                                </Button>
                            </div>
                            <div className="space-y-4">
                                {notes && notes.length > 0 ? (
                                    notes.map(note => {
                                        const parsedDate = safeParseDate(note.createdAt);
                                        return (
                                            <div key={note.id} className="text-sm border-l-2 pl-4">
                                                <p>{note.text}</p>
                                                <p className="text-xs text-muted-foreground mt-2">
                                                    - {note.doctorName}, {parsedDate ? (isClient ? format(parsedDate, 'PPp') : '...') : "..."}
                                                </p>
                                            </div>
                                        )
                                    })
                                ) : (
                                     <p className="text-sm text-muted-foreground text-center py-4">No clinical notes for this patient yet.</p>
                                ) }
                            </div>
                        </CardContent>
                    </Card>
                 </TabsContent>

                 <TabsContent value="prescriptions" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Prescriptions</CardTitle>
                                <CardDescription>View and manage patient's prescriptions.</CardDescription>
                            </div>
                            <Button onClick={() => setIsPrescriptionModalOpen(true)}>
                                <Plus className="mr-2 h-4 w-4"/> Write Prescription
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {prescriptions && prescriptions.length > 0 ? (
                                <Accordion type="multiple" className="w-full">
                                    {prescriptions.map(p => {
                                        const parsedDate = safeParseDate(p.createdAt);
                                        return (
                                            <AccordionItem value={p.id!} key={p.id}>
                                                <AccordionTrigger>
                                                    <div className="flex justify-between w-full pr-4">
                                                        <span>Prescription from {parsedDate ? (isClient ? format(parsedDate, 'PPP') : '...') : 'N/A'}</span>
                                                        <span className="text-sm text-muted-foreground">by {p.doctorName}</span>
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="px-4 pb-4 space-y-4">
                                                        <Table>
                                                            <TableHeader>
                                                                <TableRow>
                                                                    <TableHead>Medication</TableHead>
                                                                    <TableHead>Dosage</TableHead>
                                                                    <TableHead>Timings</TableHead>
                                                                    <TableHead>Duration</TableHead>
                                                                    <TableHead>Instructions</TableHead>
                                                                </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                                {p.medications.map((med, i) => (
                                                                    <TableRow key={i}>
                                                                        <TableCell className="font-medium">{med.name}</TableCell>
                                                                        <TableCell>{med.dosage}</TableCell>
                                                                        <TableCell>{med.timings?.join(', ')}</TableCell>
                                                                        <TableCell>{med.duration}</TableCell>
                                                                        <TableCell>{med.instructions}</TableCell>
                                                                    </TableRow>
                                                                ))}
                                                            </TableBody>
                                                        </Table>
                                                        {p.notes && (
                                                            <div>
                                                                <h4 className="font-semibold text-sm">Notes for patient:</h4>
                                                                <p className="text-sm text-muted-foreground p-2 bg-muted/50 rounded-md mt-1">{p.notes}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        )
                                    })}
                                </Accordion>
                            ) : (
                                <div className="text-center py-10 border-2 border-dashed rounded-lg">
                                    <Pill className="mx-auto h-12 w-12 text-muted-foreground" />
                                    <h3 className="mt-4 text-lg font-medium">No Prescriptions Found</h3>
                                    <p className="mt-1 text-sm text-muted-foreground">Write a new prescription for this patient.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                 </TabsContent>
                 
                 <TabsContent value="consultations" className="mt-6">
                    <Card>
                         <CardHeader>
                            <CardTitle>Consultation History</CardTitle>
                            <CardDescription>History of all specialist consultation requests for this patient.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             {consultations && consultations.length > 0 ? (
                                <div className="space-y-4">
                                    {consultations.map(c => {
                                        const parsedDate = safeParseDate(c.createdAt);
                                        return (
                                            <Card key={c.id}>
                                                <CardContent className="p-4">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-semibold">{c.specialty} Consultation {c.toDoctorName && `to ${c.toDoctorName}`}</h4>
                                                             <p className="text-sm text-muted-foreground">
                                                                Requested by {c.fromDoctorName} on {parsedDate ? (isClient ? format(parsedDate, 'PPP') : '...') : 'N/A'}
                                                            </p>
                                                        </div>
                                                        <Badge variant={c.status === 'Pending' ? 'destructive' : 'secondary'}>{c.status}</Badge>
                                                    </div>
                                                    <div className="mt-4">
                                                        <p className="text-sm font-medium">Reason:</p>
                                                        <p className="text-sm text-muted-foreground pl-2 border-l-2 ml-2">{c.reason}</p>
                                                    </div>
                                                    {c.notes && (
                                                        <div className="mt-2">
                                                            <p className="text-sm font-medium">Notes:</p>
                                                            <p className="text-sm text-muted-foreground pl-2 border-l-2 ml-2">{c.notes}</p>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        )
                                    })}
                                </div>
                             ) : (
                                 <div className="text-center py-10 border-2 border-dashed rounded-lg">
                                    <Handshake className="mx-auto h-12 w-12 text-muted-foreground" />
                                    <h3 className="mt-4 text-lg font-medium">No Consultation History</h3>
                                    <p className="mt-1 text-sm text-muted-foreground">No specialist consultations have been requested for this patient.</p>
                                </div>
                             )}
                        </CardContent>
                    </Card>
                 </TabsContent>

            </Tabs>

            <Dialog open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{selectedReport?.title}</DialogTitle>
                        <DialogDescription>
                            {selectedReport && selectedReport.date && (isClient ? format(safeParseDate(selectedReport.date)!, 'PPP') : '...')}
                            {selectedReport?.clinic && ` - ${selectedReport.clinic}`}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedReport?.analysis ? (
                        <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto">
                            <div>
                                <h3 className="font-semibold mb-2 text-sm">AI Summary</h3>
                                <p className="text-sm bg-primary/5 p-4 rounded-md border border-primary/10">{selectedReport.analysis.reportSummary}</p>
                                <Alert variant="default" className="mt-4">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Disclaimer</AlertTitle>
                                    <AlertDesc>
                                        This is an AI-generated analysis and not a substitute for professional medical advice.
                                    </AlertDesc>
                                </Alert>
                            </div>
                            {selectedReport.analysis.healthParameters.length > 0 && (
                            <div>
                                <h3 className="font-semibold mb-2 text-sm">Key Health Parameters</h3>
                                <TooltipProvider>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Parameter</TableHead>
                                            <TableHead>Value</TableHead>
                                            <TableHead className="hidden sm:table-cell">Reference Range</TableHead>
                                            <TableHead>Change</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {selectedReport.analysis.healthParameters.map(p => (
                                            <TableRow key={p.name}>
                                                <TableCell className="font-medium">{p.name}</TableCell>
                                                <TableCell>{p.value} {p.unit}</TableCell>
                                                <TableCell className="hidden sm:table-cell">{p.referenceRange}</TableCell>
                                                <TableCell>
                                                    <Tooltip>
                                                        <TooltipTrigger>
                                                            <Badge variant={getBadgeVariant(p.change)}>{getChangeDescription(p.change)}</Badge>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>{p.change}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                </TooltipProvider>
                            </div>
                        )}
                        </div>
                    ) : (
                        <div className="py-10 text-center text-muted-foreground">
                            <p>No analysis details are available for this report.</p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={isPrescriptionModalOpen} onOpenChange={setIsPrescriptionModalOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Write New Prescription</DialogTitle>
                        <DialogDescription>For patient: {patient.name}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto pr-6">
                        <Card className="shadow-none border-0">
                            <CardHeader className="p-0 pb-4">
                                <CardTitle className="text-base">Medications</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 p-0">
                                {newPrescriptionMeds.map((med, index) => (
                                    <div key={index} className="p-4 border rounded-lg space-y-4 relative bg-muted/50">
                                        {newPrescriptionMeds.length > 1 && (
                                            <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={() => removeMedicationField(index)}>
                                                <Trash2 className="h-4 w-4 text-destructive"/>
                                            </Button>
                                        )}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor={`med-name-${index}`}>Name</Label>
                                                <Select value={med.name || ''} onValueChange={value => handleMedicationChange(index, 'name', value)}>
                                                    <SelectTrigger id={`med-name-${index}`}>
                                                        <SelectValue placeholder="Select a medication" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {commonMedicationsList.map(medName => (
                                                            <SelectItem key={medName} value={medName}>{medName}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor={`med-dosage-${index}`}>Dosage</Label>
                                                <Input id={`med-dosage-${index}`} placeholder="e.g., 40mg" value={med.dosage || ''} onChange={e => handleMedicationChange(index, 'dosage', e.target.value)} />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor={`med-duration-${index}`}>Duration</Label>
                                                <Input id={`med-duration-${index}`} placeholder="e.g., 30 days" value={med.duration || ''} onChange={e => handleMedicationChange(index, 'duration', e.target.value)} />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Timings</Label>
                                            <div className="space-y-2">
                                                {med.timings?.map((timing, timingIndex) => {
                                                    const [hour, minute] = (timing || '09:00').split(':');
                                                    return (
                                                        <div key={timingIndex} className="flex items-center gap-2">
                                                            <div className="flex items-center gap-1">
                                                                <Select value={hour} onValueChange={(value) => handleTimingChange(index, timingIndex, 'hour', value)}>
                                                                    <SelectTrigger className="w-[70px]">
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {hours.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                                                                    </SelectContent>
                                                                </Select>
                                                                <span>:</span>
                                                                <Select value={minute} onValueChange={(value) => handleTimingChange(index, timingIndex, 'minute', value)}>
                                                                    <SelectTrigger className="w-[70px]">
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {minutes.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                            {med.timings && med.timings.length > 1 && (
                                                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeTimingField(index, timingIndex)}>
                                                                    <Trash2 className="h-4 w-4 text-destructive"/>
                                                                </Button>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                            <Button variant="outline" size="sm" onClick={() => addTimingField(index)}><Plus className="mr-2 h-4 w-4"/> Add Time</Button>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor={`med-instructions-${index}`}>Instructions (e.g. with food)</Label>
                                            <Input id={`med-instructions-${index}`} placeholder="e.g., Take with food" value={med.instructions || ''} onChange={e => handleMedicationChange(index, 'instructions', e.target.value)} />
                                        </div>
                                    </div>
                                ))}
                                <Button variant="outline" onClick={addMedicationField}><Plus className="mr-2 h-4 w-4"/> Add Another Medication</Button>
                            </CardContent>
                        </Card>
                        
                        <Card className="shadow-none border-0">
                            <CardHeader className="p-0 pb-4">
                                <CardTitle className="text-base">Notes for Patient</CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Textarea 
                                    placeholder="e.g., Take with food. Avoid grapefruit juice."
                                    value={newPrescriptionNotes}
                                    onChange={e => setNewPrescriptionNotes(e.target.value)}
                                />
                            </CardContent>
                        </Card>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsPrescriptionModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSavePrescription} disabled={isSavingPrescription}>
                            {isSavingPrescription ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}
                            Save and Issue Prescription
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isConsultationModalOpen} onOpenChange={setIsConsultationModalOpen}>
                <DialogContent>
                     <DialogHeader>
                        <DialogTitle>Request Cross-Consultation</DialogTitle>
                        <DialogDescription>Refer {patient.name} to a specialist.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="specialty">Specialty</Label>
                                <Select onValueChange={setNewConsultationSpecialty} value={newConsultationSpecialty}>
                                    <SelectTrigger id="specialty">
                                        <SelectValue placeholder="Select a specialty" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {specialties.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="doctor">Refer to Doctor (Optional)</Label>
                                <Select onValueChange={setNewConsultationDoctorId} value={newConsultationDoctorId}>
                                    <SelectTrigger id="doctor">
                                        <SelectValue placeholder="Select a doctor" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mockDoctors.map(d => <SelectItem key={d.id!} value={d.id!}>{d.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                             <Label htmlFor="reason">Reason for Consultation</Label>
                             <Textarea 
                                id="reason"
                                placeholder="State the primary reason for the referral..."
                                value={newConsultationReason}
                                onChange={e => setNewConsultationReason(e.target.value)}
                            />
                        </div>
                         <div className="space-y-2">
                             <Label htmlFor="notes">Notes for Specialist (Optional)</Label>
                             <Textarea 
                                id="notes"
                                placeholder="Add any additional notes, history, or specific questions for the specialist..."
                                value={newConsultationNotes}
                                onChange={e => setNewConsultationNotes(e.target.value)}
                            />
                        </div>
                    </div>
                     <DialogFooter>
                        <Button variant="outline" onClick={() => setIsConsultationModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveConsultation} disabled={isSavingConsultation}>
                            {isSavingConsultation ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}
                            Send Request
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

    

    