package com.example.data.seed

object IndiaMasterData {
    val states: List<String> = listOf(
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
        "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
        "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
        "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
        "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
        "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
    )

    val districtsByState: Map<String, List<String>> = mapOf(
        "Uttar Pradesh" to listOf("Lucknow", "Varanasi", "Kanpur Nagar", "Prayagraj", "Agra", "Noida (Gautam Buddha Nagar)", "Gorakhpur"),
        "Maharashtra" to listOf("Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad", "Kolhapur"),
        "Bihar" to listOf("Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia"),
        "Karnataka" to listOf("Bengaluru Urban", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi"),
        "Tamil Nadu" to listOf("Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"),
        "Gujarat" to listOf("Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"),
        "Rajasthan" to listOf("Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer"),
        "Madhya Pradesh" to listOf("Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"),
        "West Bengal" to listOf("Kolkata", "Howrah", "Darjeeling", "Siliguri", "Durgapur"),
        "Delhi" to listOf("New Delhi", "Central Delhi", "South Delhi", "East Delhi", "West Delhi", "North Delhi"),
        "Telangana" to listOf("Hyderabad", "Warangal", "Nizamabad", "Karimnagar"),
        "Kerala" to listOf("Thiruvananthapuram", "Kochi (Ernakulam)", "Kozhikode", "Thrissur"),
        "Punjab" to listOf("Ludhiana", "Amritsar", "Jalandhar", "Patiala", "SAS Nagar (Mohali)"),
        "Haryana" to listOf("Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar"),
        "Odisha" to listOf("Bhubaneswar (Khordha)", "Cuttack", "Puri", "Sambalpur"),
        "Assam" to listOf("Kamrup Metro (Guwahati)", "Dibrugarh", "Silchar", "Jorhat")
    )

    fun districtsFor(state: String): List<String> =
        districtsByState[state] ?: listOf("State Capital / Headquarters", "Other District")

    val genders = listOf("Male", "Female", "Transgender")
    val areaTypes = listOf("Rural", "Urban")
    val categories = listOf("General", "OBC", "SC", "ST", "EWS")
    val rationCardTypes = listOf("None", "PHH", "AAY", "BPL")
    val houseOwnershipOptions = listOf("Pucca", "Kutcha", "None")
    val qualifications = listOf("Below 10th", "10th", "12th", "ITI", "Diploma", "UG", "PG", "PhD")
    val educationStreams = listOf("General", "Science", "Commerce", "Arts", "Engineering", "Medical", "Vocational")
    val occupations = listOf(
        "Student", "Farmer", "Unemployed", "Self-Employed",
        "Salaried-Govt", "Salaried-Private", "Business Owner",
        "Homemaker", "Daily Wage", "Artisan", "Street Vendor", "Retired"
    )
    val jobSectors = listOf("Both", "Govt", "Private")
    val skillSuggestions = listOf(
        "Computer Basics", "Accounting", "Data Entry", "Java/Kotlin", "Web Dev",
        "Tailoring", "Electrician", "Plumbing", "Carpentry", "Agri-Tech",
        "Retail Sales", "Driving", "Nursing/Healthcare", "Teaching"
    )

    data class IncomeSlab(val labelEn: String, val labelHi: String, val representativeInr: Long)
    val incomeSlabs = listOf(
        IncomeSlab("Below ₹1 Lakh", "₹1 लाख से कम", 80_000L),
        IncomeSlab("₹1L – ₹2.5 Lakh", "₹1 – ₹2.5 लाख", 180_000L),
        IncomeSlab("₹2.5L – ₹5 Lakh", "₹2.5 – ₹5 लाख", 350_000L),
        IncomeSlab("₹5L – ₹8 Lakh", "₹5 – ₹8 लाख", 650_000L),
        IncomeSlab("Above ₹8 Lakh", "₹8 लाख से अधिक", 1_000_000L)
    )
}
