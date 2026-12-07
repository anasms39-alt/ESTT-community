'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getAcademicProgression } from '@/lib/academicProgression';
import ActivityFeed from '@/components/features/feed/ActivityFeed';
import RecommendedResources from '@/components/features/feed/RecommendedResources';

export default function LatestActivity() {
    const { profile } = useAuth();
    const { semester } = getAcademicProgression(profile);
    const filiereLabel = profile?.filiere?.toUpperCase();

    return (
        <section id="activity-feed" className="py-12 md:py-20 bg-background">
            <div className="container">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 md:mb-12">
                    <div className="max-w-2xl">
                        <h2 className="text-3xl font-bold tracking-tight text-foreground mb-4">
                            Dernières ressources consultées
                        </h2>
                        <p className="text-muted-foreground text-lg">
                            Retrouvez les ressources que vous avez ouvertes récemment.
                        </p>
                    </div>
                    <Link
                        href="/my-list#history"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline shrink-0"
                    >
                        Voir l&apos;historique <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    <ActivityFeed limit={3} />
                </div>
            </div>
            <div className="container mt-12">
                <div className="max-w-2xl mb-8">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground mb-2">
                        Recommandé pour vous{filiereLabel ? ` · ${filiereLabel} ${semester}` : ''}
                    </h2>
                    <p className="text-muted-foreground">
                        Des ressources consultées dans votre promotion, complétées par des suggestions de votre filière et de votre semestre.
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    <RecommendedResources />
                </div>
            </div>
        </section>
    );
}
