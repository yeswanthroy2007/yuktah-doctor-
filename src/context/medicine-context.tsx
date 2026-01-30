
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { mockMedicines, Medicine } from '@/lib/data';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';

interface MedicineContextType {
  medicines: Medicine[];
  setMedicines: React.Dispatch<React.SetStateAction<Medicine[]>>;
}

const MedicineContext = createContext<MedicineContextType | undefined>(undefined);

export const MedicineProvider = ({ children }: { children: ReactNode }) => {
  const [medicines, setMedicines] = useState<Medicine[]>(mockMedicines);
  const { user } = useUser();
  const db = useFirestore();

  useEffect(() => {
    const takenCount = medicines.filter(m => m.taken === true).length;
    const skippedCount = medicines.filter(m => m.taken === false).length;
    const totalDecided = takenCount + skippedCount;
    const newAdherence = totalDecided > 0 ? Math.round((takenCount / totalDecided) * 100) : 0;

    // Write adherence to Firestore if user is logged in
    if (user && db) {
        const userDocRef = doc(db, 'users', user.uid);
        setDoc(userDocRef, { adherence: newAdherence }, { merge: true })
            .catch(err => console.error("Could not update adherence in Firestore:", err));
    }
  }, [medicines, user, db]);


  return (
    <MedicineContext.Provider value={{ medicines, setMedicines }}>
      {children}
    </MedicineContext.Provider>
  );
};

export const useMedicine = () => {
  const context = useContext(MedicineContext);
  if (context === undefined) {
    throw new Error('useMedicine must be used within a MedicineProvider');
  }
  return context;
};
