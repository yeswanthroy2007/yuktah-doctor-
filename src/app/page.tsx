
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';


export default function RootPage() {
  const { user, loading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return; // Wait for auth state to be determined
    }
    if (user && db) {
      const userDocRef = doc(db, 'users', user.uid);
      getDoc(userDocRef).then(docSnap => {
        if (docSnap.exists()) {
          const userData = docSnap.data();
          if (userData.role === 'doctor') {
            router.replace('/doctor');
          } else if (userData.role === 'hospital') {
            router.replace('/hospital');
          }
          else {
            router.replace('/dashboard');
          }
        } else {
          // If profile doesn't exist yet (e.g. right after signup),
          // check email domain as a fallback before defaulting.
          // The login flow should create the doc, but this is a safeguard.
          if (user.email?.endsWith('@yuktha.com')) {
              router.replace('/doctor');
          } else if (user.email?.endsWith('@hospital.com')) {
              router.replace('/hospital');
          } else {
              router.replace('/dashboard');
          }
        }
      }).catch(() => {
          // Fallback on error
          router.replace('/dashboard');
      });
    } else if (!user) {
      router.replace('/login');
    }
  }, [user, loading, router, db]);

  return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
  );
}
