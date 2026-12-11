import { describe, expect, it } from 'vitest';
import { allSeedOpportunities } from '../data/seedCatalog';
import { IndiaMasterData } from '../data/indiaMasterData';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';
import { evaluateEligibility } from './eligibilityEngine';
import {
  createEmptyExtractedProfile,
  extractedToLegacyUserProfile,
  formatIndianCurrency,
  migrateLegacyToExtracted,
  normalizeIndicDigits,
  parseIndicInt,
  parseIndicNumber
} from './profileContract';
import { createEmptyProfile } from './types';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

describe('ProfileContract v2 & Bilingual i18n', () => {
  it('en.json and hi.json have identical translation key coverage', () => {
    const enKeys = collectKeys(en as unknown as Record<string, unknown>).sort();
    const hiKeys = collectKeys(hi as unknown as Record<string, unknown>).sort();
    expect(hiKeys).toEqual(enKeys);
  });

  it('IndiaMasterData covers all 36 States and Union Territories with districts', () => {
    expect(IndiaMasterData.states.length).toBe(36);
    for (const st of IndiaMasterData.states) {
      expect(IndiaMasterData.districtsFor(st).length).toBeGreaterThan(0);
    }
  });

  it('parses Devanagari digits and formats INR in Indian grouping', () => {
    expect(normalizeIndicDigits('१,८०,०००')).toBe('180000');
    expect(parseIndicInt('२५')).toBe(25);
    expect(parseIndicNumber('७८.५')).toBe(78.5);
    expect(formatIndianCurrency(180_000, 'en')).toContain('1,80,000');
    expect(formatIndianCurrency(180_000, 'hi')).toContain('लाख');
  });

  it('migrates legacy UserProfile to 7-section contract and projects back cleanly', () => {
    const legacy = createEmptyProfile({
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
      occupation: 'Farmer',
      consentAccepted: true,
      onboardingCompleted: true
    });

    const extracted = migrateLegacyToExtracted(legacy);
    expect(extracted.personal_basics.gender).toBe('male');
    expect(extracted.category_and_social_status.caste).toBe('obc');
    expect(extracted.category_and_social_status.obc_list).toBe('central');
    expect(extracted.location.area_type).toBe('rural');
    expect(extracted.education.highest_qualification).toBe('10th');
    expect(extracted.employment_and_income.employment_status).toBe('farmer');
    expect(extracted.household.owns_house).toBe(true);
    expect(extracted.household.owns_pucca_house).toBe(false);
    expect(extracted.household.owns_land).toBe(true);
    expect(extracted.household.land_size).toBe(2.0);

    const projected = extractedToLegacyUserProfile(extracted, legacy);
    const pmKisan = allSeedOpportunities.find((o) => o.id === 'pm_kisan')!;
    const pmayG = allSeedOpportunities.find((o) => o.id === 'pmay_gramin')!;
    expect(evaluateEligibility(projected, pmKisan, new Date(2026, 11, 10)).status).toBe('ELIGIBLE');
    expect(evaluateEligibility(projected, pmayG, new Date(2026, 11, 10)).status).toBe('ELIGIBLE');
  });

  it('projects new 7-section codes including hectare conversion and stream normalization', () => {
    const payload = createEmptyExtractedProfile('hi');
    payload.personal_basics.date_of_birth = '2004-06-10';
    payload.personal_basics.gender = 'female';
    payload.category_and_social_status.caste = 'sc';
    payload.location.state = 'Uttar Pradesh';
    payload.location.district = 'Lucknow';
    payload.location.area_type = 'rural';
    payload.education.highest_qualification = 'graduate';
    payload.education.stream_or_subject = 'B.Tech CSE';
    payload.education.score_mode = 'cgpa';
    payload.education.cgpa = 8.5;
    payload.employment_and_income.employment_status = 'farmer';
    payload.employment_and_income.annual_family_income_inr = 150_000;
    payload.household.owns_land = true;
    payload.household.land_size = 1;
    payload.household.land_unit = 'hectare';
    payload.consent_accepted = true;

    const projected = extractedToLegacyUserProfile(payload);
    expect(projected.educationStream).toBe('Engineering');
    expect(projected.highestQualification).toBe('UG');
    expect(projected.landHoldingAcres).toBeCloseTo(2.47, 1);
    expect(projected.lastExamPercent).toBeCloseTo(80.8, 0);
  });
});
