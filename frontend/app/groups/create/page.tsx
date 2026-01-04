"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { RetroCard } from "@/components/ui/retro-card";
import { RetroButton } from "@/components/ui/retro-button";
import { RetroInput } from "@/components/ui/retro-input";

export default function CreateGroupPage() {
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/groups", { name });
            router.push("/dashboard");
        } catch (err) {
            setError("Failed to create group");
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-4">
            <RetroCard className="w-full max-w-md bg-gray-800">
                <h1 className="text-xl text-center mb-6 text-yellow-400">CREATE GUILD (GROUP)</h1>
                {error && <p className="text-red-500 mb-4 text-center blink">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm mb-2 text-green-400 block font-bold">GUILD NAME</label>
                        <RetroInput
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="e.g. Thunder Cats"
                        />
                    </div>
                    <div className="flex gap-4">
                        <RetroButton
                            type="button"
                            onClick={() => router.back()}
                            variant="secondary"
                            className="flex-1"
                        >
                            CANCEL
                        </RetroButton>
                        <RetroButton
                            type="submit"
                            className="flex-1"
                        >
                            CREATE
                        </RetroButton>
                    </div>
                </form>
            </RetroCard>
        </div>
    );
}
