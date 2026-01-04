"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import Link from "next/link";
import { RetroCard } from "@/components/ui/retro-card";
import { RetroButton } from "@/components/ui/retro-button";

function ConfirmContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setMessage("No token provided");
            return;
        }

        api.get(`/auth/confirm?token=${token}`)
            .then(() => {
                setStatus("success");
            })
            .catch((err) => {
                setStatus("error");
                setMessage(err.response?.data?.message || "Verification failed");
            });
    }, [token]);

    return (
        <RetroCard className="w-full max-w-md bg-gray-800 text-center">
            {status === "loading" && (
                <>
                    <h1 className="text-2xl mb-4 text-yellow-400">VERIFYING...</h1>
                    <p className="text-gray-300">Decrypting magic link...</p>
                </>
            )}

            {status === "success" && (
                <>
                    <h1 className="text-2xl mb-4 text-green-400">SUCCESS!</h1>
                    <p className="mb-6 text-gray-300">Your account has been verified. You can now login.</p>
                    <Link href="/login">
                        <RetroButton variant="success" className="w-full">
                            CONTINUE TO LOGIN
                        </RetroButton>
                    </Link>
                </>
            )}

            {status === "error" && (
                <>
                    <h1 className="text-2xl mb-4 text-red-500">ERROR</h1>
                    <p className="mb-6 text-gray-300">{message}</p>
                    <Link href="/register">
                        <RetroButton variant="secondary" className="w-full">
                            TRY AGAIN
                        </RetroButton>
                    </Link>
                </>
            )}
        </RetroCard>
    );
}

export default function ConfirmEmailPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-4">
            <Suspense fallback={<div className="text-yellow-400">Loading...</div>}>
                <ConfirmContent />
            </Suspense>
        </div>
    );
}
