"use client";

import Link from "next/link";
import { RetroCard } from "@/components/ui/retro-card";
import { RetroButton } from "@/components/ui/retro-button";

export default function CheckEmailPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-4">
            <RetroCard className="w-full max-w-md bg-gray-800 text-center">
                <h1 className="text-2xl mb-4 text-yellow-400 drop-shadow-md">CHECK YOUR EMAIL</h1>
                <p className="mb-6 text-gray-300">
                    We've sent a verification link to your email address. Please check your inbox (and spam folder) to unlock your account.
                </p>
                <div className="flex justify-center">
                    <Link href="/login">
                        <RetroButton variant="secondary">
                            BACK TO LOGIN
                        </RetroButton>
                    </Link>
                </div>
            </RetroCard>
        </div>
    );
}
