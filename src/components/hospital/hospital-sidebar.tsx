
"use client";

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarContent,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  QrCode,
  Calendar,
  UserPlus,
  FileText,
  Clipboard,
  Upload,
  AlertTriangle,
  Send,
  BarChart,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/icons/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const menuItems = [
  { href: "/hospital", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/hospital/patient-lookup", icon: QrCode, label: "Scan QR / Patient Lookup" },
  { href: "/hospital/appointments", icon: Calendar, label: "Centralized Scheduling" },
  { href: "/hospital/patient-registration", icon: UserPlus, label: "Patient Registration" },
  { href: "/hospital/op-sheets", icon: FileText, label: "Digital OP Sheets" },
  { href: "/hospital/ip-sheets", icon: Clipboard, label: "Digital IP Sheets" },
  { href: "/hospital/reports", icon: Upload, label: "Upload Test Reports" },
  { href: "/hospital/alerts", icon: AlertTriangle, label: "Critical Alerts" },
  { href: "/hospital/emergency", icon: Send, label: "Emergency Priority Push" },
  { href: "/hospital/summary", icon: BarChart, label: "Daily OP/IP Summary" },
  { href: "/hospital/performance", icon: BarChart, label: "Doctor Performance" },
];

export function HospitalSidebar() {
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    if (auth) {
      signOut(auth).then(() => {
        router.push('/login');
      });
    }
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <Logo href="/hospital" className="h-10 group-data-[collapsible=icon]:hidden" />
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu className="mt-8">
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.label}
                  isActive={pathname.startsWith(item.href) && (item.href !== '/hospital' || pathname === '/hospital')}
                  className="data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground"
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="flex-col items-center gap-2 group-data-[collapsible=icon]:-ml-2">
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-3 p-2 rounded-md w-full group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:justify-center hover:bg-sidebar-accent cursor-pointer">
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/hosp-admin/100/100`} alt={user?.displayName || ''} data-ai-hint="person portrait" />
                        <AvatarFallback>{user ? getInitials(user.displayName) : <User />}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow overflow-hidden group-data-[collapsible=icon]:hidden">
                        <p className="font-semibold text-sm truncate">{user?.displayName}</p>
                        <p className="text-xs text-muted-foreground">Admin</p>
                    </div>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mb-2 ml-2" side="top" align="start">
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {user?.email}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href="/hospital/profile">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Profile & Settings</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                     <LogOut className="mr-2 h-4 w-4" />
                     <span>Log out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
