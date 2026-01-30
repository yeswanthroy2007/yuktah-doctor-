"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useUser, useAuth } from "@/firebase";
import { signOut, sendEmailVerification } from "firebase/auth";
import { ArrowLeft, Bell, ChevronRight, HelpCircle, LogOut, Moon, QrCode, Shield, Users, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useMedicine } from "@/context/medicine-context";
import { useEmergencyInfo } from "@/context/emergency-info-context";
import { useToast } from "@/hooks/use-toast";

export default function ProfilePage() {
    const { user } = useUser();
    const auth = useAuth();
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const { medicines } = useMedicine();
    const { emergencyInfo } = useEmergencyInfo();
    const { toast } = useToast();
    const [isResending, setIsResending] = useState(false);

    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [adherence, setAdherence] = useState(0);
    const [monthlyStreak, setMonthlyStreak] = useState(0);
    const [origin, setOrigin] = useState("");

    useEffect(() => {
        if (typeof window !== "undefined") {
            setOrigin(window.location.origin);
        }
    }, []);

    const handleLogout = () => {
        if (auth) {
            signOut(auth).then(() => {
                router.push('/login');
            });
        }
    };
    
    const handleResendVerification = async () => {
        if (!user) return;
        setIsResending(true);
        try {
            await sendEmailVerification(user);
            toast({
                title: "Verification Email Sent",
                description: "A new confirmation link has been sent to your email address. Please check your spam folder."
            });
        } catch (error) {
            console.error("Error resending verification email:", error);
            toast({
                variant: "destructive",
                title: "Failed to Resend Email",
                description: "We couldn't send another verification email. Please try again later."
            });
        } finally {
            setIsResending(false);
        }
    };


    useEffect(() => {
        const takenCount = medicines.filter(m => m.taken === true).length;
        const skippedCount = medicines.filter(m => m.taken === false).length;
        const totalDecided = takenCount + skippedCount;
        const newAdherence = totalDecided > 0 ? Math.round((takenCount / totalDecided) * 100) : 0;
        setAdherence(newAdherence);
        
        const dayOfMonth = new Date().getDate();
        const streak = Math.floor(dayOfMonth / 3) + (newAdherence > 90 ? 2 : 0);
        setMonthlyStreak(streak);

    }, [medicines]);

    const bloodGroupText = emergencyInfo.bloodGroup === 'Other' ? emergencyInfo.bloodGroupOther : emergencyInfo.bloodGroup;
    const allergiesText = emergencyInfo.allergies === 'Other' ? emergencyInfo.allergiesOther : emergencyInfo.allergies;
    const medicationsText = emergencyInfo.medications === 'Other' ? emergencyInfo.medicationsOther : emergencyInfo.medications;
    const hasData = bloodGroupText || allergiesText || medicationsText || emergencyInfo.emergencyContact;
    
    const publicInfoUrl = origin && user ? `${origin}/public/emergency-info/${user.uid}` : '';

    const qrData = publicInfoUrl ? encodeURIComponent(publicInfoUrl) : '';
    const qrCodeUrl = qrData ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${qrData}` : '';


    const settingsItems = [
        { icon: QrCode, title: "Emergency QR", description: "View and share your code", href: "/dashboard/emergency-qr" },
        { icon: Bell, title: "Notifications", description: "Medicine reminders and alerts", action: <Switch checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} /> },
        { icon: Moon, title: "Theme", description: "Switch to Dark Mode", action: <Switch checked={theme === 'dark'} onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} /> },
        { icon: Users, title: "Family Members", description: "Manage caregiver access", href: "/dashboard/family" },
        { icon: Shield, title: "Privacy & Security", description: "Data protection settings", href: "#" },
        { icon: HelpCircle, title: "Help & Support", description: "FAQs and contact support", href: "#" },
    ]

    return (
        <div className="bg-card sm:bg-transparent min-h-screen">
            <header className="p-4 flex items-center gap-4 border-b sm:hidden sticky top-0 bg-card z-10">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <h2 className="font-semibold text-lg">Profile & Settings</h2>
            </header>

            <main className="max-w-xl mx-auto p-0 sm:p-4 md:p-6 space-y-6 sm:space-y-8 pb-24 sm:pb-8">
                {/* Profile Header */}
                <div className="flex items-center gap-4 p-6 sm:p-0">
                    <Avatar className="h-16 w-16 sm:h-20 sm:w-20 border-4 border-background ring-2 ring-primary">
                        <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/user-avatar/100/100`} alt={user?.displayName || ''} data-ai-hint="person portrait" />
                        <AvatarFallback>{user?.displayName?.charAt(0) || user?.email?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold font-headline">{user?.displayName}</h1>
                        <p className="text-muted-foreground text-sm sm:text-base">{user?.email}</p>
                    </div>
                </div>

                {user && !user.emailVerified && user.providerData.some(p => p.providerId === 'password') && (
                    <Card className="shadow-none sm:shadow-soft border-yellow-500/50 bg-yellow-500/5">
                        <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-4">
                            <div className="text-yellow-600 dark:text-yellow-400">
                                <HelpCircle className="h-6 w-6" />
                            </div>
                            <div className="flex-grow text-center sm:text-left">
                                <h3 className="font-semibold">Verify your Email</h3>
                                <p className="text-sm text-muted-foreground">Please check your inbox to verify your email address.</p>
                            </div>
                            <Button 
                                variant="secondary" 
                                className="w-full sm:w-auto" 
                                onClick={handleResendVerification}
                                disabled={isResending}
                            >
                                {isResending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Resend Email
                            </Button>
                        </CardContent>
                    </Card>
                )}


                {/* Quick Stats */}
                <Card className="shadow-none sm:shadow-soft">
                    <CardContent className="p-4">
                        <h3 className="font-semibold font-headline mb-4 px-2">Quick Stats</h3>
                        <div className="grid grid-cols-3 text-center">
                            <div>
                                <p className="text-2xl font-bold text-primary">{adherence}%</p>
                                <p className="text-xs text-muted-foreground">Adherence</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-primary">{medicines.length}</p>
                                <p className="text-xs text-muted-foreground">Active Meds</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-primary">{monthlyStreak}</p>
                                <p className="text-xs text-muted-foreground">Day Streak</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                
                {/* QR Code Card */}
                {hasData && qrCodeUrl && (
                    <Card className="shadow-none sm:shadow-soft">
                        <CardContent className="p-4">
                            <h3 className="font-semibold font-headline mb-4 px-2">Emergency QR Code</h3>
                            <div className="flex flex-col items-center gap-4">
                                <div className="p-2 bg-white rounded-lg border">
                                    <Image
                                        src={qrCodeUrl}
                                        width={150}
                                        height={150}
                                        alt="Emergency QR Code"
                                        data-ai-hint="qr code"
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground text-center">First responders can scan this code to view your emergency file.</p>
                                <Button asChild variant="secondary" className="w-full">
                                    <Link href="/dashboard/emergency-qr">
                                        View & Manage QR
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}


                {/* Settings */}
                <Card className="shadow-none sm:shadow-soft">
                    <CardContent className="p-4 sm:p-6">
                        <h3 className="font-semibold font-headline mb-4 px-2">Settings</h3>
                        <div className="space-y-2">
                            {settingsItems.map(item => {
                                const ItemWrapper = item.href ? Link : 'div';
                                return (
                                     <ItemWrapper href={item.href || '#'} key={item.title} className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                                        <div className="bg-primary/10 text-primary p-2 rounded-full">
                                            <item.icon className="h-5 w-5" />
                                        </div>
                                        <div className="flex-grow">
                                            <p className="font-medium">{item.title}</p>
                                            <p className="text-sm text-muted-foreground">{item.description}</p>
                                        </div>
                                        <div className="ml-auto">
                                            {item.href ? <ChevronRight className="h-5 w-5 text-muted-foreground" /> : item.action}
                                        </div>
                                    </ItemWrapper>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>

                 {/* Sign Out */}
                <Card className="shadow-none sm:shadow-soft">
                    <CardContent className="p-2">
                        <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
                            <LogOut className="mr-2 h-5 w-5"/>
                            Sign Out
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
