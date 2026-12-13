export const themes = {
  heritage: ['ঐতিহ্য', 'Heritage', 'Green and cream, split hero'],
  campus: ['ক্যাম্পাস', 'Campus', 'Navy, full-width photo'],
  editorial: ['সম্পাদকীয়', 'Editorial', 'Burgundy, centered cover'],
  modern: ['আধুনিক', 'Modern', 'Indigo, reversed split hero'],
  garden: ['প্রাঙ্গণ', 'Garden', 'Terracotta, rounded media'],
};

export const sections = {
  home: ['প্রচ্ছদ', 'Home'],
  about: ['পরিচিতি', 'About'],
  academics: ['একাডেমিক', 'Academics'],
  admissions: ['ভর্তি', 'Admissions'],
  blog: ['ব্লগ', 'Blog'],
  gallery: ['গ্যালারি', 'Gallery'],
  results: ['ফলাফল', 'Results'],
  contact: ['যোগাযোগ', 'Contact'],
  notices: ['নোটিশ', 'Notices'],
  teachers: ['শিক্ষকমণ্ডলী', 'Teachers'],
  achievements: ['সাফল্য', 'Achievements'],
  archive: ['ফলাফল আর্কাইভ', 'Results Archive'],
  privacy: ['গোপনীয়তা', 'Privacy'],
  events: ['অনুষ্ঠান', 'Events'],
  facilities: ['সুযোগ-সুবিধা', 'Facilities'],
};

export const copyFields = {
  name: ['প্রতিষ্ঠানের নাম', 'Institution name'],
  headline: ['প্রচ্ছদের শিরোনাম', 'Homepage headline'],
  intro: ['প্রচ্ছদের পরিচিতি', 'Homepage introduction'],
  admissionNote: ['ভর্তি ঘোষণা', 'Admission announcement'],
  address: ['ঠিকানা', 'Address'],
  hours: ['অফিস সময়', 'Office hours'],
};

const bi = (bn, en = '') => ({ bn, en });
const item = (bn, en, body, bodyEn = '') => ({ title: bi(bn, en), body: bi(body, bodyEn) });
const page = (items) => ({ visible: true, items });

const madrasa = {
  theme: 'heritage',
  name: bi('নমুনা ক্যাডেট মাদরাসা', 'Sample Cadet Madrasa'),
  headline: bi('দ্বীনি ও আধুনিক শিক্ষার সমন্বয়', 'Islamic learning and modern education'),
  intro: bi('আরবি ও ইংলিশ ভার্সনের সমন্বিত পাঠ্যক্রম। বালক ও বালিকা শাখার পাশাপাশি রয়েছে নাজেরা ও হিফজুল কুরআন বিভাগ।', 'An integrated Arabic and English curriculum with boys’ and girls’ sections, Nazera, and Hifz.'),
  admissionNote: bi('নতুন শিক্ষাবর্ষে ভর্তি চলছে', 'Admissions are open'),
  address: bi('ঢাকা, বাংলাদেশ', 'Dhaka, Bangladesh'),
  hours: bi('শনিবার থেকে বৃহস্পতিবার, সকাল ৮টা থেকে রাত ৮টা', 'Saturday to Thursday, 8 am to 8 pm'),
  phone: '',
  logo: '',
  photo: '/assets/demo-campus.jpg',
  resultsUrl: '',
  portalUrl: '',
  pages: {
    about: page([
      item('প্রতিষ্ঠান পরিচিতি', 'Our institution', 'ইসলামী মূল্যবোধ, শৃঙ্খলা ও আধুনিক শিক্ষার মাধ্যমে শিক্ষার্থীদের সুদৃঢ় ভিত্তি গড়ে তোলা আমাদের লক্ষ্য।'),
      item('লক্ষ্য ও উদ্দেশ্য', 'Vision and mission', 'কুরআন ও সুন্নাহর আলোকে জীবন গঠন এবং বাংলা, আরবি ও ইংরেজি ভাষায় দক্ষতা অর্জন।'),
      item('প্রতিষ্ঠাতার বাণী', 'Founder’s message', 'শিক্ষকদের দিকনির্দেশনা ও অভিভাবকদের সহযোগিতায় প্রতিটি শিশুর সম্ভাবনা বিকাশে আমরা কাজ করি।'),
    ]),
    academics: page([
      item('সাধারণ বিভাগ', 'General studies', 'বালক ও বালিকা শাখায় বাংলা, আরবি, ইংরেজি, গণিত ও প্রাথমিক ইসলামী শিক্ষা।', 'Bangla, Arabic, English, mathematics, and foundational Islamic studies.'),
      item('নাজেরা বিভাগ', 'Nazera', 'মাখরাজ ও তাজবীদসহ দেখে দেখে কুরআন তিলাওয়াতের শিক্ষা।', 'Guided Quran recitation with correct pronunciation and Tajweed.'),
      item('হিফজুল কুরআন', 'Hifz', 'নতুন সবক, পুনরাবৃত্তি এবং শিক্ষকের তত্ত্বাবধানে কুরআন মুখস্থের চর্চা।', 'Memorization with guided lessons and regular revision.'),
    ]),
    admissions: page([
      item('ভর্তি প্রক্রিয়া', 'Admission process', 'অফিস থেকে ফরম সংগ্রহ করুন। প্রয়োজনীয় কাগজপত্র জমা, সাক্ষাৎকার ও মূল্যায়নের পর ভর্তি সম্পন্ন হবে।'),
      item('প্রয়োজনীয় কাগজপত্র', 'Required documents', 'শিক্ষার্থীর ছবি ও জন্মনিবন্ধন সনদের কপি এবং অভিভাবকের পরিচয়পত্রের কপি অফিসে জমা দিন।'),
    ]),
    blog: page([
      item('শিশুর ভাষা শেখার শুরু', 'Early language learning', 'শিশুর ওপর চাপ না দিয়ে আরবি ও ইংরেজি শেখার অনুশীলন নিয়ে অভিভাবকদের জন্য আলোচনা।'),
      item('তাজবীদ ও মাখরাজের গুরুত্ব', 'Tajweed and pronunciation', 'কুরআনের প্রতিটি হরফের সঠিক উচ্চারণ শেখার গুরুত্ব।'),
      item('চরিত্র গঠনে পরিবার ও শিক্ষকের ভূমিকা', 'Families and teachers', 'বাসা ও প্রতিষ্ঠানে সত্যবাদিতা, শৃঙ্খলা এবং সুন্দর আচরণের চর্চা।'),
    ]),
    gallery: page([
      item('ক্যাম্পাস ও শ্রেণিকক্ষ', 'Campus and classrooms', 'প্রতিষ্ঠানের ক্যাম্পাস ও শ্রেণিকক্ষের ছবি।'),
      item('নাজেরা ও হিফজ পাঠদান', 'Nazera and Hifz classes', 'শিক্ষকদের তত্ত্বাবধানে পাঠদানের মুহূর্ত।'),
      item('পুরস্কার ও সাংস্কৃতিক অনুষ্ঠান', 'Awards and school events', 'শিক্ষার্থীদের অনুষ্ঠান ও পুরস্কার বিতরণের স্মৃতি।'),
    ]),
    results: page([item('মূল্যায়ন ও ফলাফল', 'Assessment and results', 'সাধারণ বিভাগে লিখিত ও মৌখিক পরীক্ষা এবং নাজেরা ও হিফজ বিভাগে তিলাওয়াত ও নিয়মিত সবকের ভিত্তিতে মূল্যায়ন করা হয়।')]),
    contact: page([]),
    notices: page([
      item('ভর্তি বিজ্ঞপ্তি', 'Admission notice', 'সাধারণ, নাজেরা ও হিফজ বিভাগে ভর্তি সংক্রান্ত তথ্যের জন্য অফিসে যোগাযোগ করুন।'),
      item('অভিভাবক সভা', 'Guardian meeting', 'সভার সময়সূচি জানতে মাদরাসা অফিসে যোগাযোগ করুন।'),
    ]),
    teachers: page([
      item('প্রতিষ্ঠাতা ও প্রিন্সিপাল', 'Founder and principal', 'প্রতিষ্ঠানের প্রধান শিক্ষক ও প্রশাসক।'),
      item('বিভাগীয় শিক্ষক প্যানেল', 'Teaching teams', 'সাধারণ, নাজেরা ও হিফজ বিভাগের শিক্ষকবৃন্দ।'),
    ]),
    achievements: page([item('শিক্ষার্থীদের অগ্রগতি', 'Student progress', 'হিফজ সমাপন এবং আরবি, বাংলা ও ইংরেজি ভাষায় দক্ষতার চর্চা।')]),
    archive: page([item('পরীক্ষার ফলাফল আর্কাইভ', 'Examination archive', 'প্রকাশিত ফলাফলের জন্য প্রতিষ্ঠানের ফলাফল পোর্টাল দেখুন।')]),
    events: page([
      item('হিফজ সমাপনী অনুষ্ঠান', 'Hifz graduation', 'হিফজ সম্পন্নকারী শিক্ষার্থীদের সম্মাননা।'),
      item('হামদ, নাত ও কিরাত', 'Recitation and cultural programs', 'শিক্ষার্থীদের অংশগ্রহণে সাংস্কৃতিক আয়োজন।'),
    ]),
    facilities: page([
      item('শীতাতপ নিয়ন্ত্রিত শ্রেণিকক্ষ', 'Air-conditioned classrooms', 'আরামদায়ক পরিবেশে পাঠদানের ব্যবস্থা।'),
      item('ক্যাম্পাস নিরাপত্তা', 'Campus security', 'নিয়ন্ত্রিত প্রবেশপথ ও ক্যাম্পাস পর্যবেক্ষণ।'),
      item('বিকল্প বিদ্যুৎ', 'Backup electricity', 'পাঠদানের জন্য বিকল্প বিদ্যুৎ সুবিধা।'),
      item('অভিজ্ঞ শিক্ষক', 'Experienced teachers', 'বিষয়ভিত্তিক পাঠদান ও শিক্ষার্থীদের তত্ত্বাবধান।'),
    ]),
    privacy: page([item('ওয়েবসাইটে পাঠানো তথ্য', 'Information submitted here', 'যোগাযোগের ফরমে দেওয়া তথ্য সংশ্লিষ্ট প্রতিষ্ঠানের ওয়েবসাইট সম্পাদক দেখতে পারেন। এই ডেমোতে প্রকৃত শিক্ষার্থীর সংবেদনশীল তথ্য পাঠাবেন না।', 'The institution’s website editor can read contact submissions. Please use sample information in this demo.')]),
  },
};

const school = {
  theme: 'campus',
  name: bi('প্রগতি মডেল স্কুল', 'Progoti Model School'),
  headline: bi('শেখার আনন্দ, বেড়ে ওঠার সুযোগ', 'A joyful place to learn and grow'),
  intro: bi('শ্রেণিকক্ষ, খেলাধুলা ও সৃজনশীল কার্যক্রমে শিক্ষার্থীদের প্রতিভা বিকাশের সুযোগ।', 'Classroom learning, sports, and creative activities help students develop their talents.'),
  admissionNote: bi('ভর্তি সংক্রান্ত তথ্য', 'Admission information'),
  address: bi('ঢাকা, বাংলাদেশ', 'Dhaka, Bangladesh'),
  hours: bi('', ''),
  phone: '',
  logo: '',
  photo: '/assets/demo-campus.jpg',
  resultsUrl: '',
  portalUrl: '',
  pages: {
    ...Object.fromEntries(Object.keys(sections).filter(key => key !== 'home').map(key => [key, { visible: false, items: [] }])),
    about: page([item('আমাদের স্কুল', 'About our school', 'প্রাথমিক শিক্ষার জন্য একটি উদাহরণ স্কুল।', 'A sample primary school website.')]),
    academics: page([item('প্রাথমিক বিভাগ', 'Primary school', 'বাংলা, ইংরেজি, গণিত ও বিজ্ঞান পাঠদান।', 'Bangla, English, mathematics, and science.')]),
    admissions: page([item('ভর্তি প্রক্রিয়া', 'Admission process', 'অফিস থেকে ভর্তি ফরম সংগ্রহ করুন।', 'Collect the admission form from the school office.')]),
    contact: page([]),
    privacy: page(madrasa.pages.privacy.items),
  },
};

export const demoSites = { 'as-sunna': madrasa, 'progoti-school': school };
