import { cn } from "@/lib/utils";
import React from "react";

interface RetroButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "danger" | "success" | "warning";
}

export const RetroButton = ({ className, variant = "primary", ...props }: RetroButtonProps) => {
    const variants = {
        primary: "bg-blue-600 hover:bg-blue-500 text-white",
        secondary: "bg-gray-600 hover:bg-gray-500 text-white",
        danger: "bg-red-600 hover:bg-red-500 text-white",
        success: "bg-green-600 hover:bg-green-500 text-white",
        warning: "bg-yellow-600 hover:bg-yellow-500 text-white",
    };

    return (
        <button
            className={cn(
                "px-4 py-2 border-2 border-white font-bold uppercase transition-transform active:translate-y-1 active:translate-x-1 active:shadow-none shadow-[4px_4px_0px_0px_rgba(255,255,255,0.5)]",
                variants[variant],
                className
            )}
            {...props}
        />
    );
};
