
import { NextResponse } from 'next/server';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { app } from '@/lib/firebase'; // Ensure Firebase is initialized

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const { userId } = params;

  if (!userId) {
    return NextResponse.json({ message: 'User ID is required' }, { status: 400 });
  }

  try {
    const db = getFirestore(app);
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return NextResponse.json({ message: 'Patient profile not found' }, { status: 404 });
    }

    const profile = docSnap.data();
    
    // We assume the user's name is stored at the top level, which our context does.
    // The public needs the name and emergency info.
    const publicProfile = {
      name: profile.name,
      emergencyInfo: profile.emergencyInfo,
    };

    return NextResponse.json(publicProfile);
  } catch (error) {
    console.error("Error fetching user profile from Firestore:", error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
