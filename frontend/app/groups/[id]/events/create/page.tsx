"use client";

import { useState, use } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { RetroCard } from "@/components/ui/retro-card";
import { RetroButton } from "@/components/ui/retro-button";
import { RetroInput } from "@/components/ui/retro-input";

export default function CreateEventPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const groupId = parseInt(id);
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [type, setType] = useState('SPORT'); // Default to SPORT
    const [description, setDescription] = useState("");
    const [sportDateTime, setSportDateTime] = useState("");
    const [sportLocation, setSportLocation] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/events", {
                groupId,
                title,
                description,
                sportDateTime: new Date(sportDateTime).toISOString(),
                sportLocation,
                type
            });
            router.push(`/groups/${groupId}`);
        } catch (err) {
            console.error(err);
            setError("Failed to start quest");
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 flex items-center justify-center">
            <RetroCard className="w-full max-w-lg bg-gray-800">
                <h1 className="text-2xl text-center mb-6 text-yellow-400">NEW QUEST (EVENT)</h1>

                {error && <p className="text-red-500 text-center mb-4 blink">! {error} !</p>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm mb-2 text-green-400">EVENT TYPE</label>
                        <select
                            className="w-full bg-gray-900 border-2 border-green-400 p-2 text-white font-mono focus:outline-none"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                        >
                            <option value="SPORT">⚽ SPORT</option>
                            <option value="LUDIC">🎲 LUDIC / PARTY</option>
                            <option value="GASTRONOMIC">🍔 GASTRONOMIC</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm mb-2 text-green-400">QUEST TITLE</label>
                        <RetroInput
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Sunday Derby"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-2 text-green-400">DESCRIPTION</label>
                        <textarea
                            className="w-full bg-gray-900 border-2 border-gray-400 p-2 text-white font-mono focus:outline-none focus:border-green-400 h-24"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Details about the match..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-2 text-green-400">DATE & TIME</label>
                            <RetroInput
                                type="datetime-local"
                                value={sportDateTime}
                                onChange={(e) => setSportDateTime(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm mb-2 text-green-400">LOCATION</label>
                            <RetroInput
                                value={sportLocation}
                                onChange={(e) => setSportLocation(e.target.value)}
                                placeholder="Stadium / Field"
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <RetroButton
                            type="button"
                            variant="secondary"
                            className="flex-1"
                            onClick={() => router.back()}
                        >
                            CANCEL
                        </RetroButton>
                        <RetroButton
                            type="submit"
                            variant="success"
                            className="flex-1"
                        >
                            START QUEST
                        </RetroButton>
                    </div>
                </form>
            </RetroCard>
        </div>
    );
}
