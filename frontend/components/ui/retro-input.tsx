import { cn } from "@/lib/utils";
import React from "react";

export const RetroInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => {
        return (
            <input
                className={cn(
                    "bg-gray-900 border-2 border-gray-400 p-2 text-white font-mono focus:outline-none focus:border-green-400",
                    className
                )}
                ref={ref}
                {...props}
            />
        );
    }
);
RetroInput.displayName = "RetroInput";
