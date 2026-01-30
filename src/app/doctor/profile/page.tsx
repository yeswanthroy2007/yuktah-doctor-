"use client";

import { useTheme } from "next-themes";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, LogOut, Moon } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function DoctorProfilePage() {
    const { user } = useUser();
    const auth = useAuth();
    const router = useRouter();
    const { theme, setTheme } = useTheme();

    const handleLogout = () => {
        if (auth) {
            signOut(auth).then(() => {
                router.push('/login');
            });
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.push('/doctor')}>
                    <ArrowLeft />
                </Button>
                <h1 className="text-3xl font-bold font-headline">Profile &amp; Settings</h1>
            </header>

            <div className="max-w-xl mx-auto space-y-6">
                {/* Profile Header */}
                <div className="flex items-center gap-4 p-6 sm:p-0">
                    <Avatar className="h-20 w-20 border-4 border-background ring-2 ring-primary">
                        <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/doc-avatar/100/100`} alt={user?.displayName || ''} data-ai-hint="person portrait" />
                        <AvatarFallback>{user?.displayName?.charAt(0) || user?.email?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h2 className="text-2xl font-bold font-headline">{user?.displayName}</h2>
                        <p className="text-muted-foreground">{user?.email}</p>
                        <p className="text-sm font-medium text-primary mt-1">Practitioner</p>
                    </div>
                </div>

                {/* Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle>Settings</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                            <div className="flex items-center gap-4">
                                <div className="bg-primary/10 text-primary p-2 rounded-full">
                                    <Moon className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Dark Mode</p>
                                    <p className="text-sm text-muted-foreground">Switch between light and dark themes.</p>
                                </div>
                            </div>
                            <Switch
                                checked={theme === 'dark'}
                                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                            />
                        </div>
                    </CardContent>
                </Card>

                 {/* Sign Out */}
                <Card>
                    <CardContent className="p-2">
                        <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
                            <LogOut className="mr-2 h-5 w-5"/>
                            Sign Out
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}