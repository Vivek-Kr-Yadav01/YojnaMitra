package com.example.data.seed

import com.example.domain.model.RequiredDocument

object SeedCommonDocs {
    val identityProof = RequiredDocument(
        id = "doc_identity",
        nameEn = "Government Photo ID (Aadhaar / Voter ID)",
        nameHi = "सरकारी फोटो पहचान पत्र (आधार / वोटर आईडी)",
        howToGetEn = "Apply or update at your nearest Aadhaar Seva Kendra / CSC center. Never share Aadhaar inside YojanaMitra.",
        howToGetHi = "नज़दीकी आधार सेवा केंद्र या सीएससी से बनवाएँ/अपडेट कराएँ। योजनामित्र में कभी आधार नंबर न डालें।",
        howToGetUrl = "https://uidai.gov.in"
    )
    val incomeCert = RequiredDocument(
        id = "doc_income",
        nameEn = "Valid Income Certificate",
        nameHi = "वैध आय प्रमाण पत्र",
        howToGetEn = "Apply online via your State e-District portal or Tehsil / CSC center (takes 7–15 days).",
        howToGetHi = "अपने राज्य के ई-डिस्ट्रिक्ट पोर्टल या तहसील/सीएससी केंद्र से ऑनलाइन आवेदन करें (7–15 दिन लगते हैं)।",
        howToGetUrl = "https://services.india.gov.in"
    )
    val casteCert = RequiredDocument(
        id = "doc_caste",
        nameEn = "Caste / Category Certificate (SC/ST/OBC/EWS)",
        nameHi = "जाति / श्रेणी प्रमाण पत्र (SC/ST/OBC/EWS)",
        howToGetEn = "Obtain from Tehsildar / SDM office or State e-District online portal.",
        howToGetHi = "तहसीलदार / एसडीएम कार्यालय या राज्य ई-डिस्ट्रिक्ट पोर्टल से प्राप्त करें।",
        howToGetUrl = "https://services.india.gov.in"
    )
    val bankPassbook = RequiredDocument(
        id = "doc_bank",
        nameEn = "DBT-enabled Bank Account Passbook",
        nameHi = "डीबीटी (DBT) सक्रिय बैंक खाता पासबुक",
        howToGetEn = "Visit your bank branch to enable NPCI/DBT seeding. Enter bank details ONLY on the official govt portal.",
        howToGetHi = "बैंक शाखा में जाकर NPCI/DBT सीडिंग सक्रिय कराएँ। बैंक विवरण केवल आधिकारिक सरकारी पोर्टल पर ही भरें।",
        howToGetUrl = "https://www.npci.org.in"
    )
    val domicileCert = RequiredDocument(
        id = "doc_domicile",
        nameEn = "State Domicile / Residence Certificate",
        nameHi = "निवास प्रमाण पत्र (डोमिसाइल)",
        howToGetEn = "Apply via State e-District portal with electricity bill or ration card as address proof.",
        howToGetHi = "बिजली बिल या राशन कार्ड के साथ राज्य ई-डिस्ट्रिक्ट पोर्टल पर आवेदन करें।",
        howToGetUrl = "https://services.india.gov.in"
    )
    val landRecord = RequiredDocument(
        id = "doc_land",
        nameEn = "Land Ownership Record (Khatauni / 7/12 Extract)",
        nameHi = "भूमि अभिलेख (खतौनी / 7/12 उतारा)",
        howToGetEn = "Download digitally from your state Bhulekh portal or obtain from Patwari/Talathi.",
        howToGetHi = "अपने राज्य के भूलेख पोर्टल से डाउनलोड करें या पटवारी/तलाठी से प्राप्त करें।",
        howToGetUrl = "https://dilrmp.gov.in"
    )
    val rationCard = RequiredDocument(
        id = "doc_ration",
        nameEn = "Ration Card (BPL / AAY / PHH)",
        nameHi = "राशन कार्ड (बीपीएल / अंत्योदय / पीएचएच)",
        howToGetEn = "Apply or verify via NFSA / State Food & Civil Supplies portal.",
        howToGetHi = "एनएफएसए या राज्य खाद्य एवं रसद पोर्टल के माध्यम से बनवाएँ या सत्यापित करें।",
        howToGetUrl = "https://nfsa.gov.in"
    )
    val marksheet = RequiredDocument(
        id = "doc_marksheet",
        nameEn = "Latest Exam Marksheet & Bonafide Certificate",
        nameHi = "नवीनतम परीक्षा अंकपत्र और बोनाफाइड प्रमाण पत्र",
        howToGetEn = "Access verified digital marksheets on DigiLocker and get bonafide from your school/college.",
        howToGetHi = "डिजिलॉकर से डिजिटल अंकपत्र प्राप्त करें और स्कूल/कॉलेज से बोनाफाइड प्रमाण पत्र लें।",
        howToGetUrl = "https://www.digilocker.gov.in"
    )
    val disabilityCert = RequiredDocument(
        id = "doc_udid",
        nameEn = "UDID / Disability Certificate (40%+)",
        nameHi = "यूडीआईडी / दिव्यांगता प्रमाण पत्र (40%+)",
        howToGetEn = "Apply online on the Swavlamban UDID portal through your district medical board.",
        howToGetHi = "ज़िला मेडिकल बोर्ड के माध्यम से स्वावलंबन यूडीआईडी पोर्टल पर ऑनलाइन आवेदन करें।",
        howToGetUrl = "https://www.swavlambancard.gov.in"
    )
    val ageProof = RequiredDocument(
        id = "doc_age",
        nameEn = "Age Proof (Birth Certificate / 10th Marksheet)",
        nameHi = "आयु प्रमाण पत्र (जन्म प्रमाण पत्र / 10वीं अंकपत्र)",
        howToGetEn = "Obtain from Municipal Corporation / Gram Panchayat or DigiLocker.",
        howToGetHi = "नगर निगम / ग्राम पंचायत या डिजिलॉकर से प्राप्त करें।",
        howToGetUrl = "https://www.digilocker.gov.in"
    )
}
