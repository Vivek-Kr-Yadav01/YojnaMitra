import {
  computeAge,
  parseIsoDate,
  type EligibilityResult,
  type MatchedOpportunity,
  type MatchStatus,
  type Opportunity,
  type RuleNode,
  type RuleValue,
  type UserProfile
} from './types';

type EvalOutcome = 'PASS' | 'MISSING' | 'FAIL';

interface NodeEvaluation {
  outcome: EvalOutcome;
  reasonsEn: string[];
  reasonsHi: string[];
  missingFields: Set<string>;
  failedEn: string[];
  failedHi: string[];
}

export const all = (...rules: RuleNode[]): RuleNode => ({ kind: 'all', rules });
export const anyOf = (...rules: RuleNode[]): RuleNode => ({ kind: 'any', rules });
export const cond = (
  field: string,
  op: Extract<RuleNode, { kind: 'condition' }>['op'],
  value: RuleValue,
  labelEn = '',
  labelHi = ''
): RuleNode => ({ kind: 'condition', field, op, value, labelEn, labelHi });

export const vText = (value: string): RuleValue => ({ kind: 'text', value });
export const vNum = (value: number): RuleValue => ({ kind: 'number', value });
export const vBool = (value: boolean): RuleValue => ({ kind: 'bool', value });
export const vList = (...values: string[]): RuleValue => ({ kind: 'textList', values });
export const vRange = (min: number, max: number): RuleValue => ({ kind: 'range', min, max });

function dedupe(arr: string[]): string[] {
  return Array.from(new Set(arr));
}

export function formatInrEn(amount: number): string {
  if (amount >= 100_000) {
    const lakhs = amount / 100_000;
    const formatted = lakhs % 1 === 0 ? `${Math.trunc(lakhs)}` : lakhs.toFixed(1);
    return `₹${formatted} lakh`;
  }
  if (amount >= 1_000) {
    return `₹${Math.trunc(amount / 1_000)}k`;
  }
  return `₹${amount}`;
}

export function formatInrHi(amount: number): string {
  if (amount >= 100_000) {
    const lakhs = amount / 100_000;
    const formatted = lakhs % 1 === 0 ? `${Math.trunc(lakhs)}` : lakhs.toFixed(1);
    return `₹${formatted} लाख`;
  }
  if (amount >= 1_000) {
    return `₹${Math.trunc(amount / 1_000)} हज़ार`;
  }
  return `₹${amount}`;
}

export function fieldDisplayEn(field: string): string {
  switch (field) {
    case 'age':
      return 'Date of Birth / Age';
    case 'gender':
      return 'Gender';
    case 'state':
      return 'State';
    case 'district':
      return 'District';
    case 'area_type':
      return 'Rural / Urban Area';
    case 'category':
      return 'Social Category';
    case 'minority_status':
      return 'Minority Status';
    case 'has_disability':
      return 'Disability Status';
    case 'disability_percent':
      return 'Disability Percentage';
    case 'single_woman_or_widow':
      return 'Widow / Single Woman Status';
    case 'annual_income':
      return 'Annual Family Income';
    case 'bpl_card':
      return 'BPL / Ration Card Status';
    case 'ration_card_type':
      return 'Ration Card Type';
    case 'land_holding_acres':
      return 'Agricultural Land Holding';
    case 'house_ownership':
      return 'House Ownership';
    case 'highest_qualification':
      return 'Highest Qualification';
    case 'education_stream':
      return 'Education Stream';
    case 'last_exam_percent':
      return 'Last Exam Percentage';
    case 'currently_studying':
      return 'Currently Studying Status';
    case 'occupation':
      return 'Occupation';
    case 'pregnant_or_lactating':
      return 'Pregnant / Lactating Status';
    case 'girl_child_in_family':
      return 'Girl Child in Family';
    default: {
      const cleaned = field.replace(/_/g, ' ');
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
  }
}

export function fieldDisplayHi(field: string): string {
  switch (field) {
    case 'age':
      return 'जन्म तिथि / आयु';
    case 'gender':
      return 'लिंग';
    case 'state':
      return 'राज्य';
    case 'district':
      return 'ज़िला';
    case 'area_type':
      return 'ग्रामीण / शहरी क्षेत्र';
    case 'category':
      return 'सामाजिक श्रेणी';
    case 'minority_status':
      return 'अल्पसंख्यक स्थिति';
    case 'has_disability':
      return 'दिव्यांगता स्थिति';
    case 'disability_percent':
      return 'दिव्यांगता प्रतिशत';
    case 'single_woman_or_widow':
      return 'विधवा / एकल महिला स्थिति';
    case 'annual_income':
      return 'वार्षिक पारिवारिक आय';
    case 'bpl_card':
      return 'बीपीएल / राशन कार्ड';
    case 'ration_card_type':
      return 'राशन कार्ड प्रकार';
    case 'land_holding_acres':
      return 'कृषि भूमि (एकड़)';
    case 'house_ownership':
      return 'मकान की स्थिति';
    case 'highest_qualification':
      return 'उच्चतम शिक्षा';
    case 'education_stream':
      return 'शिक्षा विषय (स्ट्रीम)';
    case 'last_exam_percent':
      return 'पिछली परीक्षा के अंक (%)';
    case 'currently_studying':
      return 'वर्तमान में पढ़ाई';
    case 'occupation':
      return 'व्यवसाय';
    case 'pregnant_or_lactating':
      return 'गर्भवती / स्तनपान स्थिति';
    case 'girl_child_in_family':
      return 'परिवार में बालिका';
    default:
      return field;
  }
}

function extractField(
  profile: UserProfile,
  field: string,
  referenceDate: Date
): string | number | boolean | string[] | null {
  const nonEmpty = (s: string): string | null => (s.trim().length > 0 ? s : null);
  switch (field) {
    case 'age':
      return computeAge(profile.dobIso, referenceDate);
    case 'gender':
      return nonEmpty(profile.gender);
    case 'state':
      return nonEmpty(profile.state);
    case 'district':
      return nonEmpty(profile.district);
    case 'area_type':
      return nonEmpty(profile.areaType);
    case 'category':
      return nonEmpty(profile.category);
    case 'minority_status':
      return profile.minorityStatus;
    case 'religion':
      return nonEmpty(profile.religion);
    case 'has_disability':
      return profile.hasDisability;
    case 'disability_percent':
      return profile.disabilityPercent;
    case 'marital_status':
      return nonEmpty(profile.maritalStatus);
    case 'single_woman_or_widow':
      return profile.singleWomanOrWidow;
    case 'ex_serviceman':
      return profile.exServiceman;
    case 'orphan':
      return profile.orphan;
    case 'annual_income':
      return profile.annualIncome;
    case 'ration_card_type':
      return nonEmpty(profile.rationCardType);
    case 'bpl_card':
      return profile.bplCard;
    case 'land_holding_acres':
      return profile.landHoldingAcres;
    case 'house_ownership':
      return nonEmpty(profile.houseOwnership);
    case 'highest_qualification':
      return nonEmpty(profile.highestQualification);
    case 'education_stream':
      return nonEmpty(profile.educationStream);
    case 'last_exam_percent':
      return profile.lastExamPercent;
    case 'currently_studying':
      return profile.currentlyStudying;
    case 'institution_type':
      return nonEmpty(profile.institutionType);
    case 'hosteller':
      return profile.hosteller;
    case 'occupation':
      return nonEmpty(profile.occupation);
    case 'skills':
      return profile.skills.length > 0 ? profile.skills : null;
    case 'experience_years':
      return profile.experienceYears;
    case 'preferred_job_sector':
      return nonEmpty(profile.preferredJobSector);
    case 'pregnant_or_lactating':
      return profile.pregnantOrLactating;
    case 'girl_child_in_family':
      return profile.girlChildInFamily;
    case 'senior_citizen_in_family':
      return profile.seniorCitizenInFamily;
    default:
      return null;
  }
}

function matchesEquals(actual: unknown, expected: RuleValue): boolean {
  if (expected.kind === 'bool') return typeof actual === 'boolean' && actual === expected.value;
  if (expected.kind === 'number') return typeof actual === 'number' && actual === expected.value;
  if (expected.kind === 'text') {
    return String(actual).toLowerCase() === expected.value.toLowerCase();
  }
  return false;
}

function matchesIn(actual: unknown, expected: RuleValue): boolean {
  if (expected.kind !== 'textList') return false;
  if (expected.values.some((v) => v.toLowerCase() === 'all')) return true;
  if (Array.isArray(actual)) {
    return actual.some((elem) =>
      expected.values.some((v) => v.toLowerCase() === String(elem).toLowerCase())
    );
  }
  return expected.values.some((v) => v.toLowerCase() === String(actual).toLowerCase());
}

function matchesMin(actual: unknown, expected: RuleValue): boolean {
  if (typeof actual !== 'number' || expected.kind !== 'number') return false;
  return actual >= expected.value;
}

function matchesMax(actual: unknown, expected: RuleValue): boolean {
  if (typeof actual !== 'number' || expected.kind !== 'number') return false;
  return actual <= expected.value;
}

function matchesBetween(actual: unknown, expected: RuleValue): boolean {
  if (typeof actual !== 'number' || expected.kind !== 'range') return false;
  return actual >= expected.min && actual <= expected.max;
}

function buildPassReasonEn(
  c: Extract<RuleNode, { kind: 'condition' }>,
  actual: string | number | boolean | string[]
): string {
  if (c.labelEn && c.labelEn.trim().length > 0) return c.labelEn;
  switch (c.field) {
    case 'annual_income': {
      const maxVal = c.value.kind === 'number' ? Math.trunc(c.value.value) : 0;
      const actVal = typeof actual === 'number' ? Math.trunc(actual) : 0;
      return `Your family income (${formatInrEn(actVal)}) is within the ${formatInrEn(maxVal)} limit`;
    }
    case 'age':
      if (c.value.kind === 'range') {
        return `Your age (${actual} yrs) is within ${Math.trunc(c.value.min)}–${Math.trunc(c.value.max)} yrs`;
      }
      if (c.value.kind === 'number') {
        return c.op === 'min'
          ? `Your age (${actual} yrs) meets the minimum ${Math.trunc(c.value.value)} yrs requirement`
          : `Your age (${actual} yrs) is under the ${Math.trunc(c.value.value)} yrs age limit`;
      }
      return `Age requirement met (${actual} yrs)`;
    case 'category':
      return `Your social category (${actual}) qualifies`;
    case 'highest_qualification':
      return `Your qualification (${actual}) matches eligibility`;
    case 'occupation':
      return `Your occupation (${actual}) is eligible`;
    case 'state':
      return `Available in your state (${actual})`;
    case 'gender':
      return `Matches gender criteria (${actual})`;
    case 'currently_studying':
      return 'Matches active student status';
    case 'bpl_card':
      return 'Eligible under BPL / low-income household criteria';
    case 'land_holding_acres':
      return `Land holding (${actual} acres) meets scheme limit`;
    case 'has_disability':
      return 'Eligible under Persons with Disabilities (Divyangjan) criteria';
    case 'disability_percent':
      return `Disability percentage (${actual}%) meets minimum benchmark`;
    case 'minority_status':
      return 'Matches notified minority community criteria';
    case 'single_woman_or_widow':
      return 'Eligible under widow / single woman support criteria';
    case 'pregnant_or_lactating':
      return 'Eligible under maternal welfare criteria';
    case 'girl_child_in_family':
      return 'Eligible for girl child family benefit';
    case 'last_exam_percent':
      return `Academic score (${actual}%) meets the minimum cutoff`;
    case 'house_ownership':
      return `Housing status (${actual}) qualifies for assistance`;
    default:
      return `${fieldDisplayEn(c.field)} matches (${actual})`;
  }
}

function buildPassReasonHi(
  c: Extract<RuleNode, { kind: 'condition' }>,
  actual: string | number | boolean | string[]
): string {
  if (c.labelHi && c.labelHi.trim().length > 0) return c.labelHi;
  switch (c.field) {
    case 'annual_income': {
      const maxVal = c.value.kind === 'number' ? Math.trunc(c.value.value) : 0;
      const actVal = typeof actual === 'number' ? Math.trunc(actual) : 0;
      return `आपकी पारिवारिक आय (${formatInrHi(actVal)}) ${formatInrHi(maxVal)} की सीमा के भीतर है`;
    }
    case 'age':
      if (c.value.kind === 'range') {
        return `आपकी आयु (${actual} वर्ष) ${Math.trunc(c.value.min)}–${Math.trunc(c.value.max)} वर्ष की सीमा में है`;
      }
      if (c.value.kind === 'number') {
        return c.op === 'min'
          ? `आपकी आयु (${actual} वर्ष) न्यूनतम ${Math.trunc(c.value.value)} वर्ष की शर्त पूरी करती है`
          : `आपकी आयु (${actual} वर्ष) अधिकतम ${Math.trunc(c.value.value)} वर्ष से कम है`;
      }
      return `आयु पात्रता पूरी है (${actual} वर्ष)`;
    case 'category':
      return `आपकी श्रेणी (${actual}) इस योजना के लिए पात्र है`;
    case 'highest_qualification':
      return `आपकी शैक्षणिक योग्यता (${actual}) उपयुक्त है`;
    case 'occupation':
      return `आपका व्यवसाय (${actual}) पात्र है`;
    case 'state':
      return `आपके राज्य (${actual}) में उपलब्ध है`;
    case 'gender':
      return `लिंग मानदंड (${actual}) पूरा होता है`;
    case 'currently_studying':
      return 'वर्तमान छात्र स्थिति पात्र है';
    case 'bpl_card':
      return 'बीपीएल / कम आय परिवार मानदंड पूरा होता है';
    case 'land_holding_acres':
      return `भूमि धारण (${actual} एकड़) योजना सीमा में है`;
    case 'has_disability':
      return 'दिव्यांगजन मानदंड के अंतर्गत पात्र';
    case 'disability_percent':
      return `दिव्यांगता प्रतिशत (${actual}%) न्यूनतम सीमा से अधिक है`;
    case 'minority_status':
      return 'अल्पसंख्यक समुदाय मानदंड पूरा होता है';
    case 'single_woman_or_widow':
      return 'विधवा / एकल महिला सहायता के लिए पात्र';
    case 'pregnant_or_lactating':
      return 'मातृत्व सहायता मानदंड के अंतर्गत पात्र';
    case 'girl_child_in_family':
      return 'बालिका कल्याण योजना के लिए पात्र';
    case 'last_exam_percent':
      return `अंक (${actual}%) न्यूनतम प्रतिशत मानदंड पूरे करते हैं`;
    case 'house_ownership':
      return `आवास स्थिति (${actual}) सहायता के लिए पात्र है`;
    default:
      return `${fieldDisplayHi(c.field)} मानदंड पूरा है`;
  }
}

function buildFailReasonEn(
  c: Extract<RuleNode, { kind: 'condition' }>,
  actual: string | number | boolean | string[]
): string {
  switch (c.field) {
    case 'annual_income': {
      const maxVal = c.value.kind === 'number' ? Math.trunc(c.value.value) : 0;
      const actVal = typeof actual === 'number' ? Math.trunc(actual) : 0;
      return `Family income (${formatInrEn(actVal)}) exceeds the ${formatInrEn(maxVal)} limit`;
    }
    case 'age':
      if (c.value.kind === 'range') {
        return `Age (${actual} yrs) must be between ${Math.trunc(c.value.min)} and ${Math.trunc(c.value.max)} yrs`;
      }
      if (c.value.kind === 'number') {
        return c.op === 'min'
          ? `Minimum age required is ${Math.trunc(c.value.value)} yrs (your age: ${actual} yrs)`
          : `Maximum age allowed is ${Math.trunc(c.value.value)} yrs (your age: ${actual} yrs)`;
      }
      return 'Age requirement not met';
    case 'category': {
      const allowed =
        c.value.kind === 'textList'
          ? c.value.values.join('/')
          : c.value.kind === 'text'
          ? c.value.value
          : '';
      return `Requires category: ${allowed} (yours: ${actual})`;
    }
    case 'state': {
      const allowed =
        c.value.kind === 'textList'
          ? c.value.values.join(', ')
          : c.value.kind === 'text'
          ? c.value.value
          : '';
      return `Restricted to ${allowed} (yours: ${actual})`;
    }
    case 'gender':
      return `Gender requirement does not match (${actual})`;
    case 'highest_qualification': {
      const allowed =
        c.value.kind === 'textList'
          ? c.value.values.join('/')
          : c.value.kind === 'text'
          ? c.value.value
          : '';
      return `Requires qualification: ${allowed} (yours: ${actual})`;
    }
    case 'occupation': {
      const allowed =
        c.value.kind === 'textList'
          ? c.value.values.join('/')
          : c.value.kind === 'text'
          ? c.value.value
          : '';
      return `For ${allowed} (yours: ${actual})`;
    }
    case 'currently_studying':
      return 'Requires currently studying status';
    case 'has_disability':
      return 'Reserved for Persons with Disabilities';
    case 'minority_status':
      return 'Reserved for notified minority communities';
    case 'single_woman_or_widow':
      return 'Reserved for widows / single women';
    case 'pregnant_or_lactating':
      return 'For pregnant or lactating women';
    case 'girl_child_in_family':
      return 'Requires a girl child in the family';
    case 'bpl_card':
      return 'Requires BPL / Antyodaya card';
    case 'house_ownership':
      return 'Requires kutcha or no pucca house';
    case 'last_exam_percent': {
      const minP = c.value.kind === 'number' ? Math.trunc(c.value.value) : 0;
      return `Requires at least ${minP}% in last exam (yours: ${actual}%)`;
    }
    default:
      return `${fieldDisplayEn(c.field)} criteria not met`;
  }
}

function buildFailReasonHi(
  c: Extract<RuleNode, { kind: 'condition' }>,
  actual: string | number | boolean | string[]
): string {
  switch (c.field) {
    case 'annual_income': {
      const maxVal = c.value.kind === 'number' ? Math.trunc(c.value.value) : 0;
      const actVal = typeof actual === 'number' ? Math.trunc(actual) : 0;
      return `पारिवारिक आय (${formatInrHi(actVal)}) ${formatInrHi(maxVal)} की सीमा से अधिक है`;
    }
    case 'age':
      if (c.value.kind === 'range') {
        return `आयु (${actual} वर्ष) ${Math.trunc(c.value.min)} से ${Math.trunc(c.value.max)} वर्ष के बीच होनी चाहिए`;
      }
      if (c.value.kind === 'number') {
        return c.op === 'min'
          ? `न्यूनतम आयु ${Math.trunc(c.value.value)} वर्ष आवश्यक है (आपकी आयु: ${actual} वर्ष)`
          : `अधिकतम आयु ${Math.trunc(c.value.value)} वर्ष है (आपकी आयु: ${actual} वर्ष)`;
      }
      return 'आयु सीमा पूरी नहीं होती';
    case 'category': {
      const allowed = c.value.kind === 'textList' ? c.value.values.join('/') : '';
      return `आवश्यक श्रेणी: ${allowed} (आपकी श्रेणी: ${actual})`;
    }
    case 'state': {
      const allowed = c.value.kind === 'textList' ? c.value.values.join(', ') : '';
      return `केवल ${allowed} के निवासियों के लिए (आपका राज्य: ${actual})`;
    }
    case 'gender':
      return `लिंग मानदंड मेल नहीं खाता (${actual})`;
    case 'highest_qualification':
      return `शैक्षणिक योग्यता मानदंड पूरा नहीं होता (${actual})`;
    case 'occupation':
      return `व्यवसाय मानदंड मेल नहीं खाता (${actual})`;
    case 'currently_studying':
      return 'वर्तमान में अध्ययनरत छात्र होना आवश्यक है';
    case 'has_disability':
      return 'दिव्यांगजन आवेदकों के लिए आरक्षित';
    case 'minority_status':
      return 'अल्पसंख्यक समुदायों के लिए आरक्षित';
    case 'single_woman_or_widow':
      return 'विधवा / एकल महिलाओं के लिए आरक्षित';
    case 'pregnant_or_lactating':
      return 'गर्भवती या स्तनपान कराने वाली माताओं के लिए';
    case 'girl_child_in_family':
      return 'परिवार में बालिका होना आवश्यक है';
    case 'bpl_card':
      return 'बीपीएल / अंत्योदय राशन कार्ड आवश्यक है';
    case 'house_ownership':
      return 'कच्चा मकान या पक्का घर न होना आवश्यक है';
    case 'last_exam_percent':
      return `पिछली परीक्षा में न्यूनतम अंक पूरे नहीं होते (${actual}%)`;
    default:
      return `${fieldDisplayHi(c.field)} मानदंड पूरा नहीं होता`;
  }
}

function evaluateCondition(
  profile: UserProfile,
  c: Extract<RuleNode, { kind: 'condition' }>,
  referenceDate: Date
): NodeEvaluation {
  const rawValue = extractField(profile, c.field, referenceDate);

  if (
    c.field === 'state' &&
    c.op === 'in' &&
    c.value.kind === 'textList' &&
    c.value.values.some((v) => v.toLowerCase() === 'all')
  ) {
    return {
      outcome: 'PASS',
      reasonsEn: ['Open to residents across All India'],
      reasonsHi: ['पूरे भारत के निवासियों के लिए खुला है'],
      missingFields: new Set(),
      failedEn: [],
      failedHi: []
    };
  }

  if (c.op === 'exists') {
    const expected = c.value.kind === 'bool' ? c.value.value : true;
    const exists =
      rawValue !== null &&
      (typeof rawValue !== 'string' || rawValue.trim().length > 0) &&
      (!Array.isArray(rawValue) || rawValue.length > 0);
    if (exists === expected) {
      return {
        outcome: 'PASS',
        reasonsEn: [c.labelEn?.trim() ? c.labelEn : `${fieldDisplayEn(c.field)} provided`],
        reasonsHi: [c.labelHi?.trim() ? c.labelHi : `${fieldDisplayHi(c.field)} उपलब्ध है`],
        missingFields: new Set(),
        failedEn: [],
        failedHi: []
      };
    }
    return {
      outcome: 'MISSING',
      reasonsEn: [],
      reasonsHi: [],
      missingFields: new Set([c.field]),
      failedEn: [],
      failedHi: []
    };
  }

  if (rawValue === null || (typeof rawValue === 'string' && rawValue.trim().length === 0)) {
    return {
      outcome: 'MISSING',
      reasonsEn: [],
      reasonsHi: [],
      missingFields: new Set([c.field]),
      failedEn: [],
      failedHi: []
    };
  }

  let passed = false;
  switch (c.op) {
    case 'equals':
      passed = matchesEquals(rawValue, c.value);
      break;
    case 'in':
      passed = matchesIn(rawValue, c.value);
      break;
    case 'not_in':
      passed = !matchesIn(rawValue, c.value);
      break;
    case 'min':
      passed = matchesMin(rawValue, c.value);
      break;
    case 'max':
      passed = matchesMax(rawValue, c.value);
      break;
    case 'between':
      passed = matchesBetween(rawValue, c.value);
      break;
  }

  if (passed) {
    return {
      outcome: 'PASS',
      reasonsEn: [buildPassReasonEn(c, rawValue)],
      reasonsHi: [buildPassReasonHi(c, rawValue)],
      missingFields: new Set(),
      failedEn: [],
      failedHi: []
    };
  }
  return {
    outcome: 'FAIL',
    reasonsEn: [],
    reasonsHi: [],
    missingFields: new Set(),
    failedEn: [buildFailReasonEn(c, rawValue)],
    failedHi: [buildFailReasonHi(c, rawValue)]
  };
}

function evaluateNode(
  profile: UserProfile,
  node: RuleNode,
  referenceDate: Date
): NodeEvaluation {
  if (node.kind === 'all') {
    if (node.rules.length === 0) {
      return {
        outcome: 'PASS',
        reasonsEn: [],
        reasonsHi: [],
        missingFields: new Set(),
        failedEn: [],
        failedHi: []
      };
    }
    const results = node.rules.map((r) => evaluateNode(profile, r, referenceDate));
    const outcome: EvalOutcome = results.some((r) => r.outcome === 'FAIL')
      ? 'FAIL'
      : results.some((r) => r.outcome === 'MISSING')
      ? 'MISSING'
      : 'PASS';

    const missing = new Set<string>();
    results.forEach((r) => r.missingFields.forEach((f) => missing.add(f)));

    return {
      outcome,
      reasonsEn: results.flatMap((r) => r.reasonsEn),
      reasonsHi: results.flatMap((r) => r.reasonsHi),
      missingFields: missing,
      failedEn: results.flatMap((r) => r.failedEn),
      failedHi: results.flatMap((r) => r.failedHi)
    };
  }

  if (node.kind === 'any') {
    if (node.rules.length === 0) {
      return {
        outcome: 'PASS',
        reasonsEn: [],
        reasonsHi: [],
        missingFields: new Set(),
        failedEn: [],
        failedHi: []
      };
    }
    const results = node.rules.map((r) => evaluateNode(profile, r, referenceDate));
    const passed = results.find((r) => r.outcome === 'PASS');
    if (passed) {
      return {
        outcome: 'PASS',
        reasonsEn: passed.reasonsEn,
        reasonsHi: passed.reasonsHi,
        missingFields: new Set(),
        failedEn: [],
        failedHi: []
      };
    }
    if (results.some((r) => r.outcome === 'MISSING')) {
      const missing = new Set<string>();
      results.forEach((r) => r.missingFields.forEach((f) => missing.add(f)));
      return {
        outcome: 'MISSING',
        reasonsEn: results.flatMap((r) => r.reasonsEn),
        reasonsHi: results.flatMap((r) => r.reasonsHi),
        missingFields: missing,
        failedEn: [],
        failedHi: []
      };
    }
    return {
      outcome: 'FAIL',
      reasonsEn: [],
      reasonsHi: [],
      missingFields: new Set(),
      failedEn: results.flatMap((r) => r.failedEn),
      failedHi: results.flatMap((r) => r.failedHi)
    };
  }

  return evaluateCondition(profile, node, referenceDate);
}

export function computeDaysUntilDeadline(
  deadlineIso: string | null | undefined,
  referenceDate: Date = new Date()
): number | null {
  if (!deadlineIso || !deadlineIso.trim()) return null;
  const deadline = parseIsoDate(deadlineIso);
  if (!deadline) return null;
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((deadline.getTime() - ref.getTime()) / msPerDay);
}

export function evaluateEligibility(
  profile: UserProfile,
  opportunity: Opportunity,
  referenceDate: Date = new Date()
): EligibilityResult {
  const evalRes = evaluateNode(profile, opportunity.rules, referenceDate);
  const status: MatchStatus =
    evalRes.outcome === 'PASS'
      ? 'ELIGIBLE'
      : evalRes.outcome === 'MISSING'
      ? 'POSSIBLY_ELIGIBLE'
      : 'NOT_ELIGIBLE';

  return {
    opportunityId: opportunity.id,
    status,
    reasonsEn: dedupe(evalRes.reasonsEn),
    reasonsHi: dedupe(evalRes.reasonsHi),
    missingFields: Array.from(evalRes.missingFields),
    failedReasonsEn: dedupe(evalRes.failedEn),
    failedReasonsHi: dedupe(evalRes.failedHi)
  };
}

function statusRank(status: MatchStatus): number {
  switch (status) {
    case 'ELIGIBLE':
      return 0;
    case 'POSSIBLY_ELIGIBLE':
      return 1;
    case 'NOT_ELIGIBLE':
      return 2;
  }
}

export function matchAndRank(
  profile: UserProfile,
  opportunities: Opportunity[],
  referenceDate: Date = new Date()
): MatchedOpportunity[] {
  return opportunities
    .map((opp) => ({
      opportunity: opp,
      result: evaluateEligibility(profile, opp, referenceDate),
      daysUntilDeadline: computeDaysUntilDeadline(opp.deadlineIso, referenceDate)
    }))
    .sort((a, b) => {
      const rankDiff = statusRank(a.result.status) - statusRank(b.result.status);
      if (rankDiff !== 0) return rankDiff;

      const dA =
        a.daysUntilDeadline !== null && a.daysUntilDeadline >= 0
          ? a.daysUntilDeadline
          : Number.MAX_SAFE_INTEGER;
      const dB =
        b.daysUntilDeadline !== null && b.daysUntilDeadline >= 0
          ? b.daysUntilDeadline
          : Number.MAX_SAFE_INTEGER;
      if (dA !== dB) return dA - dB;

      const benDiff = b.opportunity.benefitAmountNumeric - a.opportunity.benefitAmountNumeric;
      if (benDiff !== 0) return benDiff;

      return b.opportunity.popularityScore - a.opportunity.popularityScore;
    });
}
