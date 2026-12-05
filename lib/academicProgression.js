import { db as staticDb } from './data';

export const DUT_PROGRAM = 'dut';
export const BACHELOR_PROGRAM = 'bachelor';

export function getProgramForFiliere(filiere) {
    const field = staticDb.fields.find((item) => item.id === filiere);
    if (field?.program) return field.program;
    return field?.semesters?.length === 2 ? BACHELOR_PROGRAM : DUT_PROGRAM;
}

export function getStudentProgram(profile) {
    return profile?.program === BACHELOR_PROGRAM || profile?.program === DUT_PROGRAM
        ? profile.program
        : getProgramForFiliere(profile?.filiere);
}

export function getPromotionYear(profile) {
    const year = Number.parseInt(profile?.promotionYear ?? profile?.startYear, 10);
    return Number.isFinite(year) ? year : null;
}

export function getAcademicYearStart(date = new Date()) {
    return date.getFullYear() - (date.getMonth() < 8 ? 1 : 0);
}

export function getAcademicProgression(profile, date = new Date()) {
    const program = getStudentProgram(profile);
    const promotionYear = getPromotionYear(profile);
    const academicYearStart = getAcademicYearStart(date);
    const semesterNumber = date.getMonth() >= 1 && date.getMonth() < 8 ? 2 : 1;
    const yearLevel = program === BACHELOR_PROGRAM
        ? 1
        : promotionYear === null
            ? 1
            : Math.min(2, Math.max(1, academicYearStart - promotionYear + 1));
    const semester = program === BACHELOR_PROGRAM
        ? `S${semesterNumber}`
        : `S${(yearLevel - 1) * 2 + semesterNumber}`;

    return {
        program,
        promotionYear,
        academicYearStart,
        yearLevel,
        semester,
        academicYear: `${academicYearStart}/${academicYearStart + 1}`,
    };
}

export function getAcademicMilestone(profile, date = new Date()) {
    if (!profile) return null;

    const progression = getAcademicProgression(profile, date);
    const dutPromotionYear = Number.parseInt(
        profile.dutPromotionYear ?? profile.promotionYear ?? profile.startYear,
        10
    );
    const currentDutPromotionYear = Number.parseInt(
        profile.promotionYear ?? profile.startYear ?? profile.dutPromotionYear,
        10
    );

    if (
        progression.program === DUT_PROGRAM &&
        profile.academicStatus !== 'dut_completed_left' &&
        Number.isFinite(currentDutPromotionYear) &&
        progression.academicYearStart >= currentDutPromotionYear + 2 &&
        Number(profile.lastDutDecisionYear || 0) < progression.academicYearStart
    ) {
        return { type: 'dut-completion', progression, dutPromotionYear };
    }

    if (
        progression.program === BACHELOR_PROGRAM &&
        profile.academicStatus !== 'bachelor_graduated' &&
        progression.promotionYear !== null &&
        progression.academicYearStart >= progression.promotionYear + 1 &&
        Number(profile.graduationPromptYear || 0) < progression.academicYearStart
    ) {
        return { type: 'bachelor-graduation', progression };
    }

    return null;
}
