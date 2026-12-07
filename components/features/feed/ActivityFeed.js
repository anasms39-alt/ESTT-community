'use client';

import { useState, useEffect } from 'react';
import { db, ref, onValue } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Loader2, User } from 'lucide-react';
import ResourceCard from '@/components/features/resources/ResourceCard';

function getResourceIdFromPath(path) {
    const match = path?.match(/^\/(?:resource|resources)\/([^/?#]+)/);
    return match?.[1] || null;
}

export default function ActivityFeed({ limit = 3 }) {
    const { user } = useAuth();
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        setActivities([]);
        setLoading(true);
        setError(false);
        if (!user || user.isAnonymous) {
            setActivities([]);
            setLoading(false);
            return undefined;
        }

        const resourcesRef = ref(db, 'resources');
        const pagesRef = ref(db, `userActivity/${user.uid}/pages`);
        let resourceData = {};
        let pageData = {};
        let resourcesReady = false;
        let pagesReady = false;
        let resourcesFailed = false;
        let pagesFailed = false;

        const updateActivities = () => {
            if (!resourcesReady || !pagesReady) return;

            const lastVisitedById = {};
            Object.values(pageData).forEach((page) => {
                const resourceId = getResourceIdFromPath(page?.path);
                const lastVisited = Number(page?.lastVisited);
                if (resourceId && Number.isFinite(lastVisited)) {
                    lastVisitedById[resourceId] = Math.max(lastVisitedById[resourceId] || 0, lastVisited);
                }
            });

            const resourceList = [];
            const seenIds = new Set();
            const processResource = (id, resource) => {
                if (!resource || seenIds.has(id) || resource.unverified || !resource.title || !lastVisitedById[id]) return;
                resourceList.push({
                    id,
                    title: resource.title,
                    type: resource.type || 'pdf',
                    docType: resource.docType,
                    url: resource.url,
                    link: resource.link,
                    file: resource.file,
                    module: resource.module,
                    moduleId: resource.moduleId,
                    semester: resource.semester,
                    field: resource.field,
                    professor: resource.professor,
                    ratingAverage: resource.ratingAverage,
                    ratingCount: resource.ratingCount,
                    author: resource.authorName || 'Anonyme',
                    timestamp: lastVisitedById[id],
                });
                seenIds.add(id);
            };

            Object.entries(resourceData).forEach(([key, value]) => {
                if (value && typeof value === 'object' && !value.title) {
                    Object.entries(value).forEach(([id, resource]) => processResource(id, resource));
                } else {
                    processResource(key, value);
                }
            });

            const sortedActivities = resourceList.sort((a, b) => b.timestamp - a.timestamp);
            setActivities(limit === null ? sortedActivities : sortedActivities.slice(0, limit));
            setLoading(false);
        };

        const unsubscribeResources = onValue(resourcesRef, (snapshot) => {
            resourceData = snapshot.val() || {};
            resourcesReady = true;
            resourcesFailed = false;
            setError(pagesFailed);
            updateActivities();
        }, (error) => {
            console.error('[ActivityFeed] Failed to load resources:', error);
            resourcesFailed = true;
            setError(true);
            setLoading(false);
        });
        const unsubscribePages = onValue(pagesRef, (snapshot) => {
            pageData = snapshot.val() || {};
            pagesReady = true;
            pagesFailed = false;
            setError(resourcesFailed);
            updateActivities();
        }, (error) => {
            console.error('[ActivityFeed] Failed to load visit history:', error);
            pagesFailed = true;
            setError(true);
            setLoading(false);
        });

        return () => {
            unsubscribeResources();
            unsubscribePages();
        };
    }, [user, limit]);

    if (loading) return <div className="col-span-full py-20 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>;
    if (error) return <div className="col-span-full py-20 text-center text-destructive">Impossible de charger vos dernières ressources consultées.</div>;

    if (activities.length === 0) {
        const message = user && !user.isAnonymous
            ? 'Aucune ressource consultée récemment.'
            : 'Connectez-vous pour retrouver les ressources que vous avez consultées.';
        return <div className="col-span-full py-20 text-center text-muted-foreground italic">{message}</div>;
    }

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        if (isNaN(date.getTime())) return '';
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    };

    return (
        <>
            {activities.map((activity) => (
                <ResourceCard
                    key={activity.id}
                    resource={activity}
                    showModule={true}
                    footerLeft={
                        <div className="flex items-center gap-1.5 min-w-0 text-muted-foreground text-[11px]">
                            <div className="w-4 h-4 rounded-full bg-muted flex-shrink-0 flex items-center justify-center">
                                <User className="w-2.5 h-2.5 text-muted-foreground" />
                            </div>
                            <span className="font-medium truncate max-w-[90px] sm:max-w-[120px]">
                                {activity.author}
                            </span>
                            {activity.timestamp && (
                                <span className="opacity-60 text-[10px] whitespace-nowrap">
                                    · {formatDate(activity.timestamp)}
                                </span>
                            )}
                        </div>
                    }
                />
            ))}
        </>
    );
}
