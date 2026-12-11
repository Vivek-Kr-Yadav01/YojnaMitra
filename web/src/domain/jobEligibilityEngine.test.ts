import { describe, expect, it } from 'vitest';
import rawJobsFeed from '../../public/data/jobs.json';
import { createEmptyExtractedProfile, type ExtractedProfilePayload } from './profileContract';
import {
  computeAgeOnDate,
  evaluateJobEligibility,
  isVerifiedOfficialDomain
} from './jobEligibilityEngine';
import type { JobFeedEnvelope, JobPosting } from './jobTypes';

function makeProfile(
  mutate?: (p: ExtractedProfilePayload) => void
): ExtractedProfilePayload {
  const base = createEmptyExtractedProfile('en');
  base.personal_basics.full_name = 'Test Citizen';
  base.personal_basics.date_of_birth = '1997-01-15';
  base.personal_basics.gender = 'male';
  base.personal_basics.marital_status = 'unmarried';
  base.personal_basics.nationality = 'indian';
  base.category_and_social_status.caste = 'general';
  base.location.state = 'Uttar Pradesh';
  base.location.district = 'Lucknow';
  base.location.area_type = 'urban';
  base.location.domicile_same_as_current = true;
  base.location.domicile_state = 'Uttar Pradesh';
  base.education.highest_qualification = 'graduate';
  base.education.stream_or_subject = 'B.Tech CSE';
  base.education.score_mode = 'percentage';
  base.education.percentage = 72;
  base.employment_and_income.employment_status = 'unemployed';
  base.employment_and_income.annual_family_income_inr = 240000;
  base.consent_accepted = true;
  if (mutate) mutate(base);
  return base;
}

function makeJob(mutate?: (j: JobPosting) => void): JobPosting {
  const job: JobPosting = {
    id: 'test_central_officer_2027',
    notification_number: '01/2027',
    title: { en: 'Central Officer Exam 2027', hi: 'केंद्रीय अधिकारी परीक्षा 2027' },
    organisation: 'Test Commission',
    department: 'DoPT',
    source_site: 'ssc.gov.in',
    source_type: 'official',
    post_type: 'government',
    level: 'central',
    vacancies: 100,
    job_location_states: ['all_india'],
    notification_date: '2026-12-01',
    application_start: '2026-12-05',
    last_date: '2027-02-20',
    exam_date: '2027-05-10',
    application_mode: 'online',
    application_fee: { general: 100, ews: 100, obc: 100, sc: 0, st: 0, pwd: 0, female: 0 },
    salary_or_pay_level: { text_en: 'Pay Level 7' },
    official_notification_url: 'https://ssc.gov.in/notice.pdf',
    official_apply_url: 'https://ssc.gov.in/apply',
    source_page_url: 'https://ssc.gov.in',
    last_verified_at: '2026-12-12T00:00:00+05:30',
    status: 'open',
    eligibility: {
      age: {
        min_age: 20,
        max_age: 30,
        age_as_on_date: '2027-08-01',
        relaxations: {
          obc_ncl: 3,
          sc: 5,
          st: 5,
          ews: 0,
          pwd: { default: 10 },
          ex_serviceman: 5,
          widow_divorced_women: 5
        }
      },
      qualification: {
        minimum_level: 'graduate',
        allowed_streams: [],
        minimum_percentage: null,
        cgpa_conversion_formula: null,
        required_certifications: [],
        final_year_allowed: true
      },
      gender: 'any',
      marital_status_allowed: [],
      nationality_allowed: ['indian'],
      domicile_state_required: null,
      domicile_required_for_category_relaxation: false,
      area_type_required: null,
      physical_standards: null,
      attempts_limit: null,
      languages_required: [],
      local_language_required: false,
      eligibility_confidence: 'structured'
    }
  };
  if (mutate) mutate(job);
  return job;
}

describe('isVerifiedOfficialDomain', () => {
  it('accepts .gov.in, .nic.in and statutory domains while blocking aggregators/spoofs', () => {
    expect(isVerifiedOfficialDomain('https://upsc.gov.in/examinations')).toBe(true);
    expect(isVerifiedOfficialDomain('https://upsconline.nic.in')).toBe(true);
    expect(isVerifiedOfficialDomain('https://www.ibps.in/index.php/crp-po')).toBe(true);
    expect(isVerifiedOfficialDomain('https://sbi.co.in/web/careers')).toBe(true);
    expect(isVerifiedOfficialDomain('https://agnipathvayu.cdac.in')).toBe(true);
    expect(isVerifiedOfficialDomain('https://nta.ac.in')).toBe(true);

    expect(isVerifiedOfficialDomain('https://sarkariresult.com/upsc')).toBe(false);
    expect(isVerifiedOfficialDomain('https://www.freejobalert.com')).toBe(false);
    expect(isVerifiedOfficialDomain('https://upsc.gov.in.evil-mirror.com')).toBe(false);
    expect(isVerifiedOfficialDomain('javascript:alert(1)')).toBe(false);
  });
});

describe('evaluateJobEligibility', () => {
  it('computes age on job age_as_on_date rather than today', () => {
    // Born 1997-06-15 -> on 2026-12-12 age is 29, on 2027-08-01 age is 30;
    // Born 1996-06-15 -> on 2026-12-12 age is 30 (would look eligible if checked today!), on 2027-08-01 age is 31 (>30)!
    const profile = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1996-06-15';
    });
    const res = evaluateJobEligibility(profile, makeJob(), 'en', new Date('2026-12-12T00:00:00Z'));
    expect(computeAgeOnDate('1996-06-15', '2027-08-01')).toBe(31);
    expect(res.computedAgeOnCutoff).toBe(31);
    expect(res.status).toBe('not_eligible');
    expect(res.failedRules[0]).toContain('Exceeds max age limit');
  });

  it('stacks PwD and Ex-Serviceman relaxations with SC/ST/OBC, but does not stack widow with SC', () => {
    // Base 30 + SC 5 + PwD 10 = 45. Age on 2027-08-01 = 44 (born 1983-01-01) -> eligible!
    const scPwdProfile = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1983-01-01';
      p.personal_basics.has_disability = true;
      p.personal_basics.disability_type = 'locomotor';
      p.personal_basics.disability_percentage = 50;
      p.personal_basics.benchmark_disability_40_plus = true;
      p.category_and_social_status.caste = 'sc';
    });
    const res1 = evaluateJobEligibility(scPwdProfile, makeJob(), 'en');
    expect(res1.effectiveMaxAge).toBe(45);
    expect(res1.status).toBe('eligible');

    // PwD below 40% benchmark -> NO PwD relaxation (only SC +5 => max 35)
    const lowPwdProfile = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1983-01-01';
      p.personal_basics.has_disability = true;
      p.personal_basics.disability_type = 'locomotor';
      p.personal_basics.disability_percentage = 30;
      p.personal_basics.benchmark_disability_40_plus = false;
      p.category_and_social_status.caste = 'sc';
    });
    const resLowPwd = evaluateJobEligibility(lowPwdProfile, makeJob(), 'en');
    expect(resLowPwd.effectiveMaxAge).toBe(35);
    expect(resLowPwd.status).toBe('not_eligible');

    // OBC-NCL (3) + Ex-Serviceman (5) = +8 => 38
    const obcEsmProfile = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1989-07-01'; // age 38 on 2027-08-01
      p.category_and_social_status.caste = 'obc';
      p.category_and_social_status.obc_list = 'central';
      p.category_and_social_status.obc_creamy_layer = false;
      p.category_and_social_status.special_statuses = ['ex_serviceman'];
    });
    const resEsm = evaluateJobEligibility(obcEsmProfile, makeJob(), 'en');
    expect(resEsm.effectiveMaxAge).toBe(38);
    expect(resEsm.status).toBe('eligible');

    // SC (5) + Widow (5) -> does NOT stack => Math.max(5, 5) = 5 => effectiveMaxAge 35 (age 36 fails!)
    const scWidowProfile = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1991-01-01'; // age 36 on 2027-08-01
      p.personal_basics.gender = 'female';
      p.personal_basics.marital_status = 'widowed';
      p.category_and_social_status.caste = 'sc';
      p.category_and_social_status.special_statuses = ['widow'];
    });
    const resWidow = evaluateJobEligibility(scWidowProfile, makeJob(), 'en');
    expect(resWidow.effectiveMaxAge).toBe(35);
    expect(resWidow.status).toBe('not_eligible');
  });

  it('enforces OBC creamy layer and Central-list vs State-domicile rules', () => {
    // OBC Creamy layer -> no age relaxation (age 32 > 30)
    const creamy = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1995-01-01'; // age 32
      p.category_and_social_status.caste = 'obc';
      p.category_and_social_status.obc_list = 'central';
      p.category_and_social_status.obc_creamy_layer = true;
    });
    expect(evaluateJobEligibility(creamy, makeJob(), 'en').status).toBe('not_eligible');

    // State-only OBC on Central job -> treated as General (age 32 > 30)
    const stateListOnly = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1995-01-01';
      p.category_and_social_status.caste = 'obc';
      p.category_and_social_status.obc_list = 'state';
      p.category_and_social_status.obc_creamy_layer = false;
    });
    const resCentral = evaluateJobEligibility(stateListOnly, makeJob(), 'en');
    expect(resCentral.status).toBe('not_eligible');
    expect(resCentral.failedRules[0]).toContain('State-only OBC');

    // Same State OBC on matching State job -> gets OBC relaxation!
    const upStateJob = makeJob((j) => {
      j.level = 'state';
      j.job_location_states = ['Uttar Pradesh'];
      j.eligibility.domicile_required_for_category_relaxation = true;
    });
    expect(evaluateJobEligibility(stateListOnly, upStateJob, 'en').status).toBe('eligible');

    // State OBC with Bihar domicile on UP State job -> no relaxation
    const biharProfile = makeProfile((p) => {
      p.personal_basics.date_of_birth = '1995-01-01';
      p.location.state = 'Bihar';
      p.location.domicile_state = 'Bihar';
      p.category_and_social_status.caste = 'obc';
      p.category_and_social_status.obc_list = 'state';
      p.category_and_social_status.obc_creamy_layer = false;
    });
    expect(evaluateJobEligibility(biharProfile, upStateJob, 'en').status).toBe('not_eligible');
  });

  it('handles CGPA with and without conversion formula and final-year students accurately', () => {
    const minPctJob = makeJob((j) => {
      j.eligibility.qualification!.minimum_percentage = 60;
      j.eligibility.qualification!.cgpa_conversion_formula = null;
    });
    const cgpaUser = makeProfile((p) => {
      p.education.score_mode = 'cgpa';
      p.education.percentage = null;
      p.education.cgpa = 7.2;
    });
    // Without conversion formula -> maybe
    const resNoFormula = evaluateJobEligibility(cgpaUser, minPctJob, 'en');
    expect(resNoFormula.status).toBe('maybe');
    expect(resNoFormula.missingFields.some((m) => m.field === 'education.percentage')).toBe(true);

    // With explicit formula (* 9.5 = 68.4%) -> eligible
    const withFormulaJob = makeJob((j) => {
      j.eligibility.qualification!.minimum_percentage = 60;
      j.eligibility.qualification!.cgpa_conversion_formula = { multiplier: 9.5, offset: 0 };
    });
    expect(evaluateJobEligibility(cgpaUser, withFormulaJob, 'en').status).toBe('eligible');

    // Currently studying 12th -> Final Year B.Tech on Graduate job with final_year_allowed=true
    const finalYearStudent = makeProfile((p) => {
      p.personal_basics.date_of_birth = '2004-01-01';
      p.education.highest_qualification = '12th';
      p.education.currently_studying = true;
      p.education.current_course = 'B.Tech CSE';
      p.education.current_study_year = '4th Year (Final)';
    });
    expect(evaluateJobEligibility(finalYearStudent, makeJob(), 'en').status).toBe('eligible');

    // Currently studying 2nd year B.Tech -> maybe
    const nonFinalStudent = makeProfile((p) => {
      p.personal_basics.date_of_birth = '2005-01-01';
      p.education.highest_qualification = '12th';
      p.education.currently_studying = true;
      p.education.current_course = 'B.Tech CSE';
      p.education.current_study_year = '2nd Year';
    });
    expect(evaluateJobEligibility(nonFinalStudent, makeJob(), 'en').status).toBe('maybe');
  });

  it('returns maybe when optional physical standards or attempts are missing, and evaluates when provided', () => {
    const policeJob = makeJob((j) => {
      j.post_type = 'police';
      j.eligibility.physical_standards = {
        min_height_cm_male: 168,
        min_height_cm_female: 152,
        min_chest_normal_cm_male: 79,
        min_chest_expanded_cm_male: 84,
        medical_standard_required: true
      };
    });
    const baseUser = makeProfile();
    const missingRes = evaluateJobEligibility(baseUser, policeJob, 'en');
    expect(missingRes.status).toBe('maybe');
    expect(missingRes.missingFields.every((f) => f.step === 'extras')).toBe(true);

    const fitUser = makeProfile((p) => {
      p.job_specific_extras.height_cm = 172;
      p.job_specific_extras.chest_normal_cm = 81;
      p.job_specific_extras.chest_expanded_cm = 86;
      p.job_specific_extras.physical_fitness_met = 'yes';
    });
    expect(evaluateJobEligibility(fitUser, policeJob, 'en').status).toBe('eligible');

    const shortUser = makeProfile((p) => {
      p.job_specific_extras.height_cm = 160;
      p.job_specific_extras.chest_normal_cm = 81;
      p.job_specific_extras.chest_expanded_cm = 86;
      p.job_specific_extras.physical_fitness_met = 'yes';
    });
    expect(evaluateJobEligibility(shortUser, policeJob, 'en').status).toBe('not_eligible');

    // Attempts limit check
    const upscLikeJob = makeJob((j) => {
      j.eligibility.attempts_limit = { exam_name: 'UPSC CSE', general: 6, obc: 9, sc: null, st: null };
    });
    expect(evaluateJobEligibility(makeProfile(), upscLikeJob, 'en').status).toBe('maybe');
    const exhaustedUser = makeProfile((p) => {
      p.job_specific_extras.attempts_used = 6;
    });
    expect(evaluateJobEligibility(exhaustedUser, upscLikeJob, 'en').status).toBe('not_eligible');
  });

  it('never guesses on needs_manual_review jobs', () => {
    const manualJob = makeJob((j) => {
      j.eligibility.eligibility_confidence = 'needs_manual_review';
    });
    const res = evaluateJobEligibility(makeProfile(), manualJob, 'hi');
    expect(res.status).toBe('manual_review');
    expect(res.matchedRules[0]).toContain('आधिकारिक अधिसूचना');
  });

  it('evaluates all seeded jobs in public/data/jobs.json cleanly in both EN and HI', () => {
    const feed = rawJobsFeed as JobFeedEnvelope;
    expect(feed.jobs.length).toBeGreaterThanOrEqual(24);

    const graduateUser = makeProfile((p) => {
      p.personal_basics.date_of_birth = '2001-05-10';
      p.job_specific_extras.attempts_used = 1;
      p.job_specific_extras.languages_known = ['hindi', 'english'];
      p.job_specific_extras.can_read_write_local_language = true;
    });
    const emptyUser = createEmptyExtractedProfile('en');

    for (const job of feed.jobs) {
      const evalGradEn = evaluateJobEligibility(graduateUser, job, 'en', new Date('2026-12-12T00:00:00Z'));
      const evalGradHi = evaluateJobEligibility(graduateUser, job, 'hi', new Date('2026-12-12T00:00:00Z'));
      const evalEmpty = evaluateJobEligibility(emptyUser, job, 'en', new Date('2026-12-12T00:00:00Z'));

      expect(['eligible', 'maybe', 'not_eligible', 'manual_review']).toContain(evalGradEn.status);
      expect(evalGradHi.status).toBe(evalGradEn.status);
      expect(evalGradEn.officialDomainVerified).toBe(true);
      expect(evalEmpty.status).not.toBe('eligible');
    }
  });
});
