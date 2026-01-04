"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { RetroCard } from "./retro-card";
import { RetroButton } from "./retro-button";
import { RetroInput } from "./retro-input";

interface Comment {
    id: number;
    message: string;
    createdAt: string;
    user: {
        id: number;
        name: string;
        avatarUrl?: string;
    };
}

export const EventChat = ({ eventId }: { eventId: number }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchComments = async () => {
        try {
            const res = await api.get(`/events/${eventId}/comments`);
            setComments(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComments();
        // Poll every 10s? Or just rely on manual refresh for now to keep it simple.
    }, [eventId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            await api.post(`/events/${eventId}/comments`, { message: newMessage });
            setNewMessage("");
            fetchComments();
        } catch (err) {
            alert("Failed to send message");
        }
    };

    return (
        <RetroCard className="bg-gray-800 p-4 h-full flex flex-col">
            <h3 className="text-lg text-blue-400 mb-2 border-b-2 border-blue-600 pb-1">COMMS CHANNEL</h3>

            <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-[200px] max-h-[400px] pr-2 scrollbar-thin scrollbar-thumb-blue-500">
                {loading ? (
                    <p className="text-gray-500 text-xs text-center">CONNECTING...</p>
                ) : comments.length === 0 ? (
                    <p className="text-gray-600 text-xs text-center mt-10">NO SIGNAL.</p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className="flex gap-2 items-start">
                            <div className="w-6 h-6 bg-gray-600 flex-shrink-0 border border-gray-500 flex items-center justify-center text-[10px]">
                                {comment.user.name.charAt(0)}
                            </div>
                            <div className="flex-1 bg-gray-900 border border-gray-700 p-2 rounded-sm relative">
                                <div className="text-[10px] text-green-500 mb-1 flex justify-between">
                                    <span>{comment.user.name}</span>
                                    <span className="text-gray-600">{new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <p className="text-xs text-gray-300 break-words">{comment.message}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
                <RetroInput
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 text-xs"
                />
                <RetroButton type="submit" variant="primary" className="text-xs px-3">SEND</RetroButton>
            </form>
        </RetroCard>
    );
};
