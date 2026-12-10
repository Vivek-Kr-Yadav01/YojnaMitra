import { fieldDisplayEn, fieldDisplayHi } from './eligibilityEngine';
import {
  localizedBenefitAmount,
  localizedBenefits,
  localizedOfflineInfo,
  localizedProvider,
  localizedSummary,
  localizedTitle,
  type AppLanguage,
  type MatchedOpportunity,
  type Opportunity
} from './types';

export function buildLocalSimplifiedExplanation(
  opp: Opportunity,
  lang: AppLanguage
): string {
  const docs = opp.requiredDocuments
    .map((d) => (lang === 'hi' ? d.nameHi : d.nameEn))
    .join(', ');
  const offline = localizedOfflineInfo(opp, lang);

  if (lang === 'hi') {
    return [
      `1. यह क्या है: ${opp.titleHi} (${opp.providerHi}) — ${opp.summaryHi}`,
      `2. कितना लाभ मिलता है: ${opp.benefitAmountTextHi} — ${opp.benefitsHi}`,
      `3. मुख्य दस्तावेज़: ${docs || 'आधिकारिक पोर्टल पर सूची देखें'}`,
      `4. आवेदन कहाँ करें: केवल आधिकारिक पोर्टल ${opp.officialUrl} पर आवेदन करें।${offline ? ` ऑफ़लाइन सहायता: ${offline}` : ''}`
    ].join('\n\n');
  }

  return [
    `1. What it is: ${opp.titleEn} (${opp.providerEn}) — ${opp.summaryEn}`,
    `2. Key benefit: ${opp.benefitAmountTextEn} — ${opp.benefitsEn}`,
    `3. Main documents needed: ${docs || 'Check official portal checklist'}`,
    `4. Where to apply: Apply ONLY on the official portal ${opp.officialUrl}.${offline ? ` Offline desk: ${offline}` : ''}`
  ].join('\n\n');
}

export function buildLocalMitraAnswer(
  question: string,
  lang: AppLanguage,
  focused: MatchedOpportunity | null,
  allMatches: MatchedOpportunity[]
): string {
  const q = question.toLowerCase();

  // Safety guard: never ask for Aadhaar/OTP/bank details
  if (/(aadhaar|otp|bank account|pin|upi|cvv|password)/i.test(q) && /share|enter|give|दें|डालें/i.test(q)) {
    return lang === 'hi'
      ? 'सुरक्षा सूचना (DPDP Act 2023): योजनामित्र में कभी भी अपना आधार नंबर, OTP, पिन या बैंक खाता विवरण न डालें। आवेदन केवल आधिकारिक सरकारी पोर्टल पर ही करें।'
      : 'Privacy Alert (DPDP Act 2023): Never share or enter your Aadhaar number, OTP, PIN, or bank account details inside YojanaMitra. Always enter sensitive KYC details only on official government portals.';
  }

  // Try matching a specific scheme mentioned in the question, or use focused opportunity
  const target: MatchedOpportunity | undefined =
    focused ??
    allMatches.find((m) => {
      const o = m.opportunity;
      return (
        q.includes(o.id.replace(/_/g, ' ')) ||
        q.includes(o.slug.replace(/-/g, ' ')) ||
        o.titleEn
          .toLowerCase()
          .split(/[\s\-()]+/)
          .some((tok) => tok.length >= 4 && q.includes(tok))
      );
    }) ??
    allMatches.find((m) => m.result.status === 'ELIGIBLE') ??
    allMatches[0];

  if (!target) {
    return lang === 'hi'
      ? 'हमारे सत्यापित डेटा के आधार पर मुझे पक्का पता नहीं है। कृपया सीधे आधिकारिक पोर्टल देखें।'
      : "I'm not sure based on our verified data. Please check the official portal directly.";
  }

  const opp = target.opportunity;
  const title = localizedTitle(opp, lang);
  const statusLabel =
    target.result.status === 'ELIGIBLE'
      ? lang === 'hi'
        ? 'पात्र हैं (Eligible)'
        : 'Eligible'
      : target.result.status === 'POSSIBLY_ELIGIBLE'
      ? lang === 'hi'
        ? 'संभावित पात्र (Possibly Eligible)'
        : 'Possibly Eligible'
      : lang === 'hi'
      ? 'अपात्र (Not Eligible)'
      : 'Not Eligible';

  // Documents question
  if (/(document|doc|paper|certificate|दस्तावेज़|कागज|प्रमाण)/i.test(q)) {
    const docLines = opp.requiredDocuments
      .map((d) =>
        lang === 'hi'
          ? `• ${d.nameHi}: ${d.howToGetHi}${d.howToGetUrl ? ` (${d.howToGetUrl})` : ''}`
          : `• ${d.nameEn}: ${d.howToGetEn}${d.howToGetUrl ? ` (${d.howToGetUrl})` : ''}`
      )
      .join('\n');

    if (lang === 'hi') {
      return `**${title}** के लिए आवश्यक दस्तावेज़:\n${docLines}\n\nआधिकारिक पोर्टल: ${opp.officialUrl}`;
    }
    return `Documents needed for **${title}**:\n${docLines}\n\nOfficial portal: ${opp.officialUrl}`;
  }

  // Steps / how to apply question
  if (/(step|apply|how|process|portal|आवेदन|कैसे|प्रक्रिया|लिंक)/i.test(q)) {
    const stepLines = opp.applicationSteps
      .map((s) =>
        lang === 'hi'
          ? `${s.stepNumber}. ${s.titleHi}: ${s.descriptionHi}`
          : `${s.stepNumber}. ${s.titleEn}: ${s.descriptionEn}`
      )
      .join('\n');
    const offline = localizedOfflineInfo(opp, lang);
    if (lang === 'hi') {
      return `**${title}** में सुरक्षित आवेदन प्रक्रिया (${statusLabel}):\n${stepLines}${offline ? `\n\nऑफ़लाइन केंद्र: ${offline}` : ''}\n\nहमेशा केवल आधिकारिक पोर्टल पर आवेदन करें: ${opp.officialUrl}`;
    }
    return `Safe step-by-step guide for **${title}** (${statusLabel}):\n${stepLines}${offline ? `\n\nOffline Desk: ${offline}` : ''}\n\nAlways apply only on the official portal: ${opp.officialUrl}`;
  }

  // Top eligible / summary overview
  if (/(top|best|eligible|list|which|सबसे|पात्र|कौन)/i.test(q) && !focused) {
    const eligibleTop = allMatches.filter((m) => m.result.status === 'ELIGIBLE').slice(0, 4);
    if (eligibleTop.length > 0) {
      const list = eligibleTop
        .map((m) => {
          const reason =
            (lang === 'hi' ? m.result.reasonsHi[0] : m.result.reasonsEn[0]) ?? '';
          return `• **${localizedTitle(m.opportunity, lang)}** (${localizedBenefitAmount(m.opportunity, lang)})${reason ? ` — ${reason}` : ''} → ${m.opportunity.officialUrl}`;
        })
        .join('\n');
      return lang === 'hi'
        ? `आपकी प्रोफ़ाइल के अनुसार शीर्ष पात्र अवसर:\n${list}\n\nअधिक विवरण के लिए किसी भी योजना कार्ड पर क्लिक करें।`
        : `Top deterministic matches for your profile:\n${list}\n\nClick any card on the Discover tab for full checklists and steps.`;
    }
  }

  // Default grounded summary for the target opportunity
  const reasons = lang === 'hi' ? target.result.reasonsHi : target.result.reasonsEn;
  const missing = target.result.missingFields.map((f) =>
    lang === 'hi' ? fieldDisplayHi(f) : fieldDisplayEn(f)
  );
  const fails = lang === 'hi' ? target.result.failedReasonsHi : target.result.failedReasonsEn;

  if (lang === 'hi') {
    const parts = [
      `**${title}** (${localizedProvider(opp, lang)})`,
      `• पात्रता स्थिति: ${statusLabel}`,
      `• लाभ: ${localizedBenefitAmount(opp, lang)} — ${localizedBenefits(opp, lang)}`,
      `• सारांश: ${localizedSummary(opp, lang)}`
    ];
    if (reasons.length) parts.push(`• आप क्यों पात्र हैं: ${reasons.join('; ')}`);
    if (missing.length) parts.push(`• पुष्टि हेतु अधूरी जानकारी: ${missing.join(', ')}`);
    if (fails.length) parts.push(`• पात्रता अंतर: ${fails.join('; ')}`);
    if (opp.deadlineIso) parts.push(`• अंतिम तिथि: ${opp.deadlineIso}`);
    parts.push(`• आधिकारिक पोर्टल: ${opp.officialUrl}`);
    return parts.join('\n');
  }

  const parts = [
    `**${title}** (${localizedProvider(opp, lang)})`,
    `• Deterministic Match Status: ${statusLabel}`,
    `• Benefit: ${localizedBenefitAmount(opp, lang)} — ${localizedBenefits(opp, lang)}`,
    `• Summary: ${localizedSummary(opp, lang)}`
  ];
  if (reasons.length) parts.push(`• Why Qualified: ${reasons.join('; ')}`);
  if (missing.length) parts.push(`• Missing Profile Fields: ${missing.join(', ')}`);
  if (fails.length) parts.push(`• Eligibility Gap: ${fails.join('; ')}`);
  if (opp.deadlineIso) parts.push(`• Deadline: ${opp.deadlineIso}`);
  parts.push(`• Official Portal: ${opp.officialUrl}`);
  return parts.join('\n');
}

export async function callOptionalGeminiGrounded(params: {
  apiKey: string;
  prompt: string;
}): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(params.apiKey.trim())}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text: `You are Mitra, the helpful citizen guide inside YojanaMitra (India).
STRICT RULES:
1. Answer ONLY using the provided OPPORTUNITY DATA and DETERMINISTIC MATCH SUMMARY. Do NOT invent schemes, amounts, deadlines, or rules.
2. NEVER override or decide eligibility on your own. Always respect the deterministic match result provided.
3. Always include the official portal URL from the provided data.
4. Keep language warm, simple, respectful, and easy to read (use short bullet points).
5. Never ask for Aadhaar number, OTP, or bank account details.`
          }
        ]
      },
      contents: [{ role: 'user', parts: [{ text: params.prompt }] }]
    })
  });
  if (!res.ok) {
    throw new Error(`Gemini API HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  if (!text.trim()) throw new Error('Empty response from Gemini API');
  return text;
}
