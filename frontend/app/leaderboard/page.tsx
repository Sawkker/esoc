'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { RetroButton } from '@/components/ui/retro-button';
import { BackButton } from '@/components/ui/back-button';

interface Badge {
    id: number;
    slug: string;
    name: string;
    iconUrl?: string;
}

interface UserBadge {
    badge: Badge;
}

interface LeaderboardEntry {
    id: number;
    name: string;
    avatarUrl?: string;
    totalPoints: number;
    badges: UserBadge[];
}

export default function LeaderboardPage() {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const router = useRouter();

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await api.get('/gamification/leaderboard');
                setLeaderboard(res.data);
            } catch (error) {
                console.error('Failed to fetch leaderboard', error);
                router.push('/login');
            }
        };

        fetchLeaderboard();
    }, [router]);

    return (
        <div className="min-h-screen bg-gray-900 p-8 text-gray-100 font-vt323">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl text-yellow-400 font-press-start">Hall of Fame</h1>
                    <BackButton href="/dashboard" />
                </div>

                <div className="bg-gray-800 border-4 border-gray-600 p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)]">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-yellow-400 border-b-4 border-gray-600 text-xl">
                                <th className="p-4">Rank</th>
                                <th className="p-4">Player</th>
                                <th className="p-4">Badges</th>
                                <th className="p-4 text-right">Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaderboard.map((user, index) => (
                                <tr key={user.id} className="border-b-2 border-gray-700 hover:bg-gray-750 transition-colors text-lg">
                                    <td className="p-4">
                                        {index === 0 && '👑'}
                                        {index === 1 && '🥈'}
                                        {index === 2 && '🥉'}
                                        {index > 2 && `#${index + 1}`}
                                    </td>
                                    <td className="p-4 flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-500">
                                            {user.avatarUrl ? (
                                                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-xl">{user.name.charAt(0)}</span>
                                            )}
                                        </div>
                                        {user.name}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            {user.badges.map((ub, i) => (
                                                <div key={i} title={ub.badge.name} className="text-2xl cursor-help">
                                                    {ub.badge.iconUrl || '🏅'}
                                                </div>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right text-green-400 font-press-start text-sm">
                                        {user.totalPoints} PTS
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {leaderboard.length === 0 && (
                        <div className="text-center p-8 text-gray-500">Loading legends...</div>
                    )}
                </div>
            </div>
        </div>
    );
}
