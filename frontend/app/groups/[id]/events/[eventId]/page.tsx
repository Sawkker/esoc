"use client";

import { useEffect, useState, use } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { RetroCard } from "@/components/ui/retro-card";
import { RetroButton } from "@/components/ui/retro-button";
import { RoleCard } from "@/components/ui/role-card";
import { BackButton } from "@/components/ui/back-button";
import { EventChat } from "@/components/event-chat";

interface User {
    id: number;
    name: string;
    avatarUrl?: string;
}

interface Attendance {
    id: number;
    user: User;
    arrivalTime?: string;
}

interface EventRole {
    id: number;
    userId: number;
    type: "ORGANIZER" | "HOST" | "COOK" | "BUYER" | "TOP_SCORER" | "MVP";
    user?: User; // Depending on if we include it in fetch
}

interface EventDetails {
    id: number;
    title: string;
    description: string;
    type: 'SPORT' | 'LUDIC' | 'GASTRONOMIC'; // Added type
    sportDateTime: string;
    sportLocation: string;
    status: 'OPEN' | 'CLOSED';
    attendance: Attendance[];
    roles: EventRole[];
    roleAspirants: {
        id: number;
        roleType: string;
        userId: number;
        user: User;
    }[];
    votes: {
        id: number;
        voterId: number;
        candidateId: number;
        type: 'ROLE_CANDIDATE' | 'MVP';
        roleType?: string;
    }[];
    group: {
        members: {
            user: User;
        }[]
    }
}

export default function EventDetailsPage({ params }: { params: Promise<{ id: string, eventId: string }> }) {
    const { id: groupId, eventId } = use(params);
    const [event, setEvent] = useState<EventDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const router = useRouter();

    useEffect(() => {
        // Load user from local storage
        const userStr = localStorage.getItem("user");
        if (userStr) {
            setCurrentUser(JSON.parse(userStr));
        }

        const fetchEvent = async () => {
            try {
                const res = await api.get(`/events/${eventId}`);
                setEvent(res.data);
            } catch (err) {
                console.error(err);
                // router.push(`/groups/${groupId}`);
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [eventId, groupId, router]);

    const handleToggleAttendance = async () => {
        try {
            await api.post(`/events/${eventId}/attendance`);
            window.location.reload();
        } catch (err) {
            alert("Failed to update attendance");
        }
    };

    const handleApplyRole = async (roleType: string) => {
        if (!currentUser) return;
        try {
            await api.post(`/events/${eventId}/apply`, { roleType });
            window.location.reload();
        } catch (err) {
            alert("Failed to apply for role");
        }
    };

    const handleAssignRole = async (roleType: string) => {
        // Legacy direct assign if needed, or maybe just purely voting?
        // For now, let's assume "Apply" is the main way.
        handleApplyRole(roleType);
    };

    const handleVoteRole = async (candidateId: number, roleType: string) => {
        try {
            await api.post(`/events/${eventId}/vote`, {
                type: 'ROLE_CANDIDATE',
                candidateId,
                roleType
            });
            window.location.reload();
        } catch (err) {
            alert("Failed to vote");
        }
    }

    const handleVoteMVP = async (candidateId: number) => {
        try {
            await api.post(`/events/${eventId}/vote`, {
                type: 'MVP',
                candidateId,
            });
            window.location.reload();
        } catch (err) {
            alert("Failed to vote for MVP");
        }
    }

    const handleCloseEvent = async () => {
        if (!confirm("Are you sure? This will award points and badges.")) return;
        try {
            await api.post(`/events/${eventId}/close`);
            window.location.reload();
        } catch (err) {
            alert("Failed to close event");
        }
    }

    if (loading) return <div className="p-8 text-center text-green-400 font-press-start">LOADING QUEST...</div>;
    if (!event) return <div className="p-8 text-center text-red-500 font-press-start">QUEST NOT FOUND</div>;

    const isAttending = event.attendance.some(a => a.user.id === currentUser?.id);

    // Helpers
    const getAssignedUser = (type: string) => event.roles.find(r => r.type === type)?.user || null;
    const getAspirants = (type: string) => event.roleAspirants?.filter(r => r.roleType === type) || [];
    const getUserVote = (roleType: string) => event.votes?.find(v => v.voterId === currentUser?.id && v.roleType === roleType)?.candidateId;
    const getMvpVote = () => event.votes?.find(v => v.voterId === currentUser?.id && v.type === 'MVP')?.candidateId;
    const hasAppliedFor = (roleType: string) => event.roleAspirants?.some(a => a.roleType === roleType && a.userId === currentUser?.id);

    const getRoleCounts = (roleType: string) => {
        const counts: Record<number, number> = {};
        const roleVotes = event.votes?.filter(v => v.roleType === roleType && v.type === 'ROLE_CANDIDATE') || [];
        roleVotes.forEach(v => {
            counts[v.candidateId] = (counts[v.candidateId] || 0) + 1;
        });
        return counts;
    }



    // We already have MVP separately handled in attendance list via Vote MVP button?
    // Wait, the previous code had MVP in RoleCard?
    // RoleCard handles: "ORGANIZER" | "HOST" | "COOK" | "BUYER" | "TOP_SCORER" | "MVP"
    // But the loop below used ROLE_TYPES = ["HOST", "COOK", "BUYER", "TOP_SCORER"];
    // MVP was separate.
    // Let's adjust ROLE_TYPES based on event type.

    let ROLE_TYPES: string[] = [];
    switch (event.type as any) { // Type cast in case backend is outdated
        case 'SPORT':
            ROLE_TYPES = ["HOST", "TOP_SCORER", "DRIVER"];
            break;
        case 'GASTRONOMIC':
            ROLE_TYPES = ["HOST", "COOK", "BUYER"];
            break;
        case 'LUDIC':
        default:
            ROLE_TYPES = ["HOST"];
            break;
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8 mb-20">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* HEADER */}
                <RetroCard className="bg-gray-800 text-center relative pt-12">
                    <div className="absolute top-4 left-4">
                        <BackButton href={`/groups/${groupId}`} />
                    </div>
                    <h1 className="text-2xl text-yellow-400 mb-2 uppercase">{event.title} <span className="text-sm text-gray-500">[{event.type || 'EVENT'}]</span></h1>
                    <div className="text-xs text-gray-400 space-y-1 font-mono">
                        <p>📅 {new Date(event.sportDateTime).toLocaleDateString()}  ⏰ {new Date(event.sportDateTime).toLocaleTimeString()}</p>
                        <p>📍 {event.sportLocation || "Unknown Location"}</p>
                    </div>
                    {event.status === 'OPEN' && (
                        <div className="absolute top-4 right-4">
                            <RetroButton variant="danger" className="text-xs" onClick={handleCloseEvent}>
                                END QUEST
                            </RetroButton>
                        </div>
                    )}
                    {event.status === 'CLOSED' && (
                        <div className="absolute top-4 right-4 text-red-500 font-bold border-2 border-red-500 p-1 transform rotate-12">
                            CLOSED
                        </div>
                    )}
                </RetroCard>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* ATTENDANCE */}
                    <RetroCard className="bg-gray-800 h-full">
                        <div className="flex justify-between items-center mb-4 border-b-2 border-green-700 pb-2">
                            <h2 className="text-lg text-green-400">PARTY ({event.attendance.length})</h2>
                            {event.status === 'OPEN' && (
                                <RetroButton
                                    onClick={handleToggleAttendance}
                                    variant={isAttending ? "danger" : "success"}
                                    className="text-xs"
                                >
                                    {isAttending ? "LEAVE PARTY" : "JOIN PARTY"}
                                </RetroButton>
                            )}
                        </div>
                        <ul className="space-y-2">
                            {event.attendance.map(att => (
                                <li key={att.id} className="flex items-center gap-2 text-sm justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-green-500"></div>
                                        <span>{att.user.name}</span>
                                    </div>
                                    {isAttending && event.status === 'OPEN' && att.user.id !== currentUser?.id && (
                                        <RetroButton
                                            variant={getMvpVote() === att.user.id ? "warning" : "secondary"}
                                            className="text-[10px] py-0 px-2 h-6"
                                            onClick={() => handleVoteMVP(att.user.id)}
                                        >
                                            {getMvpVote() === att.user.id ? "MVP VOTE" : "VOTE MVP"}
                                        </RetroButton>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </RetroCard>

                    {/* ROLES */}
                    <div className="space-y-4">
                        <div className="space-y-4">
                            <h2 className="text-lg text-blue-400 mb-2">QUEST ROLES</h2>
                            {ROLE_TYPES.map(type => (
                                <RoleCard
                                    key={type}
                                    roleType={type as any}
                                    assignedTo={getAssignedUser(type)}
                                    aspirants={getAspirants(type)}
                                    onAssign={() => handleAssignRole(type)}
                                    onVote={(candId) => handleVoteRole(candId, type)}
                                    userVotedCandidateId={getUserVote(type)}
                                    hasApplied={hasAppliedFor(type)}
                                    voteCounts={getRoleCounts(type)}
                                />
                            ))}
                        </div>

                        {/* CHAT */}
                        <div className="mt-8">
                            <EventChat eventId={Number(eventId)} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
