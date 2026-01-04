'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RetroButton } from '@/components/ui/retro-button';
import { RetroCard } from '@/components/ui/retro-card';
import { api } from '@/lib/api';

interface Badge {
    id: number;
    slug: string;
    name: string;
    iconUrl?: string;
    description?: string;
}

interface UserBadge {
    badge: Badge;
    earnedAt: string;
}

interface UserProfile {
    id: number;
    name: string;
    avatarUrl?: string;
    totalPoints: number;
    badges: UserBadge[];
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/gamification/my-profile');
                setProfile(res.data);
            } catch (error) {
                console.error('Failed to fetch profile', error);
            }
        };

        fetchProfile();
    }, [router]);

    return (
        <div className="min-h-screen bg-gray-900 p-8 text-gray-100 font-vt323">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl text-yellow-400 font-press-start">MY PROFILE</h1>
                    <RetroButton onClick={() => router.back()}>Back</RetroButton>
                </div>

                {profile && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* ID CARD */}
                        <RetroCard className="md:col-span-1 bg-gray-800 text-center">
                            <div className="w-32 h-32 mx-auto bg-gray-600 rounded-full flex items-center justify-center overflow-hidden border-4 border-gray-500 mb-4">
                                {profile.avatarUrl ? (
                                    <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-4xl">{profile.name.charAt(0)}</span>
                                )}
                            </div>
                            <h2 className="text-2xl text-white mb-2">{profile.name}</h2>
                            <div className="bg-gray-900 p-4 rounded border-2 border-gray-700">
                                <p className="text-gray-400 text-sm mb-1">TOTAL SCORE</p>
                                <p className="text-3xl text-green-400 font-press-start">{profile.totalPoints}</p>
                            </div>
                        </RetroCard>

                        {/* BADGES */}
                        <RetroCard className="md:col-span-2 bg-gray-800">
                            <h3 className="text-xl text-yellow-400 mb-6 border-b-2 border-gray-600 pb-2">BADGE COLLECTION</h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {profile.badges.map((ub, i) => (
                                    <div key={i} className="flex flex-col items-center p-4 bg-gray-700 rounded border-2 border-gray-600 hover:border-yellow-500 transition-colors">
                                        <div className="text-4xl mb-2">{ub.badge.iconUrl || '🏅'}</div>
                                        <span className="text-sm font-bold text-center">{ub.badge.name}</span>
                                        <span className="text-xs text-gray-400 text-center">{new Date(ub.earnedAt).toLocaleDateString()}</span>
                                    </div>
                                ))}
                                {profile.badges.length === 0 && (
                                    <div className="col-span-full text-center text-gray-500 py-8">
                                        No badges earned yet. Join quests!
                                    </div>
                                )}
                            </div>
                        </RetroCard>
                    </div>
                )}
            </div>
        </div>
    );
}
