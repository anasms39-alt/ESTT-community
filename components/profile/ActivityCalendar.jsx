'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Loader2 } from 'lucide-react';
import { db, ref, onValue } from '@/lib/firebase';

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getCalendarWeeks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 364);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    const dates = [];
    for (const date = new Date(startDate); date <= today; date.setDate(date.getDate() + 1)) {
        dates.push(new Date(date));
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

export default function ActivityCalendar({ userId, isPrivate = false }) {
    const [activityByDate, setActivityByDate] = useState({});
    const [weeks, setWeeks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        setWeeks(getCalendarWeeks());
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

        return onValue(ref(db, `activityCalendar/${userId}`), (snapshot) => {
            setActivityByDate(snapshot.val() || {});
            setLoading(false);
        }, (loadError) => {
            console.error('[ActivityCalendar] Failed to load visit counts:', loadError);
            setError(true);
            setLoading(false);
        });
    }, [userId]);

    const totalVisits = weeks.reduce((total, week) => (
        total + week.reduce((weekTotal, date) => weekTotal + (Number(activityByDate[getDateKey(date)]) || 0), 0)
    ), 0);

    return (
        <section className="min-w-0 border border-border rounded-xl p-5 bg-card">
            <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-primary shrink-0" />
                    <h2 className="text-base font-bold text-foreground">Activité</h2>
                </div>
                {!loading && !error && (
                    <span className="text-xs text-muted-foreground text-right">
                        {totalVisits} visite{totalVisits !== 1 ? 's' : ''} sur les 12 derniers mois
                    </span>
                )}
            </div>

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
                    <div className="overflow-x-auto pb-2">
                        <div className="w-max">
                            <div className="flex gap-1 ml-8 mb-1" aria-hidden="true">
                                {weeks.map((week, weekIndex) => {
                                    const monthDate = week.find((date) => date.getDate() === 1) ||
                                        (weekIndex === 0 ? week[0] : null);
                                    return (
                                        <span key={getDateKey(week[0])} className="w-2.5 shrink-0 text-[9px] text-muted-foreground">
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
                                <div className="flex gap-1" role="img" aria-label="Calendrier des visites quotidiennes de l’année écoulée">
                                    {weeks.map((week) => (
                                        <div key={getDateKey(week[0])} className="flex flex-col gap-1">
                                            {week.map((date) => {
                                                const count = Number(activityByDate[getDateKey(date)]) || 0;
                                                const dateLabel = date.toLocaleDateString('fr-FR', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric',
                                                });
                                                return (
                                                    <span
                                                        key={getDateKey(date)}
                                                        title={`${count} visite${count !== 1 ? 's' : ''} le ${dateLabel}`}
                                                        aria-label={`${count} visite${count !== 1 ? 's' : ''} le ${dateLabel}`}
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
                    <div className="flex items-center justify-end gap-1.5 mt-2 text-[10px] text-muted-foreground">
                        <span>Moins</span>
                        {[0, 1, 3, 6, 10].map((count) => (
                            <span key={count} className={`w-2.5 h-2.5 rounded-[2px] ${getActivityColor(count)}`} />
                        ))}
                        <span>Plus</span>
                    </div>
                </>
            )}
        </section>
    );
}
