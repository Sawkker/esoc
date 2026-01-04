"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RetroCard } from "@/components/ui/retro-card";
import { RetroButton } from "@/components/ui/retro-button";
import { RetroInput } from "@/components/ui/retro-input";

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/auth/register", { name, email, password });
            router.push("/auth/check-email");
        } catch (err: any) {
            setError(err.response?.data?.message || "Registration failed");
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-4">
            <RetroCard className="w-full max-w-md bg-gray-800">
                <h1 className="text-2xl text-center mb-8 text-yellow-400 drop-shadow-md">NEW PLAYER</h1>
                {error && <div className="text-red-500 mb-4 text-center blink">! {error} !</div>}
                <form onSubmit={handleRegister} className="space-y-6">
                    <div>
                        <label className="block text-sm mb-2 text-green-400">PLAYER NAME</label>
                        <RetroInput
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-green-400">EMAIL</label>
                        <RetroInput
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-green-400">PASSWORD</label>
                        <RetroInput
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <RetroButton
                        type="submit"
                        className="w-full"
                        variant="success"
                    >
                        CREATE CHARACTER
                    </RetroButton>
                </form>
                <p className="mt-6 text-center text-sm text-gray-400">
                    ALREADY PLAYING?{" "}
                    <Link href="/login" className="text-blue-400 hover:text-blue-300 decoration-wavy underline">
                        LOGIN
                    </Link>
                </p>
            </RetroCard>
        </div>
    );
}
