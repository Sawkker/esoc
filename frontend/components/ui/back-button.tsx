"use client";

import { useRouter } from "next/navigation";
import { RetroButton } from "./retro-button";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
    href?: string; // If not provided, uses router.back()
    label?: string;
    className?: string;
}

export const BackButton = ({ href, label = "BACK", className }: BackButtonProps) => {
    const router = useRouter();

    const handleClick = () => {
        if (href) {
            router.push(href);
        } else {
            router.back();
        }
    };

    return (
        <RetroButton
            onClick={handleClick}
            variant="secondary"
            className={`flex items-center gap-2 text-xs px-3 py-1 ${className}`}
        >
            <ArrowLeft size={16} />
            {label}
        </RetroButton>
    );
};
