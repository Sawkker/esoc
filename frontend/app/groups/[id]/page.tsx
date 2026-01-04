"use client";

import { useEffect, useState, use } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RetroCard } from "@/components/ui/retro-card";
import { RetroButton } from "@/components/ui/retro-button";
import { RetroInput } from "@/components/ui/retro-input";
import { BackButton } from "@/components/ui/back-button";

// ... interfaces ...

interface Member {
    id: number;
    userId: number;
    role: string;
    user: {
        name: string;
        email: string;
    }
}

interface Event {
    id: number;
    title: string;
    description?: string;
    sportDateTime: string;
    _count: {
        attendance: number;
    }
}

interface GroupDetails {
    id: number;
    name: string;
    members: Member[];
    events: Event[];
}

export default function GroupDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const [group, setGroup] = useState<GroupDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [newMemberEmail, setNewMemberEmail] = useState("");
    const router = useRouter();

    const { id } = use(params);
    const groupId = id;

    useEffect(() => {
        const fetchGroup = async () => {
            try {
                const res = await api.get(`/groups/${groupId}`);
                // We also want events. The current backend endpoint for detailed group might not return events.
                // Let's check what GET /groups/:id returns. It returns `this.prisma.group.findUnique({ include: { members: { include: { user: true } } } })`
                // We need to fetch events separately or update the backend.
                // Let's fetch events separately for now using the EventsService endpoint.
                const eventsRes = await api.get(`/events?groupId=${groupId}`);

                setGroup({ ...res.data, events: eventsRes.data });
            } catch (err) {
                console.error(err);
                // router.push("/dashboard");
            } finally {
                setLoading(false);
            }
        };
        if (groupId) fetchGroup();
    }, [groupId, router]);

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/groups/${groupId}/members`, { email: newMemberEmail });
            setNewMemberEmail("");
            // Refresh data
            window.location.reload();
        } catch (err) {
            alert('Failed to add member');
        }
    }

    if (loading) return <div className="p-8 text-center text-green-400 font-press-start">LOADING GUILD...</div>;
    if (!group) return <div className="p-8 text-center text-red-500 font-press-start">GUILD NOT FOUND</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* LEFT COLUMN: INFO & PLAYERS */}
                <div className="space-y-8">
                    <RetroCard className="bg-gray-800 relative">
                        <div className="absolute top-2 left-2">
                            <BackButton href="/dashboard" />
                        </div>
                        <div className="flex flex-col items-center mt-6">
                            <div className="w-24 h-24 bg-blue-600 rounded-none border-4 border-white mb-4 flex items-center justify-center text-4xl">
                                🛡️
                            </div>
                            <h1 className="text-2xl text-yellow-500 text-center mb-2">{group.name}</h1>
                            <div className="text-xs text-gray-400">GUILD ID: {group.id}</div>
                        </div>
                    </RetroCard>

                    <RetroCard className="bg-gray-800">
                        <h2 className="text-lg text-green-400 mb-4 border-b-2 border-green-700 pb-2">PLAYERS ({group.members.length})</h2>
                        <ul className="space-y-3 mb-6">
                            {group.members.map((member) => (
                                <li key={member.id} className="flex items-center gap-3 bg-gray-700 p-2 border-2 border-gray-600">
                                    <div className="w-8 h-8 bg-pink-500 border-2 border-white flex items-center justify-center text-xs">
                                        P{member.id}
                                    </div>
                                    <div className="overflow-hidden">
                                        <div className="text-sm font-bold truncate">{member.user.name}</div>
                                        <div className="text-xs text-gray-400 truncate">{member.role}</div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <form onSubmit={handleAddMember} className="mt-4">
                            <label className="text-xs text-gray-400 mb-1 block">INVITE NEW PLAYER</label>
                            <div className="flex gap-2">
                                <RetroInput
                                    placeholder="email@example.com"
                                    className="text-xs p-1"
                                    value={newMemberEmail}
                                    onChange={(e) => setNewMemberEmail(e.target.value)}
                                />
                                <RetroButton type="submit" variant="primary" className="text-xs px-2">+</RetroButton>
                            </div>
                        </form>
                    </RetroCard>
                </div>

                {/* RIGHT COLUMN: QUESTS (EVENTS) */}
                <div className="lg:col-span-2">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl text-blue-400">ACTIVE QUESTS</h2>
                        <Link href={`/groups/${groupId}/events/create`}>
                            <RetroButton variant="success">NEW QUEST</RetroButton>
                        </Link>
                    </div>

                    {group.events.length === 0 ? (
                        <RetroCard className="text-center py-12 border-dashed border-gray-600">
                            <p className="text-gray-500">NO QUESTS ACTIVE.</p>
                        </RetroCard>
                    ) : (
                        <div className="space-y-4">
                            {group.events.map((event) => (
                                <RetroCard key={event.id} className="hover:bg-gray-800 transition-colors cursor-pointer group">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-xl text-yellow-400 mb-1">{event.title}</h3>
                                            <div className="flex gap-4 text-sm text-gray-300 font-mono">
                                                <span>📅 {new Date(event.sportDateTime).toLocaleDateString()}</span>
                                                <span>⏰ {new Date(event.sportDateTime).toLocaleTimeString()}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-2">{event.description || "No description provided."}</p>
                                        </div>
                                        <div className="text-center bg-gray-700 p-2 border-2 border-gray-600">
                                            <div className="text-2xl font-bold text-white">{event._count.attendance}</div>
                                            <div className="text-[10px] text-gray-400 uppercase">Going</div>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex justify-end">
                                        <Link href={`/groups/${groupId}/events/${event.id}`}>
                                            <RetroButton className="text-xs" variant="secondary">VIEW QUEST LOG</RetroButton>
                                        </Link>
                                    </div>
                                </RetroCard>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
