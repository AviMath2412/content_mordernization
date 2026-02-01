export interface ModerationRequest {
    text: string;
}

export interface ModerationResponse {
    text: string;
    toxicity_score: number;
    verdict: 'Safe' | 'Toxic' | 'High Risk';
}

const BACKEND_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5001";

// POST: Moderate content
export const moderateContent = async (
    text: string
): Promise<ModerationResponse> => {
    const response = await fetch(`${BACKEND_URL}/moderate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
    });

    if (!response.ok) {
        throw new Error("Failed to moderate content");
    }

    return response.json();
};

// GET: Fetch moderation history
export const fetchHistory = async (): Promise<ModerationResponse[]> => {
    const response = await fetch(`${BACKEND_URL}/history`);

    if (!response.ok) {
        throw new Error("Failed to fetch history");
    }

    return response.json();
};
