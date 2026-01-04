"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RetroButton } from "@/components/ui/retro-button";
import { RetroCard } from "@/components/ui/retro-card";

interface Group {
    id: number;
    name: string;
    imageUrl?: string;
    _count: {
        members: number;
    };
}

export default function DashboardPage() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const res = await api.get("/groups");
                setGroups(res.data);
            } catch (err) {
                console.error("Failed to fetch groups");
                router.push("/login");
            } finally {
                setLoading(false);
            }
        };
        fetchGroups();
    }, [router]);

    if (loading) return <div className="p-8 text-center text-green-400 font-press-start">LOADING WORLD...</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-12 border-b-4 border-white pb-6">
                    <h1 className="text-3xl text-yellow-400 flex items-center gap-4">
                        PixelWorld
                    </h1>
                    <div className="flex gap-4">
                        <Link href="/leaderboard">
                            <RetroButton variant="warning">
                                🏆 HALL OF FAME
                            </RetroButton>
                        </Link>
                        <Link href="/profile">
                            <RetroButton variant="secondary">
                                👤 MY PROFILE
                            </RetroButton>
                        </Link>
                        <Link href="/groups/create">
                            <RetroButton variant="success">
                                NEW GUILD
                            </RetroButton>
                        </Link>
                    </div>
                </header>

                <h2 className="text-xl mb-6 text-blue-300">SELECT YOUR GUILD:</h2>

                {
                    groups.length === 0 ? (
                        <RetroCard className="text-center py-12">
                            <h3 className="text-lg text-gray-300 mb-4">NO GUILDS FOUND</h3>
                            <p className="text-gray-500 mb-6">Create a guild to start your journey.</p>
                        </RetroCard>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {groups.map((group) => (
                                <div key={group.id} className="block group">
                                    <RetroCard className="hover:scale-105 transition-transform cursor-pointer h-full">
                                        <div className="flex flex-col h-full justify-between">
                                            <div>
                                                <div className="bg-gray-700 h-32 w-full mb-4 flex items-center justify-center text-4xl border-2 border-gray-600">
                                                    🛡️
                                                </div>
                                                <h2 className="text-xl text-green-400 truncate mb-2">{group.name}</h2>
                                                <span className="text-xs text-gray-400 block mb-4">
                                                    MEMBERS: {group._count.members}
                                                </span>
                                            </div>
                                            <Link href={`/groups/${group.id}`} className="block">
                                                <RetroButton className="w-full text-xs">ENTER</RetroButton>
                                            </Link>
                                        </div>
                                    </RetroCard>
                                </div>
                            ))}
                        </div>
                    )
                }
            </div >
        </div >
    );
}
