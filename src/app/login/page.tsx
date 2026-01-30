
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, useUser } from '@/firebase';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile,
    User,
    sendEmailVerification
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/icons/logo';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { firebaseConfig } from '@/firebase/config';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 48 48" {...props}>
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" />
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.222 0-9.618-3.226-11.283-7.582l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.021 35.846 44 30.291 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
);

export default function LoginPage() {
    const auth = useAuth();
    const db = useFirestore();
    const { user: authUser, loading: authLoading } = useUser();
    const router = useRouter();
    const { toast } = useToast();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    useEffect(() => {
        // This will log to the browser console to help you debug.
        if (firebaseConfig.projectId) {
            console.log(`Attempting to connect to Firebase project: ${firebaseConfig.projectId}. Please ensure Email/Password and Google sign-in providers are enabled in this project's Firebase console.`);
        } else {
            console.warn('Firebase project ID is not configured. Please check your environment variables and src/firebase/config.ts');
        }
    }, []);

    const handleAuthSuccess = async (user: User, isNewUser: boolean, name?: string): Promise<boolean> => {
        if (isNewUser && db) {
            let userRole: 'user' | 'doctor' | 'hospital' = 'user';
            if (user.email?.endsWith('@yuktha.com')) {
                userRole = 'doctor';
            } else if (user.email?.endsWith('@hospital.com')) {
                userRole = 'hospital';
            }
            
            const userProfile = {
                uid: user.uid,
                email: user.email,
                name: name || user.displayName,
                role: userRole,
            };
            const docRef = doc(db, "users", user.uid);

            try {
                await setDoc(docRef, userProfile, { merge: true });
                if (name && !user.displayName) {
                    await updateProfile(user, { displayName: name });
                }
                return true; // Profile created successfully
            } catch (error) {
                console.error("Error creating user profile:", error);
                const permissionError = new FirestorePermissionError({
                    path: docRef.path,
                    operation: 'create',
                    requestResourceData: userProfile,
                });
                errorEmitter.emit('permission-error', permissionError);
                
                toast({
                    variant: 'destructive',
                    title: 'Profile creation failed',
                    description: 'Could not save your user profile. This might be a permission issue.'
                });
                return false; // Profile creation failed
            }
        }
        return true;
    };

    const handleAuthError = (error: any) => {
        console.error(error);
        toast({
            variant: "destructive",
            title: "Authentication Failed",
            description: error.message || "An unexpected error occurred.",
        });
    };

    const handleSignUp = async () => {
        if (!auth) return;
        setIsLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            
            try {
                await sendEmailVerification(userCredential.user);
                toast({
                    title: "Verification Email Sent",
                    description: "A confirmation link has been sent to your email address. Please check your spam folder.",
                });
            } catch (emailError) {
                console.error("Failed to send verification email:", emailError);
                toast({
                    variant: "destructive",
                    title: "Could Not Send Verification Email",
                    description: "Your account was created, but we couldn't send a verification email. You can request a new one from your profile page.",
                });
            }


            const profileCreated = await handleAuthSuccess(userCredential.user, true, fullName);
            if (profileCreated) {
                router.push('/');
            }
        } catch (error) {
            handleAuthError(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignIn = async () => {
        if (!auth) return;
        setIsLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.push('/');
        } catch (error) {
            handleAuthError(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        if (!auth) return;
        setIsGoogleLoading(true);
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            // Check if user is new by checking creation time
            const metadata = result.user.metadata;
            const isNewUser = metadata.creationTime === metadata.lastSignInTime;
            const profileHandled = await handleAuthSuccess(result.user, isNewUser);
            if (profileHandled) {
                router.push('/');
            }
        } catch (error) {
            handleAuthError(error);
        } finally {
            setIsGoogleLoading(false);
        }
    };

    if (authLoading || authUser) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
            <div className="flex flex-col items-center gap-4 mb-8 text-center">
                <Logo className="h-14" />
            </div>
            <Tabs defaultValue="signin" className="w-full max-w-md">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="signin">Sign In</TabsTrigger>
                    <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>

                {/* Sign In Tab */}
                <TabsContent value="signin">
                    <Card className="border-border">
                        <CardHeader>
                            <CardTitle className="font-headline">Sign in to your account</CardTitle>
                            <CardDescription>Access your health dashboard.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="signin-email">Email</Label>
                                <Input id="signin-email" type="email" placeholder="john.doe@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading}/>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="signin-password">Password</Label>
                                <Input id="signin-password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading}/>
                            </div>
                        </CardContent>
                        <CardFooter className="flex-col gap-4">
                            <Button className="w-full" onClick={handleSignIn} disabled={isLoading || isGoogleLoading}>
                                {isLoading && <Loader2 className="animate-spin" />}
                                {!isLoading && 'Sign In'}
                            </Button>
                             <div className="relative w-full">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                                </div>
                            </div>
                             <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading || isGoogleLoading}>
                                {isGoogleLoading ? <Loader2 className="animate-spin" /> : <GoogleIcon className="h-5 w-5 mr-2" />}
                                Google
                            </Button>
                        </CardFooter>
                    </Card>
                </TabsContent>

                {/* Sign Up Tab */}
                <TabsContent value="signup">
                    <Card className="border-border">
                        <CardHeader>
                            <CardTitle className="font-headline">Create your account</CardTitle>
                            <CardDescription>Start your health journey with us.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="signup-name">Full Name</Label>
                                <Input id="signup-name" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={isLoading}/>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="signup-email">Email</Label>
                                <Input id="signup-email" type="email" placeholder="admin@hospital.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading}/>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="signup-password">Password</Label>
                                <Input id="signup-password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading}/>
                            </div>
                        </CardContent>
                        <CardFooter className="flex-col gap-4">
                            <Button className="w-full" onClick={handleSignUp} disabled={isLoading || isGoogleLoading}>
                                {isLoading && <Loader2 className="animate-spin" />}
                                {!isLoading && 'Create Account'}
                            </Button>
                             <div className="relative w-full">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                                </div>
                            </div>
                             <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading || isGoogleLoading}>
                                {isGoogleLoading ? <Loader2 className="animate-spin" /> : <GoogleIcon className="h-5 w-5 mr-2" />}
                                Google
                            </Button>
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>
        </main>
    );
}
