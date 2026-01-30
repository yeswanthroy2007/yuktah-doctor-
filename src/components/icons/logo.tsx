
import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const Logo = ({ className, href = "/", ...props }: { className?: string; href?: string; }) => (
    <Link href={href} className={cn("flex flex-col items-start", className)} {...props}>
        <h1 className="font-headline font-bold text-4xl text-primary leading-none">Yuktah</h1>
        <p className="text-sm text-muted-foreground mt-1 whitespace-nowrap">Health connected. Care protected.</p>
    </Link>
);
