'use client';

import { useEffect, useState } from 'react';
import { db, ref, onValue } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { getAcademicProgression } from '@/lib/academicProgression';
import { Loader2, UsersRound } from 'lucide-react';
import ResourceCard from '@/components/features/resources/ResourceCard';

function resourceMatchesFiliereAndSemester(resource, filiere, semester) {
    if (resource.field === filiere) return resource.semester === semester;
    const fieldLink = Array.isArray(resource.fields)
        ? resource.fields.find((field) => field?.id === filiere || field?.fieldId === filiere)
        : null;
    return Boolean(fieldLink) && (fieldLink.semester || resource.semester) === semester;
}

function getResources(resourceData) {
    const resources = [];
    const seenIds = new Set();
    const addResource = (id, resource) => {
        if (!resource || seenIds.has(id) || resource.unverified || !resource.title) return;
        resources.push({ id, ...resource });
        seenIds.add(id);
    };

    Object.entries(resourceData || {}).forEach(([key, value]) => {
        if (value && typeof value === 'object' && !value.title) {
            Object.entries(value).forEach(([id, resource]) => addResource(id, resource));
        } else {
            addResource(key, value);
        }
    });

    return resources;
}

function pickRandom(items, count) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled.slice(0, count);
}

export default function RecommendedResources() {
    const { user, profile } = useAuth();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [cohortUnavailable, setCohortUnavailable] = useState(false);
    const progression = getAcademicProgression(profile);
    const promotionYear = progression.promotionYear;

    useEffect(() => {
        setLoading(true);
        setError(false);
        setCohortUnavailable(false);
        if (!user || user.isAnonymous || !profile?.filiere) {
            setResources([]);
            setLoading(false);
            return undefined;
        }

        const cohortVisitsPath = promotionYear === null
            ? null
            : `cohortResourceVisits/${profile.filiere}/${promotionYear}/${progression.semester}`;
        let resourceData = {};
        let cohortVisits = {};
        let resourcesReady = false;
        let cohortVisitsReady = !cohortVisitsPath;
        let resourcesFailed = false;
        if (!cohortVisitsPath) setCohortUnavailable(true);

        const updateRecommendations = () => {
            if (!resourcesReady || !cohortVisitsReady) return;
            if (resourcesFailed) {
                setError(true);
                setLoading(false);
                return;
            }

            const candidates = getResources(resourceData)
                .filter((resource) =>
                    resourceMatchesFiliereAndSemester(resource, profile.filiere, progression.semester)
                );

            const cohortRecommendations = candidates
                .map((resource) => ({
                    ...resource,
                    cohortVisitCount: Number(cohortVisits[resource.id]) || 0,
                }))
                .filter((resource) => resource.cohortVisitCount > 0)
                .sort((a, b) => b.cohortVisitCount - a.cohortVisitCount)
                .slice(0, 6);
            const selectedIds = new Set(cohortRecommendations.map((resource) => resource.id));
            const randomFill = pickRandom(
                candidates.filter((resource) => !selectedIds.has(resource.id)),
                6 - cohortRecommendations.length
            );

            setResources([
                ...cohortRecommendations,
                ...randomFill.map((resource) => ({ ...resource, cohortVisitCount: 0 })),
            ]);
            setLoading(false);
            setError(false);
        };

        const unsubscribeResources = onValue(ref(db, 'resources'), (snapshot) => {
            resourceData = snapshot.val() || {};
            resourcesReady = true;
            resourcesFailed = false;
            updateRecommendations();
        }, (loadError) => {
            console.error('[RecommendedResources] Failed to load resources:', loadError);
            resourcesReady = true;
            resourcesFailed = true;
            updateRecommendations();
        });

        const unsubscribeCohortVisits = cohortVisitsPath
            ? onValue(ref(db, cohortVisitsPath), (snapshot) => {
                cohortVisits = snapshot.val() || {};
                cohortVisitsReady = true;
                setCohortUnavailable(false);
                updateRecommendations();
            }, (loadError) => {
                console.error('[RecommendedResources] Failed to load cohort visits:', loadError);
                cohortVisits = {};
                cohortVisitsReady = true;
                setCohortUnavailable(true);
                updateRecommendations();
            })
            : () => {};

        return () => {
            unsubscribeResources();
            unsubscribeCohortVisits();
        };
    }, [user, profile?.filiere, promotionYear, progression.semester]);

    if (!user || user.isAnonymous) return null;
    if (loading) return <div className="col-span-full flex justify-center py-12"><Loader2 className="animate-spin text-primary" /></div>;
    if (error) return <div className="col-span-full py-12 text-center text-sm text-destructive">Impossible de charger vos recommandations.</div>;
    if (resources.length === 0) {
        return <div className="col-span-full py-12 text-center text-sm text-muted-foreground">
            Aucune ressource recommandée pour {profile?.filiere?.toUpperCase()} · {progression.semester} pour le moment.
        </div>;
    }

    return (
        <>
            {cohortUnavailable && (
                <p className="col-span-full text-xs text-muted-foreground">
                    Les visites de votre promotion sont indisponibles ; voici des ressources choisies au hasard dans votre filière et votre semestre.
                </p>
            )}
            {resources.map((resource) => (
                <ResourceCard
                    key={resource.id}
                    resource={resource}
                    showModule
                    footerLeft={resource.cohortVisitCount > 0 ? (
                        <span
                            className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary"
                            title={`Vue dans votre promo ${promotionYear} (${resource.cohortVisitCount} ${resource.cohortVisitCount > 1 ? 'vues' : 'vue'})`}
                            aria-label={`Vue dans votre promo ${promotionYear} (${resource.cohortVisitCount} ${resource.cohortVisitCount > 1 ? 'vues' : 'vue'})`}
                        >
                            <UsersRound className="h-4 w-4" />
                            <span className="text-[11px] font-medium">{resource.cohortVisitCount}</span>
                        </span>
                    ) : null}
                />
            ))}
        </>
    );
}
