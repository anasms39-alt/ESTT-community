import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { getAcademicProgression, getAcademicYearStart } from './academicProgression'

export function cn(...inputs) {
    return twMerge(clsx(inputs))
}

/**
 * Returns the current DUT year level based on the September academic-year boundary.
 */
export function getUserLevel(profileOrStartYear, date = new Date()) {
    if (profileOrStartYear && typeof profileOrStartYear === 'object') {
        return getAcademicProgression(profileOrStartYear, date).yearLevel;
    }

    const startYear = Number.parseInt(profileOrStartYear, 10);
    if (!Number.isFinite(startYear)) return 1;
    return Math.min(2, Math.max(1, getAcademicYearStart(date) - startYear + 1));
}


export function getAcademicYear() {
    const year = getAcademicYearStart();
    return `${year}-${year + 1}`;
}

export async function resolveUidFromIdentifier(db, ref, get, identifier) {
    if (!identifier) return null;

    // Decode in case Next.js passes a URL-encoded segment (e.g. %40username → @username)
    const decoded = decodeURIComponent(identifier);

    if (!decoded.startsWith('@')) {
        // Treat as a raw Firebase UID
        return decoded;
    }

    const username = decoded.substring(1).toLowerCase();
    try {
        const usersRef = ref(db, 'users');
        const snap = await get(usersRef);
        if (snap.exists()) {
            const users = snap.val();
            const entry = Object.entries(users).find(([, u]) => {
                if (!u.email) return false;
                return u.email.split('@')[0].toLowerCase() === username;
            });
            if (entry) {
                return entry[0];
            }
        }
    } catch (err) {
        console.error("Error in resolveUidFromIdentifier:", err);
    }
    return null;
}

