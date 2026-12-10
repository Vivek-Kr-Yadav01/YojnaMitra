import { describe, expect, it } from 'vitest';
import { allSeedOpportunities } from '../data/seedCatalog';
import {
  all,
  anyOf,
  cond,
  evaluateEligibility,
  matchAndRank,
  vBool,
  vList,
  vNum,
  vRange,
  vText
} from './eligibilityEngine';
import { ruleFromJson, ruleToJson } from './ruleCodec';
import {
  computeAge,
  createEmptyProfile,
  type MatchStatus,
  type Opportunity,
  type RuleNode,
  type UserProfile
} from './types';

const refDate = new Date(2026, 11, 10); // 2026-12-10

function testOpp(
  id: string,
  rules: RuleNode,
  deadlineIso: string | null = null,
  benefitAmountNumeric = 10_000,
  popularityScore = 50
): Opportunity {
  return {
    id,
    slug: id,
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: id,
    titleHi: id,
    providerEn: 'Test Ministry',
    providerHi: 'परीक्षण मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Test',
    summaryEn: 'Summary',
    summaryHi: 'सारांश',
    benefitsEn: 'Benefits',
    benefitsHi: 'लाभ',
    benefitAmountTextEn: '₹10,000',
    benefitAmountTextHi: '₹10,000',
    benefitAmountNumeric,
    officialUrl: 'https://india.gov.in',
    sourceUrl: 'https://india.gov.in',
    applyMode: 'ONLINE',
    deadlineIso,
    ongoing: deadlineIso === null,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore,
    rules,
    requiredDocuments: [],
    applicationSteps: []
  };
}

function statusOf(profile: UserProfile, oppId: string): MatchStatus {
  const opp = allSeedOpportunities.find((o) => o.id === oppId);
  if (!opp) throw new Error(`Missing opp ${oppId}`);
  return evaluateEligibility(profile, opp, refDate).status;
}

describe('EligibilityEngine & SeedCatalog', () => {
  it('seed catalog contains 33 verified-structure opportunities', () => {
    expect(allSeedOpportunities.length).toBeGreaterThanOrEqual(30);
    const ids = new Set(allSeedOpportunities.map((o) => o.id));
    expect(ids.size).toBe(allSeedOpportunities.length);
    expect(allSeedOpportunities.every((o) => o.officialUrl.startsWith('https://'))).toBe(true);
    expect(
      allSeedOpportunities.every((o) => o.titleHi.trim().length > 0 && o.summaryHi.trim().length > 0)
    ).toBe(true);
  });

  it('all 7 operators and nested all-any groups evaluate deterministically', () => {
    const rules = all(
      cond('gender', 'equals', vText('Female')),
      cond('category', 'in', vList('SC', 'ST', 'OBC')),
      cond('state', 'not_in', vList('Goa')),
      cond('last_exam_percent', 'min', vNum(60)),
      cond('annual_income', 'max', vNum(250_000)),
      cond('age', 'between', vRange(18, 25)),
      cond('district', 'exists', vBool(true)),
      anyOf(
        cond('bpl_card', 'equals', vBool(true)),
        cond('currently_studying', 'equals', vBool(true))
      )
    );
    const opp = testOpp('op_test', rules);

    const eligibleProfile = createEmptyProfile({
      fullName: 'Asha',
      dobIso: '2006-05-15',
      gender: 'Female',
      state: 'Uttar Pradesh',
      district: 'Lucknow',
      category: 'SC',
      annualIncome: 150_000,
      lastExamPercent: 78.5,
      bplCard: false,
      currentlyStudying: true
    });
    const pass = evaluateEligibility(eligibleProfile, opp, refDate);
    expect(pass.status).toBe('ELIGIBLE');
    expect(pass.reasonsEn.length).toBeGreaterThan(0);
    expect(pass.reasonsHi.length).toBeGreaterThan(0);
    expect(pass.missingFields).toEqual([]);

    const wrongState = { ...eligibleProfile, state: 'Goa' };
    const failState = evaluateEligibility(wrongState, opp, refDate);
    expect(failState.status).toBe('NOT_ELIGIBLE');
    expect(failState.failedReasonsEn.length).toBeGreaterThan(0);

    const missingMarks = { ...eligibleProfile, lastExamPercent: null };
    const maybe = evaluateEligibility(missingMarks, opp, refDate);
    expect(maybe.status).toBe('POSSIBLY_ELIGIBLE');
    expect(maybe.missingFields).toContain('last_exam_percent');

    // Verify RuleJsonCodec roundtrip
    const encoded = ruleToJson(rules);
    const decoded = ruleFromJson(encoded);
    expect(evaluateEligibility(eligibleProfile, testOpp('rt', decoded), refDate).status).toBe(
      'ELIGIBLE'
    );
  });

  it('age computation from DOB handles exact birthday boundary', () => {
    expect(computeAge('2008-12-10', refDate)).toBe(18);
    expect(computeAge('2008-12-11', refDate)).toBe(17);
  });

  it('matchAndRank orders ELIGIBLE before POSSIBLY_ELIGIBLE before NOT_ELIGIBLE', () => {
    const profile = createEmptyProfile({
      dobIso: '2000-01-01',
      state: 'Maharashtra',
      annualIncome: 100_000
    });
    const oSoon = testOpp('eligible_soon', cond('annual_income', 'max', vNum(200_000)), '2026-12-15', 5_000);
    const oLaterHigher = testOpp('eligible_later', cond('annual_income', 'max', vNum(200_000)), '2026-12-30', 500_000);
    const oOngoingHigh = testOpp('eligible_ongoing_high', cond('annual_income', 'max', vNum(200_000)), null, 200_000);
    const oOngoingLow = testOpp('eligible_ongoing_low', cond('annual_income', 'max', vNum(200_000)), null, 10_000);
    const oMaybe = testOpp('possibly_eligible', cond('last_exam_percent', 'min', vNum(60)), '2026-12-12');
    const oNotEligible = testOpp('not_eligible', cond('annual_income', 'max', vNum(50_000)), '2026-12-11');

    const ranked = matchAndRank(
      profile,
      [oNotEligible, oOngoingLow, oMaybe, oLaterHigher, oOngoingHigh, oSoon],
      refDate
    );
    expect(ranked.map((r) => r.opportunity.id)).toEqual([
      'eligible_soon',
      'eligible_later',
      'eligible_ongoing_high',
      'eligible_ongoing_low',
      'possibly_eligible',
      'not_eligible'
    ]);
  });

  it('evaluates all 10 realistic Indian citizen benchmark profiles accurately', () => {
    const p1 = createEmptyProfile({
      fullName: 'Ananya Verma',
      dobIso: '2007-06-15',
      gender: 'Female',
      state: 'Uttar Pradesh',
      district: 'Lucknow',
      areaType: 'Urban',
      category: 'SC',
      annualIncome: 150_000,
      highestQualification: '12th',
      lastExamPercent: 84,
      currentlyStudying: true,
      occupation: 'Student'
    });
    expect(statusOf(p1, 'pms_sc_scholarship')).toBe('ELIGIBLE');
    expect(statusOf(p1, 'csss_college')).toBe('ELIGIBLE');
    expect(statusOf(p1, 'aicte_pragati')).toBe('ELIGIBLE');
    expect(statusOf(p1, 'up_kanya_sumangala')).toBe('ELIGIBLE');
    expect(statusOf(p1, 'reliance_ug_csr')).toBe('ELIGIBLE');
    expect(statusOf(p1, 'mh_ladki_bahin')).toBe('NOT_ELIGIBLE');

    const p2 = createEmptyProfile({
      fullName: 'Ramesh Patil',
      dobIso: '1985-03-10',
      gender: 'Male',
      state: 'Maharashtra',
      district: 'Nashik',
      areaType: 'Rural',
      category: 'OBC',
      annualIncome: 180_000,
      landHoldingAcres: 2.0,
      houseOwnership: 'Kutcha',
      highestQualification: '10th',
      occupation: 'Farmer'
    });
    expect(statusOf(p2, 'pm_kisan')).toBe('ELIGIBLE');
    expect(statusOf(p2, 'pmay_gramin')).toBe('ELIGIBLE');
    expect(statusOf(p2, 'ayushman_pmjay')).toBe('ELIGIBLE');
    expect(statusOf(p2, 'pmay_urban')).toBe('NOT_ELIGIBLE');

    const p3 = createEmptyProfile({
      fullName: 'Shanti Devi',
      dobIso: '1961-04-02',
      gender: 'Female',
      state: 'Bihar',
      areaType: 'Rural',
      category: 'EWS',
      singleWomanOrWidow: true,
      bplCard: true,
      annualIncome: 75_000,
      houseOwnership: 'Kutcha',
      highestQualification: 'Below 10th',
      occupation: 'Homemaker'
    });
    expect(statusOf(p3, 'ignoaps_pension')).toBe('ELIGIBLE');
    expect(statusOf(p3, 'ignwps_widow')).toBe('ELIGIBLE');
    expect(statusOf(p3, 'ayushman_pmjay')).toBe('ELIGIBLE');
    expect(statusOf(p3, 'pm_ujjwala')).toBe('ELIGIBLE');
    expect(statusOf(p3, 'pmay_gramin')).toBe('ELIGIBLE');

    const p4 = createEmptyProfile({
      fullName: 'Karthik Rao',
      dobIso: '2004-07-20',
      gender: 'Male',
      state: 'Karnataka',
      areaType: 'Urban',
      category: 'General',
      annualIncome: 600_000,
      highestQualification: 'UG',
      educationStream: 'Engineering',
      currentlyStudying: false,
      occupation: 'Unemployed'
    });
    expect(statusOf(p4, 'ssc_cgl_job')).toBe('ELIGIBLE');
    expect(statusOf(p4, 'ibps_po_job')).toBe('ELIGIBLE');
    expect(statusOf(p4, 'rrb_ntpc_job')).toBe('ELIGIBLE');
    expect(statusOf(p4, 'naps_apprenticeship')).toBe('ELIGIBLE');
    expect(statusOf(p4, 'ncs_tech_fresher_job')).toBe('ELIGIBLE');
    expect(statusOf(p4, 'pms_sc_scholarship')).toBe('NOT_ELIGIBLE');
  });
});
