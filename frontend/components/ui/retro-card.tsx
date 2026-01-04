import { cn } from "@/lib/utils";
import React from "react";

export const RetroCard = ({ className, children }: { className?: string, children: React.ReactNode }) => {
    return (
        <div className={cn(
            "bg-gray-800 border-4 border-gray-100 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
            className
        )}>
            {children}
        </div>
    );
};
