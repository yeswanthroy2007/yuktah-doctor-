
"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Report, mockUserReports } from '@/lib/data';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

interface ReportContextType {
  reports: Report[];
  loading: boolean;
  addReport: (report: Omit<Report, 'id'>) => Promise<void>;
  removeReport: (reportId: string) => Promise<void>;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export const ReportProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  // Initialize state with mock data for a better "out-of-the-box" experience.
  const [reports, setReports] = useState<Report[]>(mockUserReports);
  const [loading, setLoading] = useState(false);

  // In a real app, you might fetch from Firestore here and merge with/replace mock data.
  // For this demo, we will just manage the local state.

  const addReport = useCallback(async (report: Omit<Report, 'id'>) => {
    const newReport = { ...report, id: `report-${Date.now()}` };
    setReports(prev => [newReport, ...prev]);

    if (!user || !db) {
        console.log("Mock report added. User not logged in.");
        return;
    };
    
    // Also save to firestore
    const reportsCollection = collection(db, `users/${user.uid}/reports`);
    const reportData = {
        ...report,
        date: (report.date as Date).toISOString(), // Convert date to string for Firestore
        createdAt: serverTimestamp()
    };
    
    addDoc(reportsCollection, reportData).catch(err => {
         const permissionError = new FirestorePermissionError({
            path: reportsCollection.path,
            operation: 'create',
            requestResourceData: reportData,
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error("Error adding report: ", err);
    });
  }, [user, db]);

  const removeReport = useCallback(async (reportId: string) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
    toast({ title: "Report removed."});
    
    if (!user || !db) {
        console.log("Mock report removed. User not logged in.");
        return;
    };
    
    // Also remove from firestore
    const reportDoc = doc(db, `users/${user.uid}/reports`, reportId);

    deleteDoc(reportDoc).catch(err => {
         const permissionError = new FirestorePermissionError({
            path: reportDoc.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error("Error removing report: ", err);
    });

  }, [user, db, toast]);

  return (
    <ReportContext.Provider value={{ reports: reports || [], loading, addReport, removeReport }}>
      {children}
    </ReportContext.Provider>
  );
};

export const useReports = () => {
  const context = useContext(ReportContext);
  if (context === undefined) {
    throw new Error('useReports must be used within a ReportProvider');
  }
  return context;
};
