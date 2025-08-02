export function formatDate(date: Date): string {
    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export const getFormattedDateTime = () => {
    const now = new Date();

    const dateFormat = {
        day: "2-digit",
        month: "short",
        year: "numeric"
    } as const;

    const timeFormat = {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    } as const;

    return {
        date: now.toLocaleDateString("en-GB", dateFormat),
        time: now.toLocaleTimeString("en-US", timeFormat)
    };
};