'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Loader2 } from 'lucide-react';
import { db, ref, onValue } from '@/lib/firebase';

const FIRST_ACTIVITY_YEAR = 2026;

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getCalendarWeeks(startDate, endDate) {
    const firstGridDate = new Date(startDate);
    firstGridDate.setDate(firstGridDate.getDate() - firstGridDate.getDay());
    const lastGridDate = new Date(endDate);
    lastGridDate.setDate(lastGridDate.getDate() + 6 - lastGridDate.getDay());

    const dates = [];
    for (const date = new Date(firstGridDate); date <= lastGridDate; date.setDate(date.getDate() + 1)) {
        dates.push(date < startDate || date > endDate ? null : new Date(date));
    }

    const weeks = [];
    for (let index = 0; index < dates.length; index += 7) {
        weeks.push(dates.slice(index, index + 7));
    }
    return weeks;
}

function getActivityColor(count) {
    if (count === 0) return 'bg-muted';
    if (count < 3) return 'bg-emerald-200 dark:bg-emerald-900';
    if (count < 6) return 'bg-emerald-400 dark:bg-emerald-700';
    if (count < 10) return 'bg-emerald-500 dark:bg-emerald-600';
    return 'bg-emerald-700 dark:bg-emerald-500';
}

function SemesterCalendar({ label, dateRange, weeks, activityByDate }) {
    return (
        <div className="mt-5">
            <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xs font-bold text-foreground">{label}</h3>
                <span className="text-[10px] text-muted-foreground">{dateRange}</span>
            </div>
            <div className="overflow-x-auto no-scrollbar">
                <div className="w-max">
                    <div className="flex gap-1 ml-8 mb-1" aria-hidden="true">
                        {weeks.map((week, weekIndex) => {
                            const monthDate = week.find((date) => date?.getDate() === 1) ||
                                (weekIndex === 0 ? week.find(Boolean) : null);
                            return (
                                <span key={weekIndex} className="w-2.5 shrink-0 text-[9px] text-muted-foreground">
                                    {monthDate?.toLocaleDateString('fr-FR', { month: 'short' })}
                                </span>
                            );
                        })}
                    </div>
                    <div className="flex gap-2">
                        <div className="flex flex-col gap-1 text-[9px] leading-[10px] text-muted-foreground" aria-hidden="true">
                            {['Dim', '', 'Mar', '', 'Jeu', '', 'Sam'].map((day, index) => (
                                <span key={index} className="h-2.5 w-6">{day}</span>
                            ))}
                        </div>
                        <div className="flex gap-1" role="img" aria-label={`Calendrier des ouvertures de ressources ${label}`}>
                            {weeks.map((week, weekIndex) => (
                                <div key={weekIndex} className="flex flex-col gap-1">
                                    {week.map((date, dayIndex) => {
                                        if (!date) {
                                            return <span key={dayIndex} className="w-2.5 h-2.5" />;
                                        }
                                        const count = Number(activityByDate[getDateKey(date)]) || 0;
                                        const dateLabel = date.toLocaleDateString('fr-FR', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                        });
                                        return (
                                            <span
                                                key={getDateKey(date)}
                                                title={`${count} ouverture${count !== 1 ? 's' : ''} de ressource${count !== 1 ? 's' : ''} le ${dateLabel}`}
                                                className={`w-2.5 h-2.5 rounded-[2px] ${getActivityColor(count)}`}
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ActivityCalendar({ userId, yearLevel = 1, isPrivate = false }) {
    const [activityByDate, setActivityByDate] = useState({});
    const [currentAcademicYear, setCurrentAcademicYear] = useState(FIRST_ACTIVITY_YEAR);
    const [selectedAcademicYear, setSelectedAcademicYear] = useState(FIRST_ACTIVITY_YEAR);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const now = new Date();
        const academicYear = Math.max(
            FIRST_ACTIVITY_YEAR,
            now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1
        );
        setCurrentAcademicYear(academicYear);
        setSelectedAcademicYear(academicYear);
    }, []);

    useEffect(() => {
        setActivityByDate({});
        setLoading(true);
        setError(false);
        if (!db || !userId) {
            setLoading(false);
            setError(true);
            return undefined;
        }

        return onValue(ref(db, `resourceActivityCalendar/${userId}`), (snapshot) => {
            setActivityByDate(snapshot.val() || {});
            setLoading(false);
        }, (loadError) => {
            console.error('[ActivityCalendar] Failed to load resource-open counts:', loadError);
            setError(true);
            setLoading(false);
        });
    }, [userId]);

    const academicYears = [];
    for (let year = currentAcademicYear; year >= FIRST_ACTIVITY_YEAR; year -= 1) {
        academicYears.push(year);
    }

    const firstSemesterStart = new Date(selectedAcademicYear, 8, 1);
    const firstSemesterEnd = new Date(selectedAcademicYear + 1, 0, 31);
    const secondSemesterStart = new Date(selectedAcademicYear + 1, 1, 1);
    const secondSemesterEnd = new Date(selectedAcademicYear + 1, 6, 30);
    const firstSemesterWeeks = getCalendarWeeks(firstSemesterStart, firstSemesterEnd);
    const secondSemesterWeeks = getCalendarWeeks(secondSemesterStart, secondSemesterEnd);
    const startKey = getDateKey(firstSemesterStart);
    const endKey = getDateKey(secondSemesterEnd);
    const totalOpens = Object.entries(activityByDate).reduce((total, [date, count]) => {
        return date >= startKey && date <= endKey ? total + (Number(count) || 0) : total;
    }, 0);

    return (
        <section className="min-w-0 border border-border rounded-xl p-5 bg-card">
            <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-primary shrink-0" />
                    <h2 className="text-base font-bold text-foreground">Activité</h2>
                </div>
                <select
                    aria-label="Année universitaire"
                    value={selectedAcademicYear}
                    onChange={(event) => setSelectedAcademicYear(Number(event.target.value))}
                    className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground"
                >
                    {academicYears.map((year) => (
                        <option key={year} value={year}>{year} / {year + 1}</option>
                    ))}
                </select>
            </div>
            {!loading && !error && (
                <p className="text-xs text-muted-foreground -mt-2 mb-3">
                    {totalOpens} ouverture{totalOpens !== 1 ? 's' : ''} de ressource{totalOpens !== 1 ? 's' : ''} · 1 sept. {selectedAcademicYear} – 30 juil. {selectedAcademicYear + 1}
                </p>
            )}

            {isPrivate && (
                <p className="text-xs text-muted-foreground mb-3">
                    Ce calendrier est masqué sur votre profil public.
                </p>
            )}

            {loading ? (
                <div className="flex justify-center py-6">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
            ) : error ? (
                <p className="text-sm text-destructive py-3">Impossible de charger le calendrier d&apos;activité.</p>
            ) : (
                <>
                    <SemesterCalendar
                        label={yearLevel === 2 ? 'S3' : 'S1'}
                        dateRange="1 sept. – 31 janv."
                        weeks={firstSemesterWeeks}
                        activityByDate={activityByDate}
                    />
                    <SemesterCalendar
                        label={yearLevel === 2 ? 'S4' : 'S2'}
                        dateRange="1 févr. – 30 juil."
                        weeks={secondSemesterWeeks}
                        activityByDate={activityByDate}
                    />
                </>
            )}
        </section>
    );
}
