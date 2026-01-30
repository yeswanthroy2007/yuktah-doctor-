
import { getFirestore, doc, getDoc, Firestore } from 'firebase/firestore';
import type { EmergencyInfo } from '@/lib/data';

export async function getEmergencyInfoForUser(db: Firestore, userId: string): Promise<EmergencyInfo | null> {
    if (!userId) {
        return null;
    }

    try {
        const docRef = doc(db, "users", userId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().emergencyInfo) {
            return docSnap.data().emergencyInfo as EmergencyInfo;
        }
        return null;
    } catch (error) {
        console.error("Error fetching emergency info from Firestore:", error);
        // In a real app, you might want to handle this more gracefully.
        return null;
    }
}
