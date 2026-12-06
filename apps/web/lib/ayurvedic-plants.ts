export interface AyurvedicPlant {
  id: string;
  name: string;
  sanskritName: string;
  botanicalName: string;
  category: string;
  categoryKey: 'vitality' | 'brain' | 'immunity' | 'digestion' | 'skin' | 'joints' | 'heart';
  icon: string;
  doshaMatrix: {
    vata: 'reduces' | 'increases' | 'neutral';
    pitta: 'reduces' | 'increases' | 'neutral';
    kapha: 'reduces' | 'increases' | 'neutral';
    summary: string;
  };
  rasaGuna: {
    rasa: string;
    virya: string;
    vipaka: string;
  };
  benefits: string[];
  whereAndWhen: {
    whenToUse: string;
    whereToUse: string;
    seasonalRitucharya: string;
    symptomsAddressed: string[];
  };
  classicalCitation: {
    verse: string;
    source: string;
    translation: string;
  };
  preparationRecipe: {
    title: string;
    steps: [string, string, string];
    note: string;
    precautions: string;
  };
  sources: string[];
}

export const AYURVEDIC_PLANTS: AyurvedicPlant[] = [
  {
    id: 'ashwagandha',
    name: 'Ashwagandha',
    sanskritName: 'अश्वगन्धा (Ashwagandha)',
    botanicalName: 'Withania somnifera',
    category: 'Rasayana (Vitality & Stress Support)',
    categoryKey: 'vitality',
    icon: '🌿',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'increases',
      kapha: 'reduces',
      summary: 'Pacifies Vata (air) and Kapha (heaviness); heating potency (Ushna) may increase Pitta (heat) in excess.',
    },
    rasaGuna: {
      rasa: 'Tikta (Bitter), Katu (Pungent), Kashaya (Astringent)',
      virya: 'Ushna (Heating potency)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'May help reduce everyday stress and tension; some clinical studies show modest reductions in serum cortisol.',
      'Traditionally used as a Balya (strength tonic) to support stamina and physical recovery.',
      'May help support calm, restful sleep when taken warm in the evening.',
      'Traditionally used as a Rasayana (rejuvenating herb) to nourish nervous tissue.',
    ],
    whereAndWhen: {
      whenToUse: 'Evening, 30–45 minutes before bedtime after a light dinner',
      whereToUse: 'Nervous tissue (Majja Dhatu), muscles (Mamsa), and general vitality (Ojas)',
      seasonalRitucharya: 'Best suited to cool Autumn and Winter (Hemanta & Shishira Ritu)',
      symptomsAddressed: [
        'Everyday stress & tension',
        'Restless sleep',
        'General fatigue & low stamina',
        'Mild Vata-related stiffness',
      ],
    },
    classicalCitation: {
      verse: 'अश्वगन्धाऽनिलश्लेष्मश्वित्रशोथक्षयापहा । बल्या रसायनी तिक्ता कषायोष्णाऽतिशुक्रला ॥',
      source: 'Bhavaprakasha Nighantu, Guduchyadi Varga, Verses 189–190',
      translation:
        'Ashwagandha helps relieve Vata and Kapha imbalances, swelling, and tissue weakness. It is strength-promoting, rejuvenating, bitter and astringent in taste, heating in potency, and deeply nourishing to vitality.',
    },
    preparationRecipe: {
      title: 'Ashwagandha Ksheerapaka (Herbal Milk)',
      steps: [
        'Stir 3–6 g (about 1/2 to 1 tsp) root Churna (powder) into 1 cup warm cow’s or almond milk with 1/2 tsp ghee (Anupana carrier).',
        'Simmer gently for 3–5 minutes with a pinch of cardamom until smooth and fragrant.',
        'Drink warm once daily in the evening, 30–45 minutes before bedtime.',
      ],
      note: 'Standard adult dose: 3–6 g root powder daily (Ayurvedic Pharmacopoeia of India).',
      precautions:
        'Avoid during pregnancy or breastfeeding. Check for interactions if taking thyroid hormones, sedatives, blood-sugar, or blood-pressure medicines, or if you have hyperthyroidism, autoimmune disease, or stomach ulcers. Stop and see a doctor if nausea, rash, liver discomfort, or rapid heartbeat occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. I — Ashwagandha',
      'Bhavaprakasha Nighantu, Guduchyadi Varga, vv. 189–190',
      'Dravyaguna Vijnana (Prof. P.V. Sharma)',
    ],
  },
  {
    id: 'tulsi',
    name: 'Tulsi (Holy Basil)',
    sanskritName: 'तुलसी • सुरसा (Surasa)',
    botanicalName: 'Ocimum sanctum',
    category: 'Pranavaha (Respiratory & Immune Support)',
    categoryKey: 'immunity',
    icon: '🍃',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'increases',
      kapha: 'reduces',
      summary: 'Pacifies Kapha (mucus) and Vata (cold); heating potency (Ushna) may increase Pitta (heat/acidity).',
    },
    rasaGuna: {
      rasa: 'Katu (Pungent), Tikta (Bitter)',
      virya: 'Ushna (Heating potency)',
      vipaka: 'Katu (Pungent post-digestive effect)',
    },
    benefits: [
      'May help clear mild seasonal throat or chest mucus and support easy breathing.',
      'Traditionally used to support natural immune defenses during weather shifts.',
      'May help gently kindle Agni (digestive fire) and ease bloating after heavy meals.',
      'Some small studies suggest mild support for healthy blood-sugar and stress balance.',
    ],
    whereAndWhen: {
      whenToUse: 'Morning on an empty stomach, or mid-afternoon between meals',
      whereToUse: 'Respiratory channels (Pranavaha Srotas), throat, sinuses, and stomach',
      seasonalRitucharya: 'Helpful during seasonal transitions (Ritu Sandhi), Monsoon (Varsha), and Winter',
      symptomsAddressed: [
        'Mild cough & chest congestion',
        'Morning sinus heaviness',
        'Seasonal throat scratchiness',
        'Sluggish appetite',
      ],
    },
    classicalCitation: {
      verse: 'तुलसी कटुका तिक्ता हृद्योष्णा दाहपित्तकृत् । दीपनी कुष्ठकृच्छ्रास्रपार्श्वरुक्कफवातजित् ॥',
      source: 'Bhavaprakasha Nighantu, Pushpa Varga, Verse 63',
      translation:
        'Tulsi is pungent, bitter, heart-pleasing, and heating, and can increase burning and Pitta. It kindles digestive fire and helps relieve cough, side discomfort, and disorders of Kapha and Vata.',
    },
    preparationRecipe: {
      title: 'Tulsi Phanta (Warm Leaf Infusion)',
      steps: [
        'Steep 1–3 g (1/2 to 1 tsp) crushed dried leaves—or 5–8 fresh leaves—in 1 cup boiled water covered for 5 minutes.',
        'Strain and cool to lukewarm, then stir in 1 tsp raw honey (Anupana carrier; never add honey to boiling water).',
        'Sip once or twice daily, best in the morning on an empty stomach.',
      ],
      note: 'Standard adult dose: 1–3 g dried leaf powder or 5–10 ml fresh juice daily (API).',
      precautions:
        'Avoid large medicinal doses during pregnancy, breastfeeding, or active bleeding disorders. May interact with blood thinners (anticoagulants), antiplatelets, and blood-sugar medicines; stop 2 weeks before surgery. Stop and see a doctor if unusual bruising, dizziness, or heartburn occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. II — Tulasi',
      'Bhavaprakasha Nighantu, Pushpa Varga, v. 63',
    ],
  },
  {
    id: 'brahmi',
    name: 'Brahmi (Water Hyssop)',
    sanskritName: 'ब्राह्मी (Brahmi)',
    botanicalName: 'Bacopa monnieri',
    category: 'Medhya Rasayana (Memory & Focus Support)',
    categoryKey: 'brain',
    icon: '🧠',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'reduces',
      kapha: 'reduces',
      summary: 'Tridoshaghna (balances all three doshas), especially cooling Pitta (heat) and calming Vata (restlessness).',
    },
    rasaGuna: {
      rasa: 'Tikta (Bitter), Kashaya (Astringent)',
      virya: 'Sheeta (Cooling potency)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'Some clinical studies suggest it may help support memory recall, learning, and attention.',
      'Traditionally used as a Medhya Rasayana (brain tonic) to ease mental fatigue.',
      'Cooling potency may help calm irritability, restlessness, and everyday worry.',
      'Traditionally noted as Swarya (supportive of voice clarity and calm expression).',
    ],
    whereAndWhen: {
      whenToUse: 'Morning on an empty stomach 20 minutes before breakfast or study',
      whereToUse: 'Nervous system (Majja Dhatu), memory, and cognitive focus',
      seasonalRitucharya: 'Suitable year-round, especially helpful in warm Summer (Grishma Ritu)',
      symptomsAddressed: [
        'Mild forgetfulness & mental fog',
        'Study or work fatigue',
        'Stress-related restlessness',
        'Mental overstimulation',
      ],
    },
    classicalCitation: {
      verse: 'ब्राह्मी हिमा सरा तिक्ता लघुर्मेध्या च शीतला । कषाया मधुरा स्वादुपाकाऽयुष्या रसायनी ॥',
      source: 'Bhavaprakasha Nighantu, Guduchyadi Varga, Verses 279–281',
      translation:
        'Brahmi is cooling, mild-laxative, bitter, light to digest, intellect-promoting (Medhya), astringent-sweet, sweet after digestion, longevity-supporting, and rejuvenating.',
    },
    preparationRecipe: {
      title: 'Brahmi Medhya Ghee Paste',
      steps: [
        'Mix 1–3 g (1/4 to 1/2 tsp) dried Brahmi Churna (powder) into 1 tsp warm A2 ghee (fat-soluble Anupana carrier).',
        'Consume smoothly and follow with 1/2 cup lukewarm water.',
        'Take once daily in the morning 20 minutes before breakfast.',
      ],
      note: 'Standard adult dose: 1–3 g dried plant powder or 10–20 ml fresh juice daily (API).',
      precautions:
        'Avoid during pregnancy or breastfeeding due to limited clinical safety data. May interact with thyroid hormone drugs, sedatives, or cholinergic medications, and may slow heart rate or aggravate stomach ulcers. Stop and see a doctor if nausea, abdominal cramps, or unusual fatigue develops. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. II — Brahmi (Bacopa monnieri)',
      'Bhavaprakasha Nighantu, Guduchyadi Varga, vv. 279–281',
    ],
  },
  {
    id: 'shatavari',
    name: 'Shatavari',
    sanskritName: 'शतावरी • बहुसुता (Shatavari)',
    botanicalName: 'Asparagus racemosus',
    category: 'Rasayana (Nourishment & Cooling Tonic)',
    categoryKey: 'vitality',
    icon: '🌸',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'reduces',
      kapha: 'increases',
      summary: 'Cools Pitta (heat/acidity) and nourishes Vata (dryness); heavy, sweet nature may increase Kapha (mucus) in excess.',
    },
    rasaGuna: {
      rasa: 'Madhura (Sweet), Tikta (Bitter)',
      virya: 'Sheeta (Cooling potency)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'Traditionally used to support women’s reproductive wellness, lactation, and hormonal comfort.',
      'Cooling and soothing qualities may help calm mild stomach acidity and heartburn.',
      'May help nourish dry skin, mucous linings, and physical recovery.',
      'Used as a gentle Rasayana (rejuvenating tonic) during hot seasons or fatigue.',
    ],
    whereAndWhen: {
      whenToUse: 'Mid-morning between meals or in the evening before dinner',
      whereToUse: 'Reproductive tissues (Shukra/Artava Dhatus), stomach lining, and hydration',
      seasonalRitucharya: 'Ideal in Summer (Grishma Ritu) and early Autumn heat (Sharad Ritu)',
      symptomsAddressed: [
        'Mild acid reflux & heartburn',
        'Menstrual or menopausal discomfort',
        'Dryness & tissue depletion',
        'Heat-related restlessness',
      ],
    },
    classicalCitation: {
      verse: 'शतावरी गुरुः शीता तिक्ता स्वाद्वी रसायनी । मेधाऽग्निपुष्टिदा स्निग्धा नेत्र्या गुल्मातिसारजित् ॥',
      source: 'Bhavaprakasha Nighantu, Guduchyadi Varga, Verse 186',
      translation:
        'Shatavari is heavy, cooling, bitter-sweet, and rejuvenating. It supports memory, digestion, nourishment, unctuous hydration, eye health, and relief from abdominal discomfort and loose stools.',
    },
    preparationRecipe: {
      title: 'Cooling Shatavari Cardamom Milk',
      steps: [
        'Whisk 3–6 g (1/2 to 1 tsp) Shatavari root Churna (powder) into 1 cup warm milk (Anupana carrier) with a pinch of cardamom.',
        'Simmer gently for 3–4 minutes until smooth and fragrant.',
        'Drink lukewarm once or twice daily between meals or before evening dinner.',
      ],
      note: 'Standard adult dose: 3–6 g root powder daily (Ayurvedic Pharmacopoeia of India).',
      precautions:
        'Consult a doctor before use in pregnancy, kidney disease, or estrogen-sensitive conditions; avoid if allergic to asparagus. May interact with diuretics or lithium. Stop and see a doctor if heavy mucus congestion, bloating, or allergic rash occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. IV — Shatavari',
      'Bhavaprakasha Nighantu, Guduchyadi Varga, v. 186',
    ],
  },
  {
    id: 'neem',
    name: 'Neem (Nimba)',
    sanskritName: 'निम्ब • अरिष्ट (Nimba)',
    botanicalName: 'Azadirachta indica',
    category: 'Raktashodhaka (Skin & Cooling Support)',
    categoryKey: 'skin',
    icon: '🌿',
    doshaMatrix: {
      vata: 'increases',
      pitta: 'reduces',
      kapha: 'reduces',
      summary: 'Strongly cools Pitta (heat/redness) and reduces Kapha (oil/mucus); dry, bitter nature may increase Vata (dryness).',
    },
    rasaGuna: {
      rasa: 'Tikta (Bitter), Kashaya (Astringent)',
      virya: 'Sheeta (Cooling potency)',
      vipaka: 'Katu (Pungent post-digestive effect)',
    },
    benefits: [
      'Traditionally used in Ayurveda to cool excess Pitta heat and support clear skin.',
      'External leaf pastes may help soothe minor blemishes, skin redness, and itching.',
      'Traditionally used for oral and gum hygiene in classical dental routines.',
      'Some preliminary studies suggest mild support for healthy blood-glucose balance.',
    ],
    whereAndWhen: {
      whenToUse: 'Short internal courses in the morning; external pastes in the evening',
      whereToUse: 'Skin epidermis, oral cavity, and Pitta-Kapha balance',
      seasonalRitucharya: 'Traditionally used during Spring (Vasanta Ritu) and warm Summer months',
      symptomsAddressed: [
        'Mild blemishes & skin redness',
        'Minor skin itching',
        'Gum & oral care support',
        'Excess internal Pitta heat',
      ],
    },
    classicalCitation: {
      verse: 'निम्बः शीतो लघुर्ग्राही कटुपाकोऽग्निवातनुत् । अहृद्यः श्रमतृट्कासज्वरारुचिकृमिप्रणुत् ॥',
      source: 'Bhavaprakasha Nighantu, Guduchyadi Varga, Verse 82',
      translation:
        'Neem is cooling, light, absorbent, and pungent after digestion. Though bitter to the taste, it helps relieve fatigue, excessive thirst, cough, fever, poor appetite, and parasitic complaints.',
    },
    preparationRecipe: {
      title: 'Neem Paste (External) & Short Internal Use',
      steps: [
        'External skin pack: blend 1/2 tsp organic Neem leaf Churna (powder) with 1 tbsp rosewater (Anupana carrier) into a paste, apply for 10 minutes in the evening, then rinse cool.',
        'Internal (only short courses up to 2 weeks): stir 1–2 g (about 1/4 tsp) leaf powder into 1/2 cup lukewarm water.',
        'Take internal doses once daily before breakfast with breaks between cycles.',
      ],
      note: 'Standard API dose: 2–4 g leaf powder (or 1–3 g bark powder); API designates leaf decoction for external use.',
      precautions:
        'Strictly avoid internal Neem during pregnancy, while trying to conceive, while breastfeeding, and in infants or young children. May interact with diabetes medicines, immunosuppressants, or lithium. Stop immediately and see a doctor if vomiting, jaundice, drowsiness, or skin irritation appears. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. II — Nimba (Leaf & Stem Bark)',
      'Bhavaprakasha Nighantu, Guduchyadi Varga, v. 82',
    ],
  },
  {
    id: 'triphala',
    name: 'Triphala (Three Fruits)',
    sanskritName: 'त्रिफला (हरीतकी + बिभीतक + आमलकी)',
    botanicalName: 'Terminalia chebula, Terminalia bellirica, Phyllanthus emblica',
    category: 'Deepana & Rasayana (Digestive Support)',
    categoryKey: 'digestion',
    icon: '🥣',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'reduces',
      kapha: 'reduces',
      summary: 'Tridoshic classic: balances Vata (irregularity), Pitta (heat), and Kapha (heaviness) when dosed gently.',
    },
    rasaGuna: {
      rasa: 'Five tastes — Kashaya (Astringent), Amla (Sour), Tikta (Bitter), Katu (Pungent), Madhura (Sweet); lacks salt',
      virya: 'Anushna-sheeta (Balanced, neither overly hot nor cold)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'May help promote gentle, regular bowel movements without harsh stimulant dependency.',
      'Traditionally used to support healthy Agni (digestive fire) and ease mild bloating.',
      'Rich in natural tannins and polyphenols that may help support antioxidant wellness.',
      'Traditionally described as Chakshushya (supportive of eye comfort and vision).',
    ],
    whereAndWhen: {
      whenToUse: 'Nightly 30–45 minutes before sleep, or morning with honey/ghee as a tonic',
      whereToUse: 'Gastrointestinal tract, colon (Pakvashaya), and eyes',
      seasonalRitucharya: 'Generally suitable year-round in moderate, tailored doses',
      symptomsAddressed: [
        'Occasional sluggish bowels',
        'Mild gas & bloating',
        'Heaviness after meals',
        'Eye fatigue support',
      ],
    },
    classicalCitation: {
      verse: 'पथ्याबिभीतधात्रीणां फलैः स्यात्त्रिफला समैः । ... त्रिफला कफपित्तघ्नी मेहकुष्ठहरा सरा । चक्षुष्या दीपनी रुच्या विषमज्वरनाशिनी ॥',
      source: 'Bhavaprakasha Nighantu, Haritakyadi Varga, Verses 39–40',
      translation:
        'Equal parts of Haritaki, Vibhitaki, and Amalaki make Triphala. It balances Kapha and Pitta, supports gentle bowel movement, benefits eyesight, kindles digestion, improves appetite, and helps ease intermittent fevers.',
    },
    preparationRecipe: {
      title: 'Nightly Triphala Warm Infusion',
      steps: [
        'Stir 3–6 g (1/2 to 1 tsp) Triphala Churna (powder) into 200 ml hot water (Anupana carrier).',
        'Cover and let steep for 8–10 minutes until comfortably warm.',
        'Drink once nightly 30–45 minutes before sleep (start with 1/2 tsp to assess bowel sensitivity).',
      ],
      note: 'Standard adult dose: 3–6 g powder daily (Ayurvedic Formulary of India).',
      precautions:
        'Avoid during pregnancy, breastfeeding, acute diarrhea, dehydration, or active inflammatory bowel flare-ups. May interact with blood thinners, diabetes medications, and drugs processed by liver enzymes. Stop and see a doctor if cramping, watery diarrhea, or rectal bleeding occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Formulary of India (AFI) — Triphala Churna',
      'Bhavaprakasha Nighantu, Haritakyadi Varga, vv. 39–40',
    ],
  },
  {
    id: 'haridra',
    name: 'Haridra (Turmeric)',
    sanskritName: 'हरिद्रा • काञ्चनी (Haridra)',
    botanicalName: 'Curcuma longa',
    category: 'Vishaghna & Sandhaniya (Joint & Skin Support)',
    categoryKey: 'joints',
    icon: '✨',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'increases',
      kapha: 'reduces',
      summary: 'Pacifies Kapha (mucus) and Vata (stiffness); heating potency (Ushna) may increase Pitta (heat/acidity) in high doses.',
    },
    rasaGuna: {
      rasa: 'Tikta (Bitter), Katu (Pungent)',
      virya: 'Ushna (Heating potency)',
      vipaka: 'Katu (Pungent post-digestive effect)',
    },
    benefits: [
      'Some clinical studies suggest curcuminoids may help ease mild joint stiffness and everyday inflammation.',
      'Traditionally used as Varnya (skin-brightening) and in minor superficial skin care.',
      'Warming quality may help support throat comfort and clear damp Kapha sluggishness.',
      'Acts as a culinary antioxidant supporting healthy digestion when cooked with fats.',
    ],
    whereAndWhen: {
      whenToUse: 'Evening before bed or with meals, especially after physical exertion',
      whereToUse: 'Joints, blood plasma (Rasa Dhatu), throat, and skin',
      seasonalRitucharya: 'Helpful in damp Monsoon (Varsha) and cold Winter months (Shishira Ritu)',
      symptomsAddressed: [
        'Mild joint stiffness & soreness',
        'Post-exercise muscle fatigue',
        'Dull or uneven skin tone',
        'Seasonal throat tickles',
      ],
    },
    classicalCitation: {
      verse: 'हरिद्रा कटुका तिक्ता रूक्षोष्णा कफपित्तनुत् । वर्ण्या त्वग्दोषमेहास्रशोथपाण्डुव्रणापहा ॥',
      source: 'Bhavaprakasha Nighantu, Haritakyadi Varga, Verse 197',
      translation:
        'Haridra is pungent, bitter, dry, and heating; it clears Kapha-Pitta stagnation, supports bright skin complexion, and helps relieve skin troubles, swelling, anemia, and wounds.',
    },
    preparationRecipe: {
      title: 'Haridra Dugdha (Warm Golden Milk)',
      steps: [
        'Simmer 1–3 g (about 1/2 tsp) turmeric Churna (powder) with a pinch of black pepper in 1 cup milk and 1/2 tsp ghee (Anupana carriers) for 5 minutes.',
        'Strain into a mug and allow it to cool slightly before sipping.',
        'Drink warm once daily in the evening after dinner or before bedtime.',
      ],
      note: 'Standard adult dose: 1–3 g dried rhizome powder daily (Ayurvedic Pharmacopoeia of India).',
      precautions:
        'Avoid concentrated medicinal doses during pregnancy, breastfeeding, gallstones, bile-duct obstruction, or before surgery. May interact with blood thinners, antiplatelets, diabetes drugs, and stomach-acid medicines. Stop and see a doctor if persistent heartburn, nausea, yellowing skin, or easy bruising develops. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. I — Haridra',
      'Bhavaprakasha Nighantu, Haritakyadi Varga, v. 197',
    ],
  },
  {
    id: 'amalaki',
    name: 'Amalaki (Amla / Indian Gooseberry)',
    sanskritName: 'आमलकी • धात्री (Dhatri)',
    botanicalName: 'Phyllanthus emblica',
    category: 'Supreme Rasayana (Immunity & Vitality)',
    categoryKey: 'vitality',
    icon: '🍏',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'reduces',
      kapha: 'reduces',
      summary: 'Tridoshahara: sourness calms Vata, sweet-coolness pacifies Pitta, and astringency balances Kapha.',
    },
    rasaGuna: {
      rasa: 'Amla (Sour) primary, with Madhura (Sweet), Kashaya (Astringent), Tikta (Bitter), Katu (Pungent)',
      virya: 'Sheeta (Cooling potency)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'Rich natural source of Vitamin C and polyphenols that may help support normal immune function.',
      'Cooling and sweet post-digestive nature may help soothe mild acid stomach discomfort.',
      'Traditionally revered as a daily Rasayana (tonic) supporting vision, hair, and vitality.',
      'Some clinical studies suggest modest support for healthy blood-lipid and glucose levels.',
    ],
    whereAndWhen: {
      whenToUse: 'Morning on an empty stomach, 20 minutes before breakfast',
      whereToUse: 'Body tissues (Dhatus), digestion, liver, eyes, and hair roots',
      seasonalRitucharya: 'Valued year-round, especially in Autumn heat, Winter, and Spring',
      symptomsAddressed: [
        'Low everyday stamina',
        'Mild hyperacidity',
        'Dull hair or eye fatigue',
        'Seasonal immune support',
      ],
    },
    classicalCitation: {
      verse: 'हन्ति वातं तदम्लत्वात्पित्तं माधुर्यशैत्यतः । कफं रूक्षकषायत्वात्फलं धात्र्यास्त्रिदोषजित् ॥',
      source: 'Bhavaprakasha Nighantu, Haritakyadi Varga, Verses 38–40',
      translation:
        'Amalaki pacifies Vata by its sour taste, Pitta by its sweetness and cooling potency, and Kapha by its dryness and astringency—thus balancing all three doshas.',
    },
    preparationRecipe: {
      title: 'Morning Amalaki & Honey Tonic',
      steps: [
        'Mix 3–6 g (1/2 to 1 tsp) Amalaki Churna (powder)—or 10–20 ml fresh juice—into 1/2 cup lukewarm water with 1 tsp raw honey (Anupana carrier).',
        'Stir thoroughly without overheating to preserve natural Vitamin C.',
        'Sip once daily in the morning 20 minutes before breakfast.',
      ],
      note: 'Standard adult dose: 3–6 g dried fruit powder or 10–20 ml fresh juice daily (API).',
      precautions:
        'Consult a doctor before medicinal use if pregnant, breastfeeding, or scheduled for surgery, as Amla may mildly affect blood clotting. Monitor closely if taking blood thinners or diabetes medications. Stop and see a doctor if stomach pain, dizziness, or unusual bleeding occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. I — Amalaki',
      'Bhavaprakasha Nighantu, Haritakyadi Varga, vv. 38–40',
    ],
  },
  {
    id: 'guduchi',
    name: 'Guduchi (Giloy / Amrita)',
    sanskritName: 'गुडूची • अमृता (Guduchi)',
    botanicalName: 'Tinospora cordifolia',
    category: 'Jvaraghna & Rasayana (Immune Support)',
    categoryKey: 'immunity',
    icon: '🌱',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'reduces',
      kapha: 'reduces',
      summary: 'Classical Tridoshahara: despite mildly heating potency (Ushna), its bitter taste and sweet Vipaka (after-effect) help balance all three doshas.',
    },
    rasaGuna: {
      rasa: 'Tikta (Bitter), Kashaya (Astringent), Katu (Pungent)',
      virya: 'Ushna (Mildly heating potency)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'Traditionally revered as Amrita to help support balanced immune resilience and recovery.',
      'Some studies suggest it may help ease seasonal allergic sneezing and nasal discomfort.',
      'Traditionally used to support gentle Agni (digestion) and healthy joint comfort.',
      'May help support healthy glucose metabolism when used responsibly alongside clinical care.',
    ],
    whereAndWhen: {
      whenToUse: 'Morning and late afternoon 20 minutes before meals during seasonal changes',
      whereToUse: 'Immune system, liver metabolism, digestion, and joints',
      seasonalRitucharya: 'Commonly used during Monsoon (Varsha) and seasonal weather shifts',
      symptomsAddressed: [
        'Post-illness weakness',
        'Seasonal allergies & sniffles',
        'Mild joint stiffness',
        'Sluggish digestion',
      ],
    },
    classicalCitation: {
      verse: 'गुडूची कटुका तिक्ता स्वादुपाका रसायनी । संग्राहिणी कषायोष्णा लघ्वी बल्या अग्निदीपिनी ॥',
      source: 'Bhavaprakasha Nighantu, Guduchyadi Varga, Verses 8–10',
      translation:
        'Guduchi is pungent and bitter, transforms sweet after digestion, rejuvenates, absorbs excess fluid, carries astringent warmth, is light to digest, builds strength, and kindles digestive fire.',
    },
    preparationRecipe: {
      title: 'Classical Guduchi Kwatha (Stem Decoction)',
      steps: [
        'Simmer 3–6 g (about 1 tsp) coarse Guduchi stem Churna in 250 ml water until reduced by half to ~120 ml.',
        'Strain while warm and add 1/2 tsp raw honey or ghee (Anupana carrier) once cooled slightly.',
        'Drink 50–100 ml once or twice daily 20 minutes before meals in short supervised cycles.',
      ],
      note: 'Standard adult dose: 3–6 g stem powder or 50–100 ml decoction daily (API).',
      precautions:
        'Avoid during pregnancy, breastfeeding, liver disorders, or autoimmune diseases unless approved by a specialist. May interact with diabetes drugs and immunosuppressants; rare cases of liver toxicity have been reported with concentrated extracts. Stop immediately and see a doctor if jaundice, dark urine, severe fatigue, or upper-right abdominal pain occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. I — Guduchi',
      'Bhavaprakasha Nighantu, Guduchyadi Varga, vv. 8–10',
    ],
  },
  {
    id: 'bhringraj',
    name: 'Bhringraj (Kesharaja)',
    sanskritName: 'भृङ्गराज • केशराज (Kesharaja)',
    botanicalName: 'Eclipta alba',
    category: 'Keshya (Scalp & Hair Care)',
    categoryKey: 'brain',
    icon: '👑',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'increases',
      kapha: 'reduces',
      summary: 'Pacifies Kapha and Vata; raw plant is heating (Ushna) and may increase Pitta internally, while oil infusions cool the scalp.',
    },
    rasaGuna: {
      rasa: 'Katu (Pungent), Tikta (Bitter)',
      virya: 'Ushna (Heating potency)',
      vipaka: 'Katu (Pungent post-digestive effect)',
    },
    benefits: [
      'Traditionally celebrated as Keshya (hair tonic) to nourish scalp roots and reduce hair breakage.',
      'Warm evening scalp massage (Shiro Abhyanga) may help ease tension and support restful sleep.',
      'Traditionally used in Ayurveda to support healthy liver wellness and digestion.',
      'May help soothe dry, flaky scalp when prepared in cooling coconut or sesame oil.',
    ],
    whereAndWhen: {
      whenToUse: 'Evening scalp massage 45 minutes before showering or sleep; morning if taken internally',
      whereToUse: 'Scalp follicles, temples, and digestive/liver support',
      seasonalRitucharya: 'Scalp oil is especially soothing in dry seasons and after sun exposure',
      symptomsAddressed: [
        'Dry or thinning hair care',
        'Flaky scalp discomfort',
        'Evening head tension',
        'Restless mind before sleep',
      ],
    },
    classicalCitation: {
      verse: 'भृङ्गारः कटुकस्तीक्ष्णो रूक्षोष्णः कफवातनुत् । केश्यस्त्वच्यः कृमिश्वासकासशोथामपाण्डुनुत् ॥',
      source: 'Bhavaprakasha Nighantu, Guduchyadi Varga, Verse 223',
      translation:
        'Bhringaraja is pungent, sharp, dry, and heating, and pacifies Kapha and Vata. It supports hair and skin health and helps ease cough, breathing discomfort, swelling, and anemia.',
    },
    preparationRecipe: {
      title: 'Shiro Abhyanga (Evening Scalp Oil) or Powder',
      steps: [
        'External: warm 1–2 tbsp Bhringraj-infused coconut or sesame oil (Anupana carrier) over warm water and massage into scalp for 5–10 minutes.',
        'Leave oil on for 30–60 minutes in the evening, then rinse cleanly with mild warm water.',
        'Internal (only if advised): take 1–3 g dried whole-plant powder with warm water after lunch.',
      ],
      note: 'Standard API internal dose: 1–3 g whole-plant powder or 10–20 ml fresh juice daily.',
      precautions:
        'Avoid internal use during pregnancy, breastfeeding, or existing liver disease, and avoid leaving wet oil overnight if prone to sinusitis or colds. May interact with blood thinners, diuretics, or liver-metabolized medicines. Stop and see a doctor if scalp rash, stomach upset, or yellowing eyes occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. II — Bhringaraja',
      'Bhavaprakasha Nighantu, Guduchyadi Varga, v. 223',
    ],
  },
  {
    id: 'guggulu',
    name: 'Guggulu (Indian Myrrh)',
    sanskritName: 'गुग्गुलु (Guggulu)',
    botanicalName: 'Commiphora mukul',
    category: 'Lekhana & Sandhaniya (Joint & Lipid Support)',
    categoryKey: 'joints',
    icon: '🪵',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'increases',
      kapha: 'reduces',
      summary: 'Pacifies Vata (stiffness) and Kapha (heaviness); Bhavaprakasha notes heating potency (Ushna) may increase Pitta (Pittala) in excess.',
    },
    rasaGuna: {
      rasa: 'Tikta (Bitter), Katu (Pungent), Kashaya (Astringent)',
      virya: 'Ushna (Heating potency)',
      vipaka: 'Katu (Pungent post-digestive effect)',
    },
    benefits: [
      'Traditionally used as a Lekhana (scraping) resin to ease stiff, sluggish joints.',
      'Some clinical studies show mixed but supportive effects on healthy blood-lipid balance alongside diet.',
      'Traditionally combined with herbs like Triphala to support healthy metabolic clearance.',
      'May help promote comfortable movement during damp, cold weather.',
    ],
    whereAndWhen: {
      whenToUse: 'Twice daily immediately after breakfast and dinner; never on an empty sensitive stomach',
      whereToUse: 'Joints (Sandhi), lipid metabolism (Meda Dhatu), and bones',
      seasonalRitucharya: 'Traditionally favored in damp Winter and early Spring',
      symptomsAddressed: [
        'Morning joint stiffness',
        'Sluggish metabolism support',
        'Mild Vata-Kapha aches',
        'Lipid balance support',
      ],
    },
    classicalCitation: {
      verse: 'गुग्गुलुर्विशदस्तिक्तो वीर्योष्णः पित्तलः सरः । कषायः कटुकः पाके कटू रूक्षो लघुः परः ॥',
      source: 'Bhavaprakasha Nighantu, Karpuradi Varga, Verse 38',
      translation:
        'Guggulu is clear, bitter, heating in potency, capable of increasing Pitta in excess, and gently mobile; it is astringent-pungent, transforms pungent after digestion, and is dry and very light.',
    },
    preparationRecipe: {
      title: 'Purified Shuddha Guggulu with Warm Ginger Water',
      steps: [
        'Use only purified Shuddha Guggulu tablets—1–2 g per dose (up to 2–4 g total daily).',
        'Swallow with 1 cup warm water or mild ginger tea (Anupana carrier) to aid gentle digestion.',
        'Take twice daily right after meals; avoid raw unpurified resin.',
      ],
      note: 'Standard adult API dose: 2–4 g purified gum resin (Shuddha Guggulu) daily in divided doses.',
      precautions:
        'Strictly avoid during pregnancy, breastfeeding, active bleeding disorders, stomach ulcers, kidney disease, or hormone-sensitive conditions. May interact with thyroid drugs, blood thinners, estrogen therapy, beta-blockers, and statins. Stop and see a doctor if skin rash, severe heartburn, diarrhea, or palpitations develop. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. I — Guggulu',
      'Bhavaprakasha Nighantu, Karpuradi Varga, vv. 38–41',
    ],
  },
  {
    id: 'yashtimadhu',
    name: 'Yashtimadhu (Licorice Root)',
    sanskritName: 'यष्टिमधु • मधुक (Madhuka)',
    botanicalName: 'Glycyrrhiza glabra',
    category: 'Kanthya (Throat & Gastric Soother)',
    categoryKey: 'digestion',
    icon: '🍯',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'reduces',
      kapha: 'increases',
      summary: 'Cools Pitta (acidity) and calms Vata (dryness); heavy, sweet nature may increase Kapha (mucus/fluid retention) if overused.',
    },
    rasaGuna: {
      rasa: 'Madhura (Sweet)',
      virya: 'Sheeta (Cooling potency)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'Soothing demulcent (coating) action may help ease a dry, scratchy throat and vocal strain.',
      'May help calm mild stomach irritation, acidity, and occasional heartburn.',
      'Traditionally used as Balya (strength-building) for dryness and voice support.',
      'Some studies suggest deglycyrrhizinated or short-term extracts may support gastric mucosal comfort.',
    ],
    whereAndWhen: {
      whenToUse: '20 minutes before meals for mild stomach acidity, or sipped warm for throat dryness',
      whereToUse: 'Throat (Kantha), vocal cords, esophagus, and stomach lining',
      seasonalRitucharya: 'Helpful in dry Autumn weather and heavy speaking seasons in Winter',
      symptomsAddressed: [
        'Dry, scratchy throat & hoarseness',
        'Mild acid reflux & heartburn',
        'Dry irritating cough',
        'Voice strain',
      ],
    },
    classicalCitation: {
      verse: 'यष्टी हिमा गुरुः स्वाद्वी चक्षुष्या बलवर्णकृत् । सुस्निग्धा शुक्रला केश्या स्वर्या पित्तानिलास्रजित् ॥',
      source: 'Bhavaprakasha Nighantu, Haritakyadi Varga, Verses 128–129',
      translation:
        'Yashtimadhu is cooling, heavy, and sweet; it supports vision, strength, and skin luster, is deeply unctuous, nourishes reproductive tissue, hair, and voice, and pacifies Pitta, Vata, and blood disorders.',
    },
    preparationRecipe: {
      title: 'Yashtimadhu Soothing Throat & Gut Tea',
      steps: [
        'Simmer 1–3 g (about 1/2 tsp) root Churna (powder) in 250 ml water for 3 minutes until mildly sweet.',
        'Let cool to lukewarm; optionally add 1/2 tsp raw honey or milk (Anupana carrier).',
        'Sip slowly once or twice daily 20 minutes before meals, limiting daily courses to 2–4 weeks.',
      ],
      note: 'Standard adult API dose: 3–5 g root powder daily (use lower 1–3 g doses for short periods).',
      precautions:
        'Avoid during pregnancy, breastfeeding, high blood pressure, heart failure, kidney disease, liver cirrhosis, or low potassium. May interact with blood-pressure drugs, diuretics, steroids, warfarin, and digoxin. Stop immediately and see a doctor if headaches, ankle swelling, muscle weakness, or rising blood pressure occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. I — Yashti (Glycyrrhiza glabra)',
      'Bhavaprakasha Nighantu, Haritakyadi Varga, vv. 128–129',
    ],
  },
  {
    id: 'shankhpushpi',
    name: 'Shankhapushpi',
    sanskritName: 'शङ्खपुष्पी (Shankhapushpi)',
    botanicalName: 'Convolvulus pluricaulis',
    category: 'Medhya Rasayana (Calm & Sleep Support)',
    categoryKey: 'brain',
    icon: '🐚',
    doshaMatrix: {
      vata: 'reduces',
      pitta: 'reduces',
      kapha: 'neutral',
      summary: 'Calms Vata (nervous restlessness) and Pitta (tension); generally neutral on Kapha.',
    },
    rasaGuna: {
      rasa: 'Tikta (Bitter), Kashaya (Astringent)',
      virya: 'Sheeta (Cooling potency per API; some classical readings note mild warmth)',
      vipaka: 'Madhura (Sweet post-digestive effect)',
    },
    benefits: [
      'Traditionally valued as a Medhya Rasayana (brain tonic) to support focus and memory.',
      'May help calm an overactive mind and support gentle, non-groggy sleep.',
      'Some preliminary studies suggest supportive calming effects under mental stress.',
      'Traditionally paired with warm milk to soothe stress-related nervous tension.',
    ],
    whereAndWhen: {
      whenToUse: '40 minutes before bedtime for rest, or morning for study focus',
      whereToUse: 'Nervous system (Majja Dhatu) and emotional calm',
      seasonalRitucharya: 'Helpful during warm evenings and intense academic or work periods',
      symptomsAddressed: [
        'Busy thoughts at bedtime',
        'Study & exam stress',
        'Mild nervous restlessness',
        'Mental fatigue',
      ],
    },
    classicalCitation: {
      verse: 'शङ्खपुष्पी सरा मेध्या वृष्या मानसरोगहृत् । रसायनी कषायोष्णा स्मृतिकान्तिबलाग्निदा ॥',
      source: 'Bhavaprakasha Nighantu, Guduchyadi Varga, Verses 269–270',
      translation:
        'Shankhapushpi is gently laxative, intellect-promoting (Medhya), vitalizing, and helpful for mental distress; it is rejuvenating and enhances memory, glow, strength, and digestive fire.',
    },
    preparationRecipe: {
      title: 'Shankhapushpi Warm Nighttime Milk',
      steps: [
        'Stir 3–6 g (1/2 to 1 tsp) whole-plant Churna (powder) into 1 cup warm milk or water (Anupana carrier) with a pinch of cardamom.',
        'Simmer gently for 2–3 minutes and let cool to a comfortable warmth.',
        'Drink once daily 40 minutes before bedtime.',
      ],
      note: 'Standard adult dose: 3–6 g whole-plant powder or 10–20 ml fresh juice daily (API).',
      precautions:
        'Avoid during pregnancy or breastfeeding due to limited safety data. May interact with anti-seizure medicines (such as phenytoin), sedatives, or blood-pressure medications. Stop and see a doctor if excessive drowsiness, dizziness, or stomach upset appears. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. II — Shankhapushpi',
      'Bhavaprakasha Nighantu, Guduchyadi Varga, vv. 269–270',
    ],
  },
  {
    id: 'arjuna',
    name: 'Arjuna (Kakubha)',
    sanskritName: 'अर्जुन • ककुभ (Kakubha)',
    botanicalName: 'Terminalia arjuna',
    category: 'Hridya (Heart & Vascular Support)',
    categoryKey: 'heart',
    icon: '🫀',
    doshaMatrix: {
      vata: 'increases',
      pitta: 'reduces',
      kapha: 'reduces',
      summary: 'Pacifies Pitta (heat) and Kapha (heaviness); dry, astringent bark can increase Vata (dryness) unless cooked with milk.',
    },
    rasaGuna: {
      rasa: 'Kashaya (Astringent)',
      virya: 'Sheeta (Cooling potency)',
      vipaka: 'Katu (Pungent post-digestive effect)',
    },
    benefits: [
      'Traditionally revered as Hridya (heart-supportive) for cardiovascular endurance and tone.',
      'Some clinical studies suggest it may help support healthy blood pressure and lipid levels alongside standard care.',
      'Rich in natural flavonoids and tannins that may help support antioxidant vascular wellness.',
      'Traditionally cooked in milk (Ksheerapaka) to buffer dryness and aid absorption.',
    ],
    whereAndWhen: {
      whenToUse: 'Once daily in the morning after a light breakfast',
      whereToUse: 'Heart muscle (Hridaya) and circulatory vessels',
      seasonalRitucharya: 'Suitable year-round when properly prepared with warm milk or water',
      symptomsAddressed: [
        'Cardiovascular stamina support',
        'Mild exertion fatigue',
        'Vascular & lipid support',
        'Stress-related chest tension',
      ],
    },
    classicalCitation: {
      verse: 'ककुभः शीतलो हृद्यः क्षतक्षयविषास्रजित् । मेदोमेहव्रणान् हन्ति तुवरः कफपित्तहृत् ॥',
      source: 'Bhavaprakasha Nighantu, Vatadi Varga, Verse 24',
      translation:
        'Arjuna (Kakubha) is cooling, heart-supportive (Hridya), and astringent (Tuvara); it helps soothe tissue injury and excess lipid, Kapha, and Pitta imbalances.',
    },
    preparationRecipe: {
      title: 'Arjuna Ksheerapaka (Bark Milk Decoction)',
      steps: [
        'Simmer 3–6 g (about 1 tsp) Arjuna stem-bark Churna in 1/2 cup milk mixed with 2 cups water (Anupana carrier).',
        'Boil gently on low heat until the water evaporates and ~1/2 cup infused milk remains.',
        'Strain and sip warm once daily in the morning after a light breakfast.',
      ],
      note: 'Standard adult dose: 3–6 g stem-bark powder or 50–100 ml decoction daily (API).',
      precautions:
        'Avoid during pregnancy, breastfeeding, or low blood pressure. May interact with blood-pressure drugs, beta-blockers, diabetes medications, and blood thinners. Never replace prescribed cardiac medicine; stop and seek urgent medical care if chest pain, shortness of breath, fainting, or dizziness occurs. Consult a qualified Vaidya (Ayurvedic physician) before use.',
    },
    sources: [
      'Ayurvedic Pharmacopoeia of India (API), Part I, Vol. II — Arjuna',
      'Bhavaprakasha Nighantu, Vatadi Varga, v. 24',
    ],
  },
];
