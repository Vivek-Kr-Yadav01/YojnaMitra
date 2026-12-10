export interface IncomeSlab {
  labelEn: string;
  labelHi: string;
  representativeInr: number;
}

export const IndiaMasterData = {
  states: [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Delhi',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jammu & Kashmir',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal'
  ],

  districtsByState: {
    'Uttar Pradesh': [
      'Lucknow',
      'Varanasi',
      'Kanpur Nagar',
      'Prayagraj',
      'Agra',
      'Noida (Gautam Buddha Nagar)',
      'Gorakhpur'
    ],
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad', 'Kolhapur'],
    Bihar: ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga', 'Purnia'],
    Karnataka: ['Bengaluru Urban', 'Mysuru', 'Hubballi-Dharwad', 'Mangaluru', 'Belagavi'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
    Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar'],
    Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
    'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'],
    'West Bengal': ['Kolkata', 'Howrah', 'Darjeeling', 'Siliguri', 'Durgapur'],
    Delhi: [
      'New Delhi',
      'Central Delhi',
      'South Delhi',
      'East Delhi',
      'West Delhi',
      'North Delhi'
    ],
    Telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
    Kerala: ['Thiruvananthapuram', 'Kochi (Ernakulam)', 'Kozhikode', 'Thrissur'],
    Punjab: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'SAS Nagar (Mohali)'],
    Haryana: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Hisar'],
    Odisha: ['Bhubaneswar (Khordha)', 'Cuttack', 'Puri', 'Sambalpur'],
    Assam: ['Kamrup Metro (Guwahati)', 'Dibrugarh', 'Silchar', 'Jorhat']
  } as Record<string, string[]>,

  districtsFor(state: string): string[] {
    return this.districtsByState[state] ?? ['State Capital / Headquarters', 'Other District'];
  },

  genders: ['Male', 'Female', 'Transgender'],
  areaTypes: ['Rural', 'Urban'],
  categories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
  rationCardTypes: ['None', 'PHH', 'AAY', 'BPL'],
  houseOwnershipOptions: ['Pucca', 'Kutcha', 'None'],
  qualifications: ['Below 10th', '10th', '12th', 'ITI', 'Diploma', 'UG', 'PG', 'PhD'],
  educationStreams: [
    'General',
    'Science',
    'Commerce',
    'Arts',
    'Engineering',
    'Medical',
    'Vocational'
  ],
  occupations: [
    'Student',
    'Farmer',
    'Unemployed',
    'Self-Employed',
    'Salaried-Govt',
    'Salaried-Private',
    'Business Owner',
    'Homemaker',
    'Daily Wage',
    'Artisan',
    'Street Vendor',
    'Retired'
  ],
  jobSectors: ['Both', 'Govt', 'Private'],
  skillSuggestions: [
    'Computer Basics',
    'Accounting',
    'Data Entry',
    'Java/Kotlin',
    'Web Dev',
    'Tailoring',
    'Electrician',
    'Plumbing',
    'Carpentry',
    'Agri-Tech',
    'Retail Sales',
    'Driving',
    'Nursing/Healthcare',
    'Teaching'
  ],

  incomeSlabs: [
    { labelEn: 'Below ₹1 Lakh', labelHi: '₹1 लाख से कम', representativeInr: 80_000 },
    { labelEn: '₹1L – ₹2.5 Lakh', labelHi: '₹1 – ₹2.5 लाख', representativeInr: 180_000 },
    { labelEn: '₹2.5L – ₹5 Lakh', labelHi: '₹2.5 – ₹5 लाख', representativeInr: 350_000 },
    { labelEn: '₹5L – ₹8 Lakh', labelHi: '₹5 – ₹8 लाख', representativeInr: 650_000 },
    { labelEn: 'Above ₹8 Lakh', labelHi: '₹8 लाख से अधिक', representativeInr: 1_000_000 }
  ] as IncomeSlab[]
};
