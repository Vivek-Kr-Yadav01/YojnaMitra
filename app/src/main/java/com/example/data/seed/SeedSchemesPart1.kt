package com.example.data.seed

import com.example.domain.engine.RuleNode
import com.example.domain.engine.RuleOperator
import com.example.domain.engine.RuleValue
import com.example.domain.model.ApplicationStep
import com.example.domain.model.ApplyMode
import com.example.domain.model.Opportunity
import com.example.domain.model.OpportunityLevel
import com.example.domain.model.OpportunityType

object SeedSchemesPart1 {
    val items: List<Opportunity> = listOf(
        // 1. PM-KISAN
        Opportunity(
            id = "pm_kisan",
            slug = "pm-kisan-samman-nidhi",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM-KISAN Samman Nidhi",
            titleHi = "प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)",
            providerEn = "Ministry of Agriculture & Farmers Welfare",
            providerHi = "कृषि एवं किसान कल्याण मंत्रालय",
            sectorTag = "Agriculture",
            summaryEn = "Direct income support of ₹6,000 per year in three equal installments of ₹2,000 directly to landholding farmer families.",
            summaryHi = "भूमिधारक किसान परिवारों को प्रति वर्ष ₹6,000 की सीधी आय सहायता (₹2,000 की तीन किस्तों में सीधे बैंक खाते में)।",
            benefitsEn = "₹6,000/year Direct Benefit Transfer (₹2,000 every 4 months) for seeds, fertilizers, and farm needs.",
            benefitsHi = "बीज, खाद और कृषि आवश्यकताओं के लिए प्रति वर्ष ₹6,000 डीबीटी (हर 4 महीने में ₹2,000)।",
            benefitAmountTextEn = "₹6,000 / year",
            benefitAmountTextHi = "₹6,000 / वर्ष",
            benefitAmountNumeric = 6_000L,
            officialUrl = "https://pmkisan.gov.in",
            sourceUrl = "https://pmkisan.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Visit your nearest Common Service Centre (CSC) or Village Patwari / Revenue Officer.",
            offlineOfficeInfoHi = "नज़दीकी जन सेवा केंद्र (CSC) या ग्राम पटवारी / राजस्व अधिकारी से संपर्क करें।",
            ongoing = true,
            popularityScore = 99,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("occupation", RuleOperator.IN, RuleValue.TextList(listOf("Farmer"))),
                    RuleNode.Condition("land_holding_acres", RuleOperator.MIN, RuleValue.NumberVal(0.1), "Cultivable agricultural land holding registered", "कृषि योग्य भूमि स्वामित्व दर्ज है"),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(800_000.0))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.landRecord, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Open PM-KISAN Portal", "PM-KISAN पोर्टल खोलें", "Go to pmkisan.gov.in and select 'New Farmer Registration'.", "pmkisan.gov.in पर जाएं और 'New Farmer Registration' चुनें।", "https://pmkisan.gov.in"),
                ApplicationStep(2, "Verify Land & e-KYC", "भूमि और ई-केवाईसी सत्यापित करें", "Submit land Khatauni details and complete OTP/biometric e-KYC.", "खतौनी विवरण दर्ज करें और ओटीपी/बायोमेट्रिक ई-केवाईसी पूरा करें।"),
                ApplicationStep(3, "State Approval & DBT", "राज्य सत्यापन और भुगतान", "After state nodal officer verification, installments arrive via DBT.", "राज्य नोडल अधिकारी के सत्यापन के बाद किस्त सीधे बैंक खाते में आएगी।")
            )
        ),

        // 2. PM Awas Yojana Gramin
        Opportunity(
            id = "pmay_gramin",
            slug = "pm-awas-yojana-gramin",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM Awas Yojana – Gramin (PMAY-G)",
            titleHi = "प्रधानमंत्री आवास योजना – ग्रामीण (PMAY-G)",
            providerEn = "Ministry of Rural Development",
            providerHi = "ग्रामीण विकास मंत्रालय",
            sectorTag = "Housing",
            summaryEn = "Financial assistance to rural homeless families and those living in kutcha/dilapidated houses to build a pucca house with basic amenities.",
            summaryHi = "ग्रामीण बेघर और कच्चे मकान में रहने वाले परिवारों को पक्का मकान बनाने हेतु वित्तीय सहायता।",
            benefitsEn = "₹1.20 lakh in plains (₹1.30 lakh in hilly/NE states) + 90–95 days MGNREGA wages + ₹12,000 toilet assistance.",
            benefitsHi = "मैदानी क्षेत्रों में ₹1.20 लाख (पहाड़ी क्षेत्रों में ₹1.30 लाख) + मनरेगा मजदूरी + ₹12,000 शौचालय सहायता।",
            benefitAmountTextEn = "Up to ₹1.30 Lakh",
            benefitAmountTextHi = "₹1.30 लाख तक",
            benefitAmountNumeric = 130_000L,
            officialUrl = "https://pmayg.nic.in",
            sourceUrl = "https://pmayg.nic.in",
            applyMode = ApplyMode.OFFLINE,
            offlineOfficeInfoEn = "Apply via your Gram Panchayat Secretary / Block Development Office (BDO) for Awaas+ survey verification.",
            offlineOfficeInfoHi = "आवास+ सर्वेक्षण हेतु अपने ग्राम पंचायत सचिव या ब्लॉक विकास कार्यालय (BDO) से संपर्क करें।",
            ongoing = true,
            popularityScore = 96,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("area_type", RuleOperator.EQUALS, RuleValue.Text("Rural")),
                    RuleNode.Condition("house_ownership", RuleOperator.IN, RuleValue.TextList(listOf("Kutcha", "None"))),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(300_000.0))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.rationCard, SeedCommonDocs.bankPassbook, SeedCommonDocs.incomeCert),
            applicationSteps = listOf(
                ApplicationStep(1, "Check Awaas+ / SECC List", "आवास+ / SECC सूची जांचें", "Check beneficiary eligibility at Gram Panchayat or pmayg.nic.in.", "ग्राम पंचायत या pmayg.nic.in पर पात्रता सूची में नाम जांचें।", "https://pmayg.nic.in"),
                ApplicationStep(2, "Gram Sabha Verification", "ग्राम सभा सत्यापन", "Submit kutcha house proof to Gram Panchayat for Gram Sabha approval.", "कच्चे मकान का विवरण ग्राम पंचायत में जमा करें।"),
                ApplicationStep(3, "Geo-tagged Installments", "किस्तों में सहायता", "Receive construction funds in 3 tranches linked to geo-tagged progress.", "निर्माण की प्रगति के आधार पर 3 किस्तों में राशि प्राप्त करें।")
            )
        ),

        // 3. PM Awas Yojana Urban
        Opportunity(
            id = "pmay_urban",
            slug = "pm-awas-yojana-urban",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM Awas Yojana – Urban 2.0 (PMAY-U)",
            titleHi = "प्रधानमंत्री आवास योजना – शहरी 2.0 (PMAY-U)",
            providerEn = "Ministry of Housing and Urban Affairs",
            providerHi = "आवासन और शहरी कार्य मंत्रालय",
            sectorTag = "Housing",
            summaryEn = "Affordable housing assistance and interest subsidy for urban EWS, LIG, and MIG families who do not own a pucca house.",
            summaryHi = "शहरी ईडब्ल्यूएस, एलआईजी और एमआईजी परिवारों के लिए किफायती पक्का आवास और ब्याज सब्सिडी।",
            benefitsEn = "Interest subsidy up to ₹1.80 lakh or Beneficiary-Led Construction assistance up to ₹2.50 lakh.",
            benefitsHi = "₹1.80 लाख तक ब्याज सब्सिडी या स्व-निर्माण (BLC) हेतु ₹2.50 लाख तक की सहायता।",
            benefitAmountTextEn = "Up to ₹2.50 Lakh",
            benefitAmountTextHi = "₹2.50 लाख तक",
            benefitAmountNumeric = 250_000L,
            officialUrl = "https://pmaymis.gov.in",
            sourceUrl = "https://pmaymis.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Visit your Urban Local Body (ULB) / Municipal Office or nearest CSC.",
            offlineOfficeInfoHi = "नगर निगम / नगर पालिका कार्यालय या नज़दीकी सीएससी पर आवेदन करें।",
            ongoing = true,
            popularityScore = 92,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("area_type", RuleOperator.EQUALS, RuleValue.Text("Urban")),
                    RuleNode.Condition("house_ownership", RuleOperator.IN, RuleValue.TextList(listOf("Kutcha", "None"))),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(900_000.0))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.incomeCert, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Apply on PMAY-U 2.0 Portal", "PMAY-U 2.0 पोर्टल पर आवेदन", "Visit pmaymis.gov.in and select 'Apply for PMAY-U 2.0'.", "pmaymis.gov.in पर जाकर 'Apply for PMAY-U 2.0' चुनें।", "https://pmaymis.gov.in"),
                ApplicationStep(2, "Select Vertical (BLC / ISS)", "श्रेणी चुनें", "Choose Beneficiary-Led Construction or Interest Subsidy Scheme.", "अपनी आवश्यकता अनुसार BLC या ब्याज सब्सिडी चुनें।"),
                ApplicationStep(3, "ULB / Bank Verification", "सत्यापन", "Complete verification through municipality or lending bank.", "नगर पालिका या बैंक द्वारा सत्यापन पूरा कराएँ।")
            )
        ),

        // 4. Ayushman Bharat PM-JAY
        Opportunity(
            id = "ayushman_pmjay",
            slug = "ayushman-bharat-pm-jay",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "Ayushman Bharat (PM-JAY)",
            titleHi = "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना",
            providerEn = "National Health Authority (MoHFW)",
            providerHi = "राष्ट्रीय स्वास्थ्य प्राधिकरण",
            sectorTag = "Health",
            summaryEn = "Cashless health cover of ₹5 lakh per family per year for secondary and tertiary hospitalization across empanelled hospitals. Also covers all senior citizens aged 70+.",
            summaryHi = "पंजीकृत अस्पतालों में प्रति परिवार प्रति वर्ष ₹5 लाख तक का निःशुल्क कैशलेस इलाज। 70+ वर्ष के सभी वरिष्ठ नागरिकों के लिए भी उपलब्ध।",
            benefitsEn = "₹5,00,000/year cashless hospitalization cover including pre-existing diseases, surgeries, and diagnostics.",
            benefitsHi = "₹5,00,000 प्रति वर्ष कैशलेस अस्पताल भर्ती, ऑपरेशन और जांच सुविधा।",
            benefitAmountTextEn = "₹5 Lakh / year cover",
            benefitAmountTextHi = "₹5 लाख / वर्ष बीमा",
            benefitAmountNumeric = 500_000L,
            officialUrl = "https://beneficiary.nha.gov.in",
            sourceUrl = "https://pmjay.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Visit any empanelled hospital Ayushman Mitra desk or CSC center.",
            offlineOfficeInfoHi = "पंजीकृत अस्पताल के आयुष्मान मित्र डेस्क या सीएससी केंद्र पर जाएं।",
            ongoing = true,
            popularityScore = 98,
            rules = RuleNode.AnyOf(
                listOf(
                    RuleNode.Condition("bpl_card", RuleOperator.EQUALS, RuleValue.BoolVal(true), "BPL / SECC priority household qualifies", "बीपीएल / प्राथमिकता परिवार पात्र हैं"),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(250_000.0)),
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(70.0), "All citizens aged 70+ qualify under Vaya Vandana", "70+ वर्ष के सभी वरिष्ठ नागरिक वय वंदना के अंतर्गत पात्र")
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.rationCard),
            applicationSteps = listOf(
                ApplicationStep(1, "Check Eligibility Online", "ऑनलाइन पात्रता जांचें", "Visit beneficiary.nha.gov.in and verify mobile OTP.", "beneficiary.nha.gov.in पर मोबाइल ओटीपी से पात्रता जांचें।", "https://beneficiary.nha.gov.in"),
                ApplicationStep(2, "Complete e-KYC", "ई-केवाईसी पूरा करें", "Complete e-KYC to generate your Ayushman Card.", "आयुष्मान कार्ड बनाने हेतु ई-केवाईसी पूरा करें।"),
                ApplicationStep(3, "Download Ayushman Card", "आयुष्मान कार्ड डाउनलोड करें", "Show the card at any empanelled hospital for cashless care.", "कैशलेस इलाज हेतु किसी भी सूचीबद्ध अस्पताल में कार्ड दिखाएँ।")
            )
        ),

        // 5. PM Ujjwala Yojana 2.0
        Opportunity(
            id = "pm_ujjwala",
            slug = "pm-ujjwala-yojana-2",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM Ujjwala Yojana 2.0 (Free LPG)",
            titleHi = "प्रधानमंत्री उज्ज्वला योजना 2.0 (निःशुल्क LPG)",
            providerEn = "Ministry of Petroleum & Natural Gas",
            providerHi = "पेट्रोलियम एवं प्राकृतिक गैस मंत्रालय",
            sectorTag = "Women",
            summaryEn = "Deposit-free LPG gas connection with first refill and hotplate stove for adult women from low-income / BPL households.",
            summaryHi = "कम आय / बीपीएल परिवारों की वयस्क महिलाओं को बिना सिक्योरिटी डिपॉजिट के एलपीजी गैस कनेक्शन, पहला रिफिल और चूल्हा।",
            benefitsEn = "Free LPG connection deposit waiver + free first refill + stove + targeted cylinder refill subsidy.",
            benefitsHi = "निःशुल्क गैस कनेक्शन + पहला रिफिल + गैस चूल्हा + रिफिल सब्सिडी।",
            benefitAmountTextEn = "Free LPG + Subsidy",
            benefitAmountTextHi = "निःशुल्क LPG + सब्सिडी",
            benefitAmountNumeric = 5_500L,
            officialUrl = "https://www.pmuy.gov.in",
            sourceUrl = "https://www.pmuy.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Visit your nearest Indane, Bharatgas, or HP Gas distributor.",
            offlineOfficeInfoHi = "नज़दीकी इंडेन, भारतगैस या एचपी गैस एजेंसी पर आवेदन करें।",
            ongoing = true,
            popularityScore = 91,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(18.0)),
                    RuleNode.AnyOf(
                        listOf(
                            RuleNode.Condition("bpl_card", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
                            RuleNode.Condition("category", RuleOperator.IN, RuleValue.TextList(listOf("SC", "ST"))),
                            RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(200_000.0))
                        )
                    )
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.rationCard, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Select Oil Marketing Company", "गैस कंपनी चुनें", "Open pmuy.gov.in and choose Indane, Bharatgas, or HP Gas.", "pmuy.gov.in पर इंडेन, भारतगैस या एचपी गैस चुनें।", "https://www.pmuy.gov.in"),
                ApplicationStep(2, "Submit KYC Form", "केवाईसी फॉर्म जमा करें", "Submit KYC form along with family composition declaration.", "परिवार विवरण और केवाईसी फॉर्म जमा करें।"),
                ApplicationStep(3, "Connection Delivery", "कनेक्शन प्राप्त करें", "Distributor verifies no existing LPG connection and installs cylinder.", "एजेंसी सत्यापन के बाद गैस कनेक्शन प्रदान किया जाएगा।")
            )
        ),

        // 6. Sukanya Samriddhi Yojana
        Opportunity(
            id = "sukanya_samriddhi",
            slug = "sukanya-samriddhi-yojana",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "Sukanya Samriddhi Yojana (SSY)",
            titleHi = "सुकन्या समृद्धि योजना (SSY)",
            providerEn = "Ministry of Finance (India Post / Banks)",
            providerHi = "वित्त मंत्रालय (भारतीय डाक / बैंक)",
            sectorTag = "Women",
            summaryEn = "Government-backed high-interest tax-free savings scheme for parents of a girl child to build a corpus for her higher education and marriage.",
            summaryHi = "बालिका की उच्च शिक्षा और भविष्य के लिए उच्च ब्याज दर और कर-मुक्त सरकारी बचत योजना।",
            benefitsEn = "High sovereign-backed interest (~8.2% p.a., revised quarterly) with EEE tax exemption under Section 80C.",
            benefitsHi = "उच्च सरकारी ब्याज दर (~8.2% वार्षिक, तिमाही समीक्षा) और धारा 80C के अंतर्गत पूर्ण कर छूट।",
            benefitAmountTextEn = "~8.2% Tax-Free Yield",
            benefitAmountTextHi = "~8.2% कर-मुक्त ब्याज",
            benefitAmountNumeric = 25_000L,
            officialUrl = "https://www.indiapost.gov.in",
            sourceUrl = "https://www.nsiindia.gov.in",
            applyMode = ApplyMode.OFFLINE,
            offlineOfficeInfoEn = "Open account at any Post Office or authorized public/private bank branch.",
            offlineOfficeInfoHi = "किसी भी डाकघर या अधिकृत बैंक शाखा में खाता खुलवाएँ।",
            ongoing = true,
            popularityScore = 93,
            rules = RuleNode.AnyOf(
                listOf(
                    RuleNode.Condition("girl_child_in_family", RuleOperator.EQUALS, RuleValue.BoolVal(true), "Family has a girl child eligible for SSY", "परिवार में बालिका होने के कारण पात्र"),
                    RuleNode.All(
                        listOf(
                            RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                            RuleNode.Condition("age", RuleOperator.MAX, RuleValue.NumberVal(10.0))
                        )
                    )
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.ageProof, SeedCommonDocs.identityProof),
            applicationSteps = listOf(
                ApplicationStep(1, "Visit Post Office / Bank", "डाकघर या बैंक जाएं", "Ask for the Sukanya Samriddhi Account opening form (Form-1).", "सुकन्या समृद्धि खाता खोलने का फॉर्म प्राप्त करें।"),
                ApplicationStep(2, "Submit Girl's Birth Certificate", "जन्म प्रमाण पत्र दें", "Attach the girl child's birth certificate (age under 10) and guardian ID.", "बालिका (10 वर्ष से कम) का जन्म प्रमाण पत्र और अभिभावक का पहचान पत्र लगाएँ।"),
                ApplicationStep(3, "Initial Deposit", "प्रारंभिक जमा", "Start with as little as ₹250 per year (up to ₹1.5 lakh/year).", "न्यूनतम ₹250 प्रति वर्ष से खाता शुरू करें।")
            )
        ),

        // 7. Atal Pension Yojana
        Opportunity(
            id = "atal_pension",
            slug = "atal-pension-yojana",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "Atal Pension Yojana (APY)",
            titleHi = "अटल पेंशन योजना (APY)",
            providerEn = "PFRDA / Ministry of Finance",
            providerHi = "पीएफआरडीए / वित्त मंत्रालय",
            sectorTag = "Pension",
            summaryEn = "Guaranteed lifelong monthly pension of ₹1,000 to ₹5,000 after age 60 for unorganized sector workers and non-income-taxpayers aged 18–40.",
            summaryHi = "18–40 वर्ष के असंगठित क्षेत्र के कामगारों व गैर-आयकरदाताओं के लिए 60 वर्ष की आयु के बाद ₹1,000 से ₹5,000 मासिक गारंटीड पेंशन।",
            benefitsEn = "Guaranteed pension of ₹1,000–₹5,000/month after age 60, continued to spouse, with full corpus returned to nominee.",
            benefitsHi = "60 वर्ष बाद ₹1,000–₹5,000 मासिक गारंटीड पेंशन, जीवनसाथी को पेंशन व नॉमिनी को पूरी राशि वापसी।",
            benefitAmountTextEn = "₹1,000–₹5,000 / mo",
            benefitAmountTextHi = "₹1,000–₹5,000 / माह",
            benefitAmountNumeric = 60_000L,
            officialUrl = "https://www.npscra.nsdl.co.in/scheme-details.php",
            sourceUrl = "https://www.pfrda.org.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Enroll through your savings bank branch or net-banking / mobile banking app.",
            offlineOfficeInfoHi = "अपनी बैंक शाखा या मोबाइल बैंकिंग ऐप से पंजीकरण करें।",
            ongoing = true,
            popularityScore = 88,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.BETWEEN, RuleValue.NumberRange(18.0, 40.0)),
                    RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(700_000.0))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Select Pension Slab", "पेंशन स्लैब चुनें", "Choose monthly pension goal (₹1k, ₹2k, ₹3k, ₹4k, or ₹5k).", "₹1,000 से ₹5,000 तक अपना पेंशन लक्ष्य चुनें।"),
                ApplicationStep(2, "Activate Auto-Debit", "ऑटो-डेबिट सक्रिय करें", "Link savings account at your bank branch or banking app for auto-debit.", "बैंक शाखा या ऐप में बचत खाते से ऑटो-डेबिट लिंक करें।")
            )
        ),

        // 8. PM Mudra Yojana
        Opportunity(
            id = "pm_mudra",
            slug = "pm-mudra-yojana",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM Mudra Yojana (Business Loan)",
            titleHi = "प्रधानमंत्री मुद्रा योजना (व्यापार ऋण)",
            providerEn = "Ministry of Finance (MUDRA)",
            providerHi = "वित्त मंत्रालय (मुद्रा)",
            sectorTag = "Business",
            summaryEn = "Collateral-free micro and small business loans up to ₹20 lakh (Shishu, Kishore, Tarun, Tarun Plus) for non-farm small enterprises.",
            summaryHi = "छोटे व्यापारियों और स्व-रोज़गार के लिए बिना गारंटी ₹20 लाख तक का व्यापार ऋण (शिशु, किशोर, तरुण श्रेणियाँ)।",
            benefitsEn = "Collateral-free credit from ₹50,000 (Shishu) up to ₹10–20 lakh (Tarun/Tarun Plus) via JanSamarth portal.",
            benefitsHi = "जनसमर्थ पोर्टल के माध्यम से ₹50,000 से ₹20 लाख तक बिना गारंटी व्यावसायिक ऋण।",
            benefitAmountTextEn = "Loan up to ₹20 Lakh",
            benefitAmountTextHi = "₹20 लाख तक ऋण",
            benefitAmountNumeric = 500_000L,
            officialUrl = "https://www.jansamarth.in",
            sourceUrl = "https://www.mudra.org.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Apply at any public/private bank, RRB, or MFI branch.",
            offlineOfficeInfoHi = "किसी भी बैंक या क्षेत्रीय ग्रामीण बैंक शाखा में आवेदन करें।",
            ongoing = true,
            popularityScore = 90,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.BETWEEN, RuleValue.NumberRange(18.0, 65.0)),
                    RuleNode.Condition(
                        "occupation",
                        RuleOperator.IN,
                        RuleValue.TextList(listOf("Self-Employed", "Business Owner", "Artisan", "Street Vendor", "Unemployed"))
                    )
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Check Eligibility on JanSamarth", "जनसमर्थ पर जांचें", "Register on jansamarth.in and select Business Activity Loan -> PMMY.", "jansamarth.in पर पंजीकरण कर PMMY चुनें।", "https://www.jansamarth.in"),
                ApplicationStep(2, "Submit Business Plan", "व्यापार योजना दें", "Upload quotation/project summary and pick your preferred bank branch.", "व्यापार विवरण अपलोड करें और अपनी बैंक शाखा चुनें।")
            )
        ),

        // 9. Stand-Up India
        Opportunity(
            id = "stand_up_india",
            slug = "stand-up-india-scheme",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "Stand-Up India Scheme",
            titleHi = "स्टैंड-अप इंडिया योजना",
            providerEn = "Department of Financial Services (SIDBI)",
            providerHi = "वित्तीय सेवा विभाग (सिडबी)",
            sectorTag = "Business",
            summaryEn = "Bank loans between ₹10 lakh and ₹1 crore for SC/ST and women entrepreneurs setting up greenfield enterprises in manufacturing, services, or trading.",
            summaryHi = "एससी/एसटी और महिला उद्यमियों को नया व्यवसाय (ग्रीनफील्ड उद्यम) शुरू करने हेतु ₹10 लाख से ₹1 करोड़ तक का बैंक ऋण।",
            benefitsEn = "Composite loan (₹10L–₹1Cr) covering up to 85% of project cost with 7-year repayment and RuPay credit card.",
            benefitsHi = "परियोजना लागत का 85% तक ऋण (₹10 लाख–₹1 करोड़), 7 वर्ष पुनर्भुगतान अवधि और रूपे कार्ड।",
            benefitAmountTextEn = "₹10 Lakh – ₹1 Crore",
            benefitAmountTextHi = "₹10 लाख – ₹1 करोड़",
            benefitAmountNumeric = 1_000_000L,
            officialUrl = "https://www.standupmitra.in",
            sourceUrl = "https://www.standupmitra.in",
            applyMode = ApplyMode.BOTH,
            ongoing = true,
            popularityScore = 82,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(18.0)),
                    RuleNode.AnyOf(
                        listOf(
                            RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                            RuleNode.Condition("category", RuleOperator.IN, RuleValue.TextList(listOf("SC", "ST")))
                        )
                    )
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.casteCert, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Register on StandUpMitra", "स्टैंडअप मित्र पर पंजीकरण", "Create applicant profile on standupmitra.in or JanSamarth.", "standupmitra.in या जनसमर्थ पर प्रोफ़ाइल बनाएँ।", "https://www.standupmitra.in"),
                ApplicationStep(2, "Select Bank Branch & Submit DPR", "डीपीआर जमा करें", "Attach Detailed Project Report for greenfield enterprise.", "नए व्यवसाय की विस्तृत परियोजना रिपोर्ट (DPR) जमा करें।")
            )
        ),

        // 10. PM Vishwakarma
        Opportunity(
            id = "pm_vishwakarma",
            slug = "pm-vishwakarma-yojana",
            type = OpportunityType.GOVT_SCHEME,
            level = OpportunityLevel.CENTRAL,
            titleEn = "PM Vishwakarma Yojana",
            titleHi = "प्रधानमंत्री विश्वकर्मा योजना",
            providerEn = "Ministry of MSME",
            providerHi = "सूक्ष्म, लघु और मध्यम उद्यम मंत्रालय",
            sectorTag = "Business",
            summaryEn = "End-to-end support for traditional artisans and craftspeople (18 trades: carpenter, tailor, blacksmith, potter, barber, cobbler, mason, etc.).",
            summaryHi = "18 पारंपरिक कारीगरों और शिल्पकारों (बढ़ई, दर्जी, लोहार, कुम्हार, नाई, राजमिस्त्री आदि) के लिए प्रशिक्षण, टूलकिट और सस्ता ऋण।",
            benefitsEn = "₹15,000 free toolkit e-voucher + ₹500/day skill training stipend + ₹1–3 lakh loan at 5% concessional interest.",
            benefitsHi = "₹15,000 टूलकिट ई-वाउचर + ₹500/दिन प्रशिक्षण भत्ता + 5% ब्याज पर ₹1–3 लाख तक ऋण।",
            benefitAmountTextEn = "₹15k Toolkit + ₹3L Loan",
            benefitAmountTextHi = "₹15k टूलकिट + ₹3L ऋण",
            benefitAmountNumeric = 115_000L,
            officialUrl = "https://pmvishwakarma.gov.in",
            sourceUrl = "https://pmvishwakarma.gov.in",
            applyMode = ApplyMode.BOTH,
            offlineOfficeInfoEn = "Free registration via your nearest Common Service Centre (CSC) with biometric verification.",
            offlineOfficeInfoHi = "नज़दीकी सीएससी (CSC) केंद्र पर निःशुल्क बायोमेट्रिक पंजीकरण कराएँ।",
            ongoing = true,
            popularityScore = 94,
            rules = RuleNode.All(
                listOf(
                    RuleNode.Condition("age", RuleOperator.MIN, RuleValue.NumberVal(18.0)),
                    RuleNode.Condition("occupation", RuleOperator.IN, RuleValue.TextList(listOf("Artisan", "Self-Employed", "Daily Wage")))
                )
            ),
            requiredDocuments = listOf(SeedCommonDocs.identityProof, SeedCommonDocs.rationCard, SeedCommonDocs.bankPassbook),
            applicationSteps = listOf(
                ApplicationStep(1, "Register at CSC / Portal", "सीएससी / पोर्टल पर पंजीकरण", "Visit CSC or pmvishwakarma.gov.in and choose your artisan trade.", "सीएससी या pmvishwakarma.gov.in पर अपना कारीगर व्यवसाय चुनें।", "https://pmvishwakarma.gov.in"),
                ApplicationStep(2, "3-Tier Verification", "सत्यापन", "Approval by Gram Panchayat/ULB, District Committee, and Screening Committee.", "ग्राम पंचायत/नगर निकाय और ज़िला समिति द्वारा सत्यापन।"),
                ApplicationStep(3, "Certificate & Toolkit", "प्रमाण पत्र और टूलकिट", "Complete 5-day training to receive Vishwakarma ID, ₹15k voucher, and loan eligibility.", "5 दिन के प्रशिक्षण के बाद प्रमाण पत्र व ₹15,000 टूलकिट वाउचर प्राप्त करें।")
            )
        )
    )
}
