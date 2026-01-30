
"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { EmergencyInfo, mockEmergencyInfo } from '@/lib/data';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc } from "firebase/firestore";
import { useToast } from '@/hooks/use-toast';


interface EmergencyInfoContextType {
  emergencyInfo: EmergencyInfo;
  setEmergencyInfo: (newInfo: EmergencyInfo) => Promise<void>;
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const EmergencyInfoContext = createContext<EmergencyInfoContextType | undefined>(undefined);


export const EmergencyInfoProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [emergencyInfo, setLocalEmergencyInfo] = useState<EmergencyInfo>(mockEmergencyInfo);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // This function now primarily updates Firestore, but the local state is already optimistic.
  const updateEmergencyInfoInDb = useCallback(async (newInfo: EmergencyInfo) => {
    setLocalEmergencyInfo(newInfo); // Optimistic update
    if (user && db) {
        const docRef = doc(db, "users", user.uid);
        try {
            await setDoc(docRef, { emergencyInfo: newInfo }, { merge: true });
            // The toast will be shown from the modal itself upon successful save
        } catch (error) {
            console.error("Error writing document to Firestore: ", error);
            toast({
                variant: "destructive",
                title: "Save Failed",
                description: "Could not save your information to the database. Your changes are saved locally for this session.",
            });
            throw error; 
        }
    } else {
         console.log("Mock update. User not logged in or DB not available.");
    }
  }, [user, db, toast]);

  return (
    <EmergencyInfoContext.Provider value={{ emergencyInfo: emergencyInfo, setEmergencyInfo: updateEmergencyInfoInDb, isModalOpen, setIsModalOpen }}>
      {children}
    </EmergencyInfoContext.Provider>
  );
};

export const useEmergencyInfo = () => {
  const context = useContext(EmergencyInfoContext);
  if (context === undefined) {
    throw new Error('useEmergencyInfo must be used within an EmergencyInfoProvider');
  }
  return context;
};
