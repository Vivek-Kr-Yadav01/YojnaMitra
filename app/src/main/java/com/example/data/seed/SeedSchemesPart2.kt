package com.example.data.seed

import com.example.domain.engine.RuleNode
import com.example.domain.engine.RuleOperator
import com.example.domain.engine.RuleValue
import com.example.domain.model.ApplicationStep
import com.example.domain.model.ApplyMode
import com.example.domain.model.Opportunity
import com.example.domain.model.OpportunityLevel
import com.example.domain.model.OpportunityType

object SeedSchemesPart2 {
    val items: List<Opportunity> = listOf(
        // 11. PMEGP
        Opportunity(
            id = "pmegp_scheme",
            slug = "pmegp-employment-generation",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PMEGP Subsidy Loan (KVIC)",
            titleHi = "प्रधानमंत्री रोज़गार सृजन कार्यक्रम (PMEGP)",
            providerEn = "Ministry of MSME / KVIC",
            providerHi = "एमएसएमई मंत्रालय / खादी एवं ग्रामोद्योग आयोग",
            sectorTag = "Business",
            summaryEn = "Credit-linked subsidy (15% to 35% margin money grant) for setting up new micro-enterprises in manufacturing (up to ₹50L) or services (up to ₹20L).",
            summaryHi = "नया सूक्ष्म उद्योग (निर्माण ₹50 लाख या सेवा ₹20 लाख तक) स्थापित करने हेतु 15% से 35% तक सरकारी सब्सिडी ऋण।",
            benefitsEn = "25%–35% subsidy for Rural / SC / ST / OBC / Women / PwD / Minority applicants; 15%–25% for General.",
            benefitsHi = "ग्रामीण / SC / ST / OBC / महिला / दिव्यांग / अल्पसंख्यक हेतु 25%–35% सब्सिडी।",
            benefitAmountTextEn = "Up to 35% Subsidy",
            benefitAmountTextHi = "35% तक सब्सिडी",
            benefitAmountNumeric = 350_000L,
            officialUrl = "https://www.kviconline.gov.in/pmegpeportal",
            sourceUrl = "https://www.kviconline.gov.in/pmegpeportal",
            applyMode = ApplyMode.ONLINE,
            ongoing = true,
            popularityScore = 85,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(18.0)),
                    RuleNode.Condition("highest_qualification", RuleOperator.IN, RuleValue.TextList(listOf("10th", "12th", "ITI", "Diploma", "UG", "PG", "PhD")))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.casteCert, SeedCommonDocs.marksheet),
            applicationSteps = listOf(
                ApplicationStep(1, "Apply on KVIC e-Portal", "KVIC पोर्टल पर आवेदन", "Fill PMEGP application form with project report on kviconline.gov.in.", "kviconline.gov.in पर प्रोजेक्ट रिपोर्ट के साथ आवेदन भरें।", "https://www.kviconline.gov.in/pmegpeportal"),
                ApplicationStep(2, "EDP Training & Bank Sanction", "ईडीपी प्रशिक्षण और बैंक मंजूरी", "Complete short Entrepreneurship Development Programme for subsidy release.", "सब्सिडी प्राप्त करने हेतु संक्षिप्त उद्यमिता प्रशिक्षण पूरा करें।")
            )
        ),

        // 12. PM SVANidhi
        Opportunity(
            id = "pm_svanidhi",
            slug = "pm-svanidhi-street-vendor",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM SVANidhi (Street Vendor Loan)",
            titleHi = "पीएम स्वनिधि (रेहड़ी-पटरी विक्रेता ऋण)",
            providerEn = "Ministry of Housing & Urban Affairs",
            providerHi = "आवासन और शहरी कार्य मंत्रालय",
            sectorTag = "Business",
            summaryEn = "Collateral-free working capital micro-credit (₹10,000 -> ₹20,000 -> ₹50,000) with 7% interest subsidy and digital cashback for street vendors.",
            summaryHi = "रेहड़ी-पटरी और ठेला विक्रेताओं के लिए बिना गारंटी कार्यशील पूंजी ऋण (₹10k, ₹20k, ₹50k), 7% ब्याज सब्सिडी और डिजिटल कैशबैक।",
            benefitsEn = "₹10,000 first tranche (scalable to ₹50,000), 7% interest subsidy on timely repayment, up to ₹1,200/yr UPI cashback.",
            benefitsHi = "पहली किस्त ₹10,000 (₹50,000 तक), समय पर भुगतान पर 7% ब्याज सब्सिडी और ₹1,200/वर्ष यूपीआई कैशबैक।",
            benefitAmountTextEn = "₹10k–₹50k + 7% Subsidy",
            benefitAmountTextHi = "₹10k–₹50k + 7% सब्सिडी",
            benefitAmountNumeric = 50_000L,
            officialUrl = "https://pmsvanidhi.mohua.gov.in",
            sourceUrl = "https://pmsvanidhi.mohua.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Apply via your Municipal Office (ULB) or nearest CSC.",
            offlineOfficeInfoHi = "नगर पालिका कार्यालय या सीएससी केंद्र से आवेदन करें।",
            ongoing = true,
            popularityScore = 87,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(18.0)),
                    RuleNode.Condition("occupation", RuleOperator.EQUALS, RuleValue.Text("Street Vendor"))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Obtain Vendor Certificate / LoR", "विक्रेता प्रमाण पत्र / LoR लें", "Apply for Letter of Recommendation from Urban Local Body if you lack a Vending ID.", "नगर निकाय से विक्रेता पहचान पत्र या अनुशंसा पत्र प्राप्त करें।"),
                ApplicationStep(2, "Submit Online Loan Request", "ऑनलाइन ऋण आवेदन करें", "Apply on pmsvanidhi.mohua.gov.in using mobile OTP.", "pmsvanidhi.mohua.gov.in पर मोबाइल ओटीपी से आवेदन करें।", "https://pmsvanidhi.mohua.gov.in")
            )
        ),

        // 13. PM Matru Vandana Yojana
        Opportunity(
            id = "pm_mvy",
            slug = "pm-matru-vandana-yojana",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM Matru Vandana Yojana (PMMVY)",
            titleHi = "प्रधानमंत्री मातृ वंदना योजना (PMMVY)",
            providerEn = "Ministry of Women & Child Development",
            providerHi = "महिला एवं बाल विकास मंत्रालय",
            sectorTag = "Women",
            summaryEn = "Direct maternity cash benefit for pregnant and lactating mothers for nutrition and partial wage compensation.",
            summaryHi = "गर्भवती और स्तनपान कराने वाली माताओं को पोषण और स्वास्थ्य देखभाल हेतु सीधी नकद सहायता।",
            benefitsEn = "₹5,000 in two installments for first child; ₹6,000 in a single installment if second child is a girl.",
            benefitsHi = "पहले बच्चे पर ₹5,000 (दो किस्तों में); दूसरी संतान बालिका होने पर ₹6,000 एकमुश्त सहायता।",
            benefitAmountTextEn = "₹5,000 – ₹6,000 DBT",
            benefitAmountTextHi = "₹5,000 – ₹6,000 डीबीटी",
            benefitAmountNumeric = 6_000L,
            officialUrl = "https://pmmvy.wcd.gov.in",
            sourceUrl = "https://pmmvy.wcd.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Register at your nearest Anganwadi Centre (AWC) or ASHA health worker.",
            offlineOfficeInfoHi = "नज़दीकी आंगनवाड़ी केंद्र या आशा कार्यकर्ता के पास पंजीकरण कराएँ।",
            ongoing = true,
            popularityScore = 89,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(19.0)),
                    RuleNode.Condition("pregnant_or_lactating", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(800_000.0))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.bankPassbook, SeedCommonDocs.incomeCert),
            applicationSteps = listOf(
                ApplicationStep(1, "Register Pregnancy at Anganwadi", "आंगनवाड़ी में पंजीकरण", "Obtain MCP (Mother & Child Protection) card at Anganwadi or PHC.", "आंगनवाड़ी या प्राथमिक स्वास्थ्य केंद्र से MCP कार्ड बनवाएँ।"),
                ApplicationStep(2, "Submit PMMVY Form", "PMMVY फॉर्म भरें", "Submit via pmmvy.wcd.gov.in or Anganwadi worker.", "pmmvy.wcd.gov.in या आंगनवाड़ी कार्यकर्ता के माध्यम से आवेदन करें।", "https://pmmvy.wcd.gov.in")
            )
        ),

        // 14. Indira Gandhi National Old Age Pension (IGNOAPS)
        Opportunity(
            id = "ignoaps_pension",
            slug = "indira-gandhi-old-age-pension",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "Indira Gandhi National Old Age Pension",
            titleHi = "इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना",
            providerEn = "Ministry of Rural Development (NSAP)",
            providerHi = "ग्रामीण विकास मंत्रालय (NSAP)",
            sectorTag = "Pension",
            summaryEn = "Monthly social security pension for BPL senior citizens aged 60 and above, topped up by most state governments.",
            summaryHi = "60 वर्ष और उससे अधिक आयु के बीपीएल वरिष्ठ नागरिकों के लिए मासिक सामाजिक सुरक्षा पेंशन (राज्य अंशदान सहित)।",
            benefitsEn = "Central contribution ₹200/mo (age 60–79) or ₹500/mo (age 80+) plus state top-up (often ₹500–₹2,000/month total).",
            benefitsHi = "केंद्र व राज्य अंशदान मिलाकर राज्यों के अनुसार ₹500 से ₹2,000 प्रति माह तक पेंशन।",
            benefitAmountTextEn = "₹500–₹2,000 / month",
            benefitAmountTextHi = "₹500–₹2,000 / माह",
            benefitAmountNumeric = 12_000L,
            officialUrl = "https://nsap.nic.in",
            sourceUrl = "https://nsap.nic.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Apply at Gram Panchayat / Block Social Welfare Office or State Pension Portal.",
            offlineOfficeInfoHi = "ग्राम पंचायत / समाज कल्याण कार्यालय या राज्य पेंशन पोर्टल पर आवेदन करें।",
            ongoing = true,
            popularityScore = 91,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(60.0)),
                    RuleNode.AnyOf(
                        listOf(
                            RuleNode.Condition("bpl_card", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
                            RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(100_000.0))
                        )
                    )
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.ageProof, SeedCommonDocs.rationCard, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Apply via UMANG / State Social Welfare", "उमंग या राज्य पोर्टल पर आवेदन", "Apply via UMANG app, NSAP portal, or local Panchayat/Municipality.", "उमंग ऐप, NSAP या पंचायत/नगर निकाय में आवेदन जमा करें।", "https://nsap.nic.in"),
                ApplicationStep(2, "Social Welfare Verification", "सत्यापन और पेंशन प्रारंभ", "Post age and BPL verification, monthly pension credits via DBT.", "सत्यापन के बाद पेंशन सीधे बैंक खाते में आने लगेगी।")
            )
        ),

        // 15. Indira Gandhi National Widow Pension (IGNWPS)
        Opportunity(
            id = "ignwps_widow",
            slug = "indira-gandhi-widow-pension",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "Indira Gandhi National Widow Pension",
            titleHi = "इंदिरा गांधी राष्ट्रीय विधवा पेंशन योजना",
            providerEn = "Ministry of Rural Development (NSAP)",
            providerHi = "ग्रामीण विकास मंत्रालय (NSAP)",
            sectorTag = "Women",
            summaryEn = "Monthly financial assistance for widows from BPL / low-income households aged 40–79 years (plus state top-ups).",
            summaryHi = "40–79 वर्ष की बीपीएल / कम आय परिवारों की विधवा महिलाओं के लिए मासिक पेंशन सहायता।",
            benefitsEn = "Central pension ₹300/month + state top-up (typically ₹500–₹1,500/month total directly in bank account).",
            benefitsHi = "केंद्र व राज्य सहायता मिलाकर लगभग ₹500–₹1,500 प्रति माह सीधे खाते में।",
            benefitAmountTextEn = "₹500–₹1,500 / month",
            benefitAmountTextHi = "₹500–₹1,500 / माह",
            benefitAmountNumeric = 12_000L,
            officialUrl = "https://nsap.nic.in",
            sourceUrl = "https://nsap.nic.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Apply at Block Social Welfare Office / Gram Panchayat / State e-District.",
            offlineOfficeInfoHi = "ब्लॉक समाज कल्याण कार्यालय / ग्राम पंचायत / ई-डिस्ट्रिक्ट केंद्र पर आवेदन करें।",
            ongoing = true,
            popularityScore = 88,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                    RuleNode.Condition("single_woman_or_widow", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
                    RuleNode.Condition("age", RuleOperator.BETWEEN, RuleValue.NumberRange(40.0, 79.0)),
                    RuleNode.AnyOf(
                        listOf(
                            RuleNode.Condition("bpl_card", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
                            RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(150_000.0))
                        )
                    )
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.rationCard, SeedCommonDocs.ageProof, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Gather Husband's Death Certificate", "मृत्यु प्रमाण पत्र संलग्न करें", "Keep death certificate, BPL card, and bank passbook ready.", "पति का मृत्यु प्रमाण पत्र, बीपीएल कार्ड और पासबुक तैयार रखें।"),
                ApplicationStep(2, "Submit Application", "आवेदन जमा करें", "Submit through State Social Security Pension portal or Block office.", "राज्य सामाजिक सुरक्षा पेंशन पोर्टल या ब्लॉक कार्यालय में जमा करें।", "https://nsap.nic.in")
            )
        ),

        // 16. PMKVY 4.0
        Opportunity(
            id = "pmkvy_4",
            slug = "pm-kaushal-vikas-yojana-4",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM Kaushal Vikas Yojana (PMKVY 4.0)",
            titleHi = "प्रधानमंत्री कौशल विकास योजना (PMKVY 4.0)",
            providerEn = "Ministry of Skill Development & Entrepreneurship",
            providerHi = "कौशल विकास एवं उद्यमिता मंत्रालय",
            sectorTag = "Employment",
            summaryEn = "Free industry-aligned short-term skill training, NSQF certification, and placement support via Skill India Digital Hub for youth aged 15–45.",
            summaryHi = "15–45 वर्ष के युवाओं के लिए स्किल इंडिया डिजिटल हब के माध्यम से निःशुल्क कौशल प्रशिक्षण, प्रमाण पत्र और प्लेसमेंट सहायता।",
            benefitsEn = "100% free certified courses in IT, AI, Solar, Healthcare, Electronics, Manufacturing + placement assistance.",
            benefitsHi = "आईटी, सोलर, हेल्थकेयर, इलेक्ट्रॉनिक्स आदि में निःशुल्क प्रमाणित प्रशिक्षण और रोज़गार सहायता।",
            benefitAmountTextEn = "Free Training + Cert",
            benefitAmountTextHi = "निःशुल्क प्रशिक्षण + प्रमाण",
            benefitAmountNumeric = 15_000L,
            officialUrl = "https://www.skillindiadigital.gov.in",
            sourceUrl = "https://www.skillindiadigital.gov.in",
            applyMode = ApplyMode.ONLINE,
            ongoing = true,
            popularityScore = 89,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.BETWEEN, RuleValue.NumberRange(15.0, 45.0)),
                    RuleNode.Condition("occupation", RuleOperator.IN, RuleValue.TextList(listOf("Student", "Unemployed", "Daily Wage", "Self-Employed", "Artisan")))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.marksheet),
            applicationSteps = listOf(
                ApplicationStep(1, "Register on Skill India Digital", "स्किल इंडिया डिजिटल पर पंजीकरण", "Sign up on skillindiadigital.gov.in and explore nearby training centers.", "skillindiadigital.gov.in पर पंजीकरण कर नज़दीकी प्रशिक्षण केंद्र चुनें।", "https://www.skillindiadigital.gov.in"),
                ApplicationStep(2, "Complete Course & Assessment", "प्रशिक्षण और मूल्यांकन", "Finish training hours and pass assessment for DigiLocker NSQF certificate.", "प्रशिक्षण पूरा कर डिजिलॉकर प्रमाण पत्र प्राप्त करें।")
            )
        ),

        // 17. Startup India Seed Fund
        Opportunity(
            id = "startup_seed_fund",
            slug = "startup-india-seed-fund",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "Startup India Seed Fund Scheme",
            titleHi = "स्टार्टअप इंडिया सीड फंड योजना",
            providerEn = "DPIIT, Ministry of Commerce & Industry",
            providerHi = "डीपीआईआईटी, वाणिज्य एवं उद्योग मंत्रालय",
            sectorTag = "Business",
            summaryEn = "Early-stage grants up to ₹20 lakh for proof-of-concept/prototyping and up to ₹50 lakh investment via approved incubators for DPIIT-recognized startups.",
            summaryHi = "डीपीआईआईटी मान्यता प्राप्त स्टार्टअप्स को प्रोटोटाइप हेतु ₹20 लाख तक अनुदान और बाज़ार विस्तार हेतु ₹50 लाख तक निवेश।",
            benefitsEn = "Up to ₹20 lakh grant for prototype validation + up to ₹50 lakh convertible debentures/debt via incubators.",
            benefitsHi = "प्रोटोटाइप हेतु ₹20 लाख अनुदान + ₹50 लाख तक सीड निवेश।",
            benefitAmountTextEn = "Up to ₹50 Lakh Seed",
            benefitAmountTextHi = "₹50 लाख तक सीड फंड",
            benefitAmountNumeric = 2_000_000L,
            officialUrl = "https://seedfund.startupindia.gov.in",
            sourceUrl = "https://seedfund.startupindia.gov.in",
            applyMode = ApplyMode.ONLINE,
            ongoing = true,
            popularityScore = 79,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(18.0)),
                    RuleNode.Condition("occupation", RuleOperator.IN, RuleValue.TextList(listOf("Business Owner", "Self-Employed", "Student", "Unemployed"))),
                    RuleNode.Condition("highest_qualification", RuleOperator.IN, RuleValue.TextList(listOf("Diploma", "UG", "PG", "PhD")))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof),
            applicationSteps = listOf(
                ApplicationStep(1, "Obtain DPIIT Recognition", "DPIIT मान्यता प्राप्त करें", "Register entity on startupindia.gov.in for DPIIT startup certificate.", "startupindia.gov.in पर स्टार्टअप पंजीकरण पूरा करें।", "https://seedfund.startupindia.gov.in"),
                ApplicationStep(2, "Apply to 3 Incubators", "इनक्यूबेटर चुनें", "Submit pitch deck and select up to 3 eligible incubators on the Seed Fund portal.", "सीड फंड पोर्टल पर पिच डेक के साथ 3 इनक्यूबेटर चुनें।")
            )
        ),

        // 18. State Scheme Example: Maharashtra Majhi Ladki Bahin Yojana
        Opportunity(
            id = "mh_ladki_bahin",
            slug = "maharashtra-majhi-ladki-bahin",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.STATE,
            titleEn = "Mukhyamantri Majhi Ladki Bahin (Maharashtra)",
            titleHi = "मुख्यमंत्री माझी लाडकी बहीण योजना (महाराष्ट्र)",
            providerEn = "Government of Maharashtra (WCD Dept)",
            providerHi = "महाराष्ट्र शासन (महिला व बाल विकास विभाग)",
            stateCodes = listOf("Maharashtra"),
            sectorTag = "Women",
            summaryEn = "Monthly direct financial assistance of ₹1,500 to eligible women residents of Maharashtra aged 21–65 from families with annual income up to ₹2.5 lakh.",
            summaryHi = "महाराष्ट्र की 21–65 वर्ष की पात्र महिलाओं (पारिवारिक आय ₹2.5 लाख तक) को ₹1,500 प्रति माह सीधी आर्थिक सहायता।",
            benefitsEn = "₹1,500 per month (₹18,000/year) transferred directly into beneficiary's Aadhaar-linked bank account.",
            benefitsHi = "₹1,500 प्रति माह (₹18,000 प्रति वर्ष) सीधे बैंक खाते में।",
            benefitAmountTextEn = "₹1,500 / month",
            benefitAmountTextHi = "₹1,500 / माह",
            benefitAmountNumeric = 18_000L,
            officialUrl = "https://ladakibahin.maharashtra.gov.in",
            sourceUrl = "https://ladakibahin.maharashtra.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Apply via Anganwadi Sevika, Setu Kendra, or Gram Sevak in Maharashtra.",
            offlineOfficeInfoHi = "महाराष्ट्र में आंगनवाड़ी सेविका, सेतु केंद्र या ग्राम सेवक के माध्यम से आवेदन करें।",
            ongoing = true,
            popularityScore = 92,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("state", RuleOperator.IN, RuleValue.TextList(listOf("Maharashtra"))),
                    RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                    RuleNode.Condition("age", RuleOperator.BETWEEN, RuleValue.NumberRange(21.0, 65.0)),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(250_000.0))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.domicileCert, SeedCommonDocs.incomeCert, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Open Official Maharashtra Portal", "आधिकारिक पोर्टल खोलें", "Visit ladakibahin.maharashtra.gov.in and create an applicant login.", "ladakibahin.maharashtra.gov.in पर लॉगिन बनाएँ।", "https://ladakibahin.maharashtra.gov.in"),
                ApplicationStep(2, "Upload Domicile & Income Proof", "प्रमाण पत्र अपलोड करें", "Upload Maharashtra domicile (or 15-year proof), income/ration card, and submit.", "निवास व आय प्रमाण पत्र अपलोड कर आवेदन सबमिट करें।")
            )
        ),

        // 19. State Scheme Example: UP Mukhyamantri Kanya Sumangala Yojana
        Opportunity(
            id = "up_kanya_sumangala",
            slug = "up-kanya-sumangala-yojana",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.STATE,
            titleEn = "UP Kanya Sumangala Yojana",
            titleHi = "उत्तर प्रदेश कन्या सुमंगला योजना",
            providerEn = "Government of Uttar Pradesh (WCD Dept)",
            providerHi = "उत्तर प्रदेश सरकार (महिला कल्याण विभाग)",
            stateCodes = listOf("Uttar Pradesh"),
            sectorTag = "Women",
            summaryEn = "Conditional cash transfer of ₹25,000 across 6 milestone stages from birth to degree/diploma admission for girls in Uttar Pradesh.",
            summaryHi = "उत्तर प्रदेश की बालिकाओं को जन्म से स्नातक/डिप्लोमा प्रवेश तक 6 चरणों में कुल ₹25,000 की आर्थिक सहायता।",
            benefitsEn = "Total ₹25,000 across birth, vaccination, Class 1, Class 6, Class 9, and UG/Diploma admission.",
            benefitsHi = "जन्म, टीकाकरण, कक्षा 1, 6, 9 और स्नातक/डिप्लोमा प्रवेश पर कुल ₹25,000 सहायता।",
            benefitAmountTextEn = "₹25,000 (6 stages)",
            benefitAmountTextHi = "₹25,000 (6 चरण)",
            benefitAmountNumeric = 25_000L,
            officialUrl = "https://mksy.up.gov.in",
            sourceUrl = "https://mksy.up.gov.in",
            applyMode = ApplyMode.ONLINE,
            ongoing = true,
            popularityScore = 90,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("state", RuleOperator.IN, RuleValue.TextList(listOf("Uttar Pradesh"))),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(300_000.0)),
                    RuleNode.AnyOf(
                        listOf(
                            RuleNode.Condition("girl_child_in_family", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
                            RuleNode.All(
                                listOf(
                                    RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                                    RuleNode.Condition("currently_studying", RuleOperator.EQUALS, RuleValue.BoolVal(true))
                                )
                            )
                        )
                    )
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.domicileCert, SeedCommonDocs.incomeCert, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Register on MKSY Portal", "MKSY पोर्टल पर पंजीकरण", "Visit mksy.up.gov.in and register as Citizen Service Portal user.", "mksy.up.gov.in पर नागरिक पंजीकरण करें।", "https://mksy.up.gov.in"),
                ApplicationStep(2, "Select Milestone Stage", "चरण चुनें", "Choose the applicable stage (birth to degree admission) and upload proof.", "लागू चरण चुनें और आवश्यक दस्तावेज अपलोड करें।")
            )
        )
    )
}
