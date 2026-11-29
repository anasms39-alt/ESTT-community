'use client';

import { useState } from 'react';
import { CheckCircle2, GraduationCap, Loader2 } from 'lucide-react';
import { db, ref, update } from '@/lib/firebase';
import { db as staticDb } from '@/lib/data';
import { useDialog } from '@/context/DialogContext';
import { useAuth } from '@/context/AuthContext';
import { getAcademicMilestone } from '@/lib/academicProgression';
import { downloadAcademicCertificate } from '@/lib/academicCertificate';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export default function AcademicProgressionPrompt({ user, profile, preview = false, testDate = new Date() }) {
    const { showError } = useDialog();
    const [selectedFiliere, setSelectedFiliere] = useState('');
    const [saving, setSaving] = useState(false);
    const [thanks, setThanks] = useState(null);
    const [dismissed, setDismissed] = useState(false);
    const milestone = getAcademicMilestone(profile, testDate);
    const isDutCompletion = milestone?.type === 'dut-completion';
    const isBachelorGraduation = milestone?.type === 'bachelor-graduation';
    const open = Boolean(thanks || (milestone && !dismissed));
    const bachelorFields = staticDb.fields.filter((field) => field.program === 'bachelor');

    const saveMilestone = async (updates, thankYou = null) => {
        if (preview) {
            setThanks(thankYou);
            setDismissed(!thankYou);
            return;
        }
        if (!user?.uid) return;
        setSaving(true);
        try {
            await update(ref(db, `users/${user.uid}`), {
                ...updates,
                updatedAt: Date.now(),
            });
            setThanks(thankYou);
            setDismissed(!thankYou);
        } catch (error) {
            console.error('[AcademicProgression] Failed to save progression:', error);
            showError('Impossible d’enregistrer votre parcours pour le moment.');
        } finally {
            setSaving(false);
        }
    };

    const handleBachelorProgression = async () => {
        if (!selectedFiliere) {
            showError('Choisissez votre nouvelle filière Bachelor pour continuer.');
            return;
        }

        const dutPromotionYear = milestone.dutPromotionYear;
        const bachelorPromotionYear = milestone.progression.academicYearStart;
        await saveMilestone({
            program: 'bachelor',
            filiere: selectedFiliere,
            promotionYear: String(bachelorPromotionYear),
            startYear: String(bachelorPromotionYear),
            dutPromotionYear: String(dutPromotionYear),
            lastDutDecisionYear: String(milestone.progression.academicYearStart),
            academicStatus: 'bachelor',
        });
    };

    const handleRepeatYear = async () => {
        const repeatedPromotionYear = milestone.progression.academicYearStart - 1;
        await saveMilestone({
            program: 'dut',
            promotionYear: String(repeatedPromotionYear),
            startYear: String(repeatedPromotionYear),
            dutPromotionYear: String(milestone.dutPromotionYear),
            lastDutDecisionYear: String(milestone.progression.academicYearStart),
            academicStatus: 'repeating_dut',
        });
    };

    const handleLeaveDut = async () => {
        await saveMilestone({
            program: 'dut',
            academicStatus: 'dut_completed_left',
            dutCompletedAt: Date.now(),
            lastDutDecisionYear: String(milestone.progression.academicYearStart),
            academicCertificateEligible: true,
            certificateType: 'dut',
        }, { hasCertificate: true });
    };

    const handleBachelorGraduation = async (graduated) => {
        const updates = {
            graduationPromptYear: String(milestone.progression.academicYearStart),
        };
        let thankYou = null;

        if (graduated) {
            updates.academicStatus = 'bachelor_graduated';
            updates.graduatedAt = Date.now();
            updates.academicCertificateEligible = true;
            updates.certificateType = 'bachelor';
            thankYou = { hasCertificate: true };
        }

        await saveMilestone(updates, thankYou);
    };

    const handleCertificateDownload = async () => {
        try {
            await downloadAcademicCertificate({
                name: `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim(),
            });
        } catch (error) {
            console.error('[AcademicProgression] Failed to create certificate:', error);
            showError('Impossible de générer votre certificat. Réessayez plus tard.');
        }
    };

    if ((!preview && (!user || user.isAnonymous)) || (!milestone && !thanks)) return null;

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    setThanks(null);
                    setDismissed(true);
                }
            }}
        >
            <DialogContent
                className="sm:max-w-lg rounded-2xl"
                onPointerDownOutside={(event) => event.preventDefault()}
                onEscapeKeyDown={(event) => event.preventDefault()}
            >
                {thanks ? (
                    <>
                        <DialogHeader>
                            <CheckCircle2 className="h-10 w-10 text-primary mb-2" />
                            <DialogTitle>Merci d’avoir fait partie de la communauté !</DialogTitle>
                            <DialogDescription>
                                Nous vous souhaitons beaucoup de réussite pour la suite de votre parcours.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="sm:justify-between">
                            {thanks.hasCertificate !== false && (
                                <Button onClick={handleCertificateDownload} className="gap-2">
                                    <GraduationCap className="h-4 w-4" />
                                    Télécharger mon certificat
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setThanks(null);
                                    setDismissed(true);
                                }}
                            >
                                Fermer
                            </Button>
                        </DialogFooter>
                    </>
                ) : isDutCompletion ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>Quelle est la suite de votre parcours ?</DialogTitle>
                            <DialogDescription>
                                Votre parcours DUT arrive à son terme. Indiquez-nous si vous continuez vos études.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium" htmlFor="bachelor-filiere">Nouvelle filière Bachelor</label>
                                <Select value={selectedFiliere} onValueChange={setSelectedFiliere}>
                                    <SelectTrigger id="bachelor-filiere">
                                        <SelectValue placeholder="Sélectionnez votre filière" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {bachelorFields.map((field) => (
                                            <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter className="flex-col gap-2 sm:flex-col">
                            <Button onClick={handleBachelorProgression} disabled={saving || !selectedFiliere} className="w-full">
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                J’ai continué en Bachelor
                            </Button>
                            <Button onClick={handleRepeatYear} disabled={saving} variant="outline" className="w-full">
                                J’ai redoublé mon année
                            </Button>
                            <Button onClick={handleLeaveDut} disabled={saving} variant="ghost" className="w-full">
                                J’ai terminé le DUT et je quitte l’école
                            </Button>
                        </DialogFooter>
                    </>
                ) : isBachelorGraduation ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>Avez-vous obtenu votre Bachelor ?</DialogTitle>
                            <DialogDescription>
                                Confirmez votre réussite pour mettre à jour votre parcours sur ESTT Community.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button onClick={() => handleBachelorGraduation(true)} disabled={saving}>
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Oui, j’ai obtenu mon diplôme
                            </Button>
                            <Button onClick={() => handleBachelorGraduation(false)} disabled={saving} variant="outline">
                                Pas encore
                            </Button>
                        </DialogFooter>
                    </>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
