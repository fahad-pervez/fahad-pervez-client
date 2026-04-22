/**
 * Date Formatting Utilities
 * Provides human-readable date formatting across the application
 */

/**
 * Get ordinal suffix for a day (1st, 2nd, 3rd, 4th, etc.)
 */
const getOrdinalSuffix = (day: number): string => {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
};

/**
 * Format date to human-readable format: "29th December 2025"
 * @param date - Date object, string, or timestamp
 * @returns Formatted date string or empty string if invalid
 */
export const formatHumanReadableDate = (date: Date | string | number | undefined | null): string => {
    if (!date) return '';

    try {
        const dateObj = new Date(date);

        // Check if date is valid
        if (isNaN(dateObj.getTime())) {
            return '';
        }

        const day = dateObj.getDate();
        const month = dateObj.toLocaleDateString('en-US', { month: 'long' });
        const year = dateObj.getFullYear();

        return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
    } catch (error) {
        console.error('Error formatting date:', error);
        return '';
    }
};

/**
 * Format date to short human-readable format: "29th Dec 2025"
 * Useful for space-constrained areas
 * @param date - Date object, string, or timestamp
 * @returns Formatted date string or empty string if invalid
 */
export const formatHumanReadableDateShort = (date: Date | string | number | undefined | null): string => {
    if (!date) return '';

    try {
        const dateObj = new Date(date);

        // Check if date is valid
        if (isNaN(dateObj.getTime())) {
            return '';
        }

        const day = dateObj.getDate();
        const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
        const year = dateObj.getFullYear();

        return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
    } catch (error) {
        console.error('Error formatting date:', error);
        return '';
    }
};

/**
 * Format date with time: "29th December 2025, 3:45 PM"
 * @param date - Date object, string, or timestamp
 * @returns Formatted date and time string or empty string if invalid
 */
export const formatHumanReadableDateTime = (date: Date | string | number | undefined | null): string => {
    if (!date) return '';

    try {
        const dateObj = new Date(date);

        // Check if date is valid
        if (isNaN(dateObj.getTime())) {
            return '';
        }

        const day = dateObj.getDate();
        const month = dateObj.toLocaleDateString('en-US', { month: 'long' });
        const year = dateObj.getFullYear();
        const time = dateObj.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });

        return `${day}${getOrdinalSuffix(day)} ${month} ${year}, ${time}`;
    } catch (error) {
        console.error('Error formatting date time:', error);
        return '';
    }
};

/**
 * Format date for specific use cases with options
 * @param date - Date object, string, or timestamp
 * @param options - Formatting options
 * @returns Formatted date string
 */
export const formatDate = (
    date: Date | string | number | undefined | null,
    options: {
        includeTime?: boolean;
        shortMonth?: boolean;
        includeDay?: boolean;
    } = {}
): string => {
    if (!date) return '';

    const { includeTime = false, shortMonth = false, includeDay = false } = options;

    try {
        const dateObj = new Date(date);

        if (isNaN(dateObj.getTime())) {
            return '';
        }

        if (includeTime) {
            return formatHumanReadableDateTime(date);
        }

        if (shortMonth) {
            return formatHumanReadableDateShort(date);
        }

        if (includeDay) {
            const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
            const formattedDate = formatHumanReadableDate(date);
            return `${dayOfWeek}, ${formattedDate}`;
        }

        return formatHumanReadableDate(date);
    } catch (error) {
        console.error('Error formatting date:', error);
        return '';
    }
};
