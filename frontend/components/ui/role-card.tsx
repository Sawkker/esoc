import { RetroCard } from "./retro-card";
import { RetroButton } from "./retro-button";
import { User, Crown, Utensils, ShoppingCart, Trophy, Star, Car } from "lucide-react";

interface RoleCardProps {
    roleType: "ORGANIZER" | "HOST" | "COOK" | "BUYER" | "TOP_SCORER" | "MVP" | "DRIVER";
    assignedTo?: {
        name: string;
        avatarUrl?: string;
    } | null;
    aspirants?: {
        user: { id: number; name: string; avatarUrl?: string };
    }[];
    onAssign: () => void; // Apply action
    onVote?: (candidateId: number) => void;
    userVotedCandidateId?: number;
    hasApplied?: boolean;
    voteCounts?: Record<number, number>;
}

const RoleIcons = {
    ORGANIZER: { icon: Crown, color: "text-yellow-400", label: "ORGANIZER" },
    HOST: { icon: User, color: "text-blue-400", label: "HOST" },
    COOK: { icon: Utensils, color: "text-red-400", label: "CHEF" },
    BUYER: { icon: ShoppingCart, color: "text-green-400", label: "MERCHANT" },
    TOP_SCORER: { icon: Trophy, color: "text-orange-400", label: "TOP SCORER" },
    MVP: { icon: Star, color: "text-purple-400", label: "MVP" },
    DRIVER: { icon: Car, color: "text-pink-400", label: "DRIVER" },
};

export const RoleCard = ({ roleType, assignedTo, aspirants = [], onAssign, onVote, userVotedCandidateId, hasApplied, voteCounts = {} }: RoleCardProps) => {
    const { icon: Icon, color, label } = RoleIcons[roleType] || RoleIcons.HOST;

    return (
        <RetroCard className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className={`border-2 border-white p-2 bg-gray-700 ${color}`}>
                        <Icon size={24} />
                    </div>
                    <div>
                        <h4 className={`text-sm ${color}`}>{label}</h4>
                        {assignedTo ? (
                            <p className="text-xs text-white uppercase">{assignedTo.name}</p>
                        ) : (
                            <p className="text-[10px] text-gray-500 uppercase">EMPTY SLOT</p>
                        )}
                    </div>
                </div>

                {!assignedTo && !hasApplied && (
                    <RetroButton onClick={onAssign} className="text-[10px] px-2 py-1" variant="secondary">
                        APPLY
                    </RetroButton>
                )}
                {!assignedTo && hasApplied && (
                    <span className="text-[10px] text-yellow-500">APPLIED</span>
                )}
            </div>

            {/* ASPIRANTS LIST (if not assigned) */}
            {!assignedTo && aspirants.length > 0 && (
                <div className="mt-2 border-t border-gray-700 pt-2">
                    <h5 className="text-[10px] text-gray-400 mb-2">CANDIDATES:</h5>
                    <ul className="space-y-2">
                        {aspirants.map((asp) => (
                            <li key={asp.user.id} className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-300">{asp.user.name}</span>
                                    <span className="text-yellow-500 font-mono">[{voteCounts[asp.user.id] || 0}]</span>
                                </div>
                                {onVote && (
                                    <RetroButton
                                        onClick={() => onVote(asp.user.id)}
                                        variant={userVotedCandidateId === asp.user.id ? "success" : "primary"}
                                        className="text-[10px] py-0 px-2 h-6"
                                        disabled={!!userVotedCandidateId && userVotedCandidateId !== asp.user.id}
                                    >
                                        {userVotedCandidateId === asp.user.id ? "VOTED" : "VOTE"}
                                    </RetroButton>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </RetroCard>
    );
}
