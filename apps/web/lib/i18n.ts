import { AppLanguage } from './language';

export const LANGUAGE_OPTIONS: { code: AppLanguage; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
];

export const SITE_I18N: Record<
  AppLanguage,
  {
    nav: {
      library: string;
      wisdom: string;
      ayurveda: string;
      graph: string;
      quizzes: string;
      games: string;
      translate: string;
      brandTitle: string;
      brandTagline: string;
      login: string;
      enroll: string;
      signOut: string;
      resumeGame: string;
      adminDashboard: string;
      role: string;
      status: string;
      completed: string;
      activeStatus: string;
      roleAdmin: string;
      roleLearner: string;
      roleScholar: string;
      language: string;
      navigationMenu: string;
      close: string;
      seekerIdentity: string;
      sanctumShortcuts: string;
      sanctumHomeOverview: string;
    };
    footer: {
      tagline: string;
      desc: string;
      explore: string;
      resources: string;
      about: string;
      followUs: string;
      madeWith: string;
      inIndia: string;
      copyright: string;
      privacy: string;
      terms: string;
      support: string;
      close: string;
      links: {
        library: string;
        quizzes: string;
        graph: string;
        aiAssistant: string;
        ramayanMahabharat: string;
        ayurveda: string;
        temples: string;
        indianCulture: string;
        aboutUs: string;
        howItWorks: string;
        faqs: string;
        contactUs: string;
      };
    };
    home: {
      heroLines: [string, string, string];
      eyebrow: string;
      subtitle: string;
      stats: {
        guides: string;
        languages: string;
        plants: string;
        nodes: string;
      };
      features: {
        learnConcepts: { badge: string; title: string; subtitle: string; desc: string; cta: string };
        solveProblem: { badge: string; title: string; subtitle: string; desc: string; cta: string };
        knowledgeGraph: { badge: string; title: string; subtitle: string; desc: string; cta: string };
        translator: { badge: string; title: string; subtitle: string; desc: string; cta: string };
        quizGen: { badge: string; title: string; subtitle: string; desc: string; cta: string };
        playGame: { badge: string; title: string; subtitle: string; desc: string; cta: string };
      };
      guides: {
        eyebrow: string;
        title: string;
        subtitle: string;
        seekGuidance: string;
        personas: {
          krishna: { name: string; domain: string; desc: string };
          chanakya: { name: string; domain: string; desc: string };
          charaka: { name: string; domain: string; desc: string };
          vyasa: { name: string; domain: string; desc: string };
          patanjali: { name: string; domain: string; desc: string };
        };
      };
    };
    ayurveda: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      doshaAction: string;
      allPlants: string;
      vata: string;
      pitta: string;
      kapha: string;
      tridosha: string;
      targetSystem: string;
      allTargetSystems: string;
      systems: Record<string, string>;
      showing: string;
      of: string;
      medicinalPlants: string;
      resetFilters: string;
      noPlantsFound: string;
      showAll: string;
      exploreRemedy: string;
      primerTitle: string;
      primerSubtitle: string;
    };
    library: {
      sacredText: string;
      continueLearning: string;
      continueChapter: (num: number) => string;
      exploreChapters: (count: number) => string;
      testYourself: string;
      consultSages: string;
      unabridgedText: string;
      meditativeDrone: string;
      omDronePlaying: string;
      personalProgress: string;
      complete: string;
      readLabel: string;
      readyLabel: (num: number) => string;
      chapterWiseLearning: string;
      exploreBookDesc: (total: number, title: string) => string;
      readingHistory: string;
      all: string;
      readFilter: string;
      remaining: string;
      thematicFilter: string;
      allThemes: string;
      reset: string;
      searchPlaceholder: string;
      grid: string;
      list: string;
      chapterOf: (num: number, total: number) => string;
      readShloka: string;
      markRead: string;
      markedRead: string;
      askSages: string;
      quizzes: string;
      books: Record<string, string>;
    };
    wisdom: {
      title: string;
      signInSave: string;
      history: string;
    };
    graph: {
      title: string;
      subtitle: string;
      allEntities: string;
      searchPlaceholder: string;
      stats: {
        nodes: string;
        edges: string;
        darshanas: string;
        doctrines: string;
        texts: string;
      };
      types: {
        concept: string;
        text: string;
        tradition: string;
        author: string;
        practice: string;
      };
    };
    games: {
      title: string;
      subtitle: string;
      solved: string;
      map: string;
      levelGrid: string;
      shop: string;
      profile: string;
      sound: string;
      soundEffects: string;
      on: string;
      off: string;
      gamesBack: string;
      level: string;
      reshuffle: string;
      pause: string;
      resume: string;
      pausedTitle: string;
      pausedSubtitle: string;
      gameMode: string;
      slideMode: string;
      swapMode: string;
      music: string;
      ambientMusic: string;
      restartLevel: string;
      divineHints: string;
      emptyHints: string;
      guessTheName: string;
      guessPlaceholder: string;
      submit: string;
      needClue: string;
      hideClue: string;
      coins: string;
      nextLevel: string;
      levelCompleted: string;
      categories: Record<string, { name: string; subtitle: string }>;
    };
    languages: {
      title: string;
      subtitle: string;
      keyboardTab: string;
      translateTab: string;
      textTranslationMode: string;
      ocrMode: string;
      autoDetect: string;
      tryVerseLabel: string;
      sourcePlaceholder: string;
      devanagariOption: string;
      gujaratiOption: string;
      copy: string;
      copied: string;
      clear: string;
      chars: string;
      translateTo: string;
      translateCta: string;
      translating: string;
      shiftHint: string;
      spaceLabel: string;
      backspaceLabel: string;
      placeholderKb: string;
      translationEmptyTitle: string;
      translationEmptyDesc: string;
    };
    auth: {
      sanctumAccess: string;
      welcomePrefix: string;
      brandName: string;
      loginSubtitle: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      continueBtn: string;
      signingIn: string;
      enteringSanctum: string;
      nameError: string;
      emailError: string;
      sacredEnrollment: string;
      beginQuest: string;
      registerSubtitle: string;
      enrollBtn: string;
      creatingAccount: string;
      alreadyHaveAccount: string;
      logInLink: string;
    };
    documents: {
      breadcrumbTitle: string;
      heroTitle: string;
    };
  }
> = {
  en: {
    nav: {
      library: 'Library',
      wisdom: 'Wisdom',
      ayurveda: 'Ayurveda',
      graph: 'Graph',
      quizzes: 'Quizzes',
      games: 'Games',
      translate: 'Translate',
      brandTitle: 'AI GURUKUL',
      brandTagline: 'Vedic Intelligence 2.0',
      login: 'Login',
      enroll: 'Enroll',
      signOut: 'Sign Out',
      resumeGame: 'Resume Game',
      adminDashboard: 'Admin Dashboard',
      role: 'Role',
      status: 'Status',
      completed: 'Completed',
      activeStatus: 'Active',
      roleAdmin: 'Admin',
      roleLearner: 'Learner',
      roleScholar: 'Scholar',
      language: 'Language',
      navigationMenu: 'Navigation Menu',
      close: 'Close',
      seekerIdentity: 'Seeker Identity',
      sanctumShortcuts: 'Sanctum Shortcuts',
      sanctumHomeOverview: 'Sanctum Home Overview',
    },
    footer: {
      tagline: 'Timeless Wisdom. Modern Learning.',
      desc: "Connecting students with India's classical epics, philosophy, and mindful heritage.",
      explore: 'Explore',
      resources: 'Resources',
      about: 'About',
      followUs: 'Follow Us',
      madeWith: 'Made with',
      inIndia: 'in India',
      copyright: '© 2026 AiGurukul Technologies. All rights reserved.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      support: 'Support',
      close: 'Close',
      links: {
        library: 'Library',
        quizzes: 'Quiz Generator',
        graph: 'Knowledge Graph',
        aiAssistant: 'AI Assistant',
        ramayanMahabharat: 'Ramayan & Mahabharat',
        ayurveda: 'Ayurveda',
        temples: 'Temples',
        indianCulture: 'Indian Culture',
        aboutUs: 'About AiGurukul',
        howItWorks: 'How It Works',
        faqs: 'FAQs',
        contactUs: 'Contact Us',
      },
    },
    home: {
      heroLines: ['STUCK IN LIFE?', 'ASK 5000 YEARS', 'OF WISDOM.'],
      eyebrow: 'ANCIENT KNOWLEDGE · MODERN SOLUTIONS',
      subtitle: 'Explore ancient Indian wisdom and discover practical solutions for modern life.',
      stats: {
        guides: 'Wisdom Guides',
        languages: 'Languages',
        plants: 'Medicinal Plants',
        nodes: 'Knowledge Nodes',
      },
      features: {
        learnConcepts: {
          badge: 'Explore & Learn',
          title: 'LEARN CONCEPTS',
          subtitle: 'Explore Indian Wisdom',
          desc: 'Discover stories, teachings, and life lessons from the Bhagavad Gita, Panchatantra, Ayurveda, and more.',
          cta: 'Explore All Chapters',
        },
        solveProblem: {
          badge: 'Personal Guidance',
          title: 'SOLVE MY PROBLEM',
          subtitle: 'Get Guidance for Life',
          desc: "Share what's on your mind and find practical guidance inspired by the wisdom of Lord Krishna and Chanakya.",
          cta: 'Get Personal Guidance',
        },
        knowledgeGraph: {
          badge: 'Explore Connections',
          title: 'KNOWLEDGE GRAPH',
          subtitle: 'Discover How Wisdom Connects',
          desc: "Explore how India's great scriptures, philosophies, traditions, and wise teachers are connected.",
          cta: 'Explore Connections',
        },
        translator: {
          badge: '6 Languages',
          title: 'MANUSCRIPT TRANSLATOR',
          subtitle: 'Understand Ancient Texts',
          desc: 'Explore ancient manuscripts with easy-to-understand translations and helpful on-screen language keyboards.',
          cta: 'Translate a Manuscript',
        },
        quizGen: {
          badge: 'Create Your Quiz',
          title: 'QUIZ GENERATOR',
          subtitle: 'Create Your Own Quiz',
          desc: 'Choose a topic or upload a document to create an interactive quiz and test what you have learned.',
          cta: 'Create a Quiz',
        },
        playGame: {
          badge: 'Play & Earn',
          title: 'PLAY GAME',
          subtitle: 'Learn Through Play',
          desc: 'Challenge yourself with fun puzzles and knowledge games. Earn coins, complete challenges, and unlock rewards.',
          cta: 'Play & Earn Rewards',
        },
      },
      guides: {
        eyebrow: 'आचार्याः • GUIDES OF ANCIENT WISDOM',
        title: "Learn from India's Great Wisdom Teachers",
        subtitle: 'Meet the great thinkers and teachers of Indian tradition. Explore their timeless teachings and discover guidance for everyday life.',
        seekGuidance: 'Seek Guidance',
        personas: {
          krishna: {
            name: 'Lord Krishna',
            domain: 'Bhagavad Gita & Dharma',
            desc: "Learn about duty, making good choices, staying calm, and facing life's challenges.",
          },
          chanakya: {
            name: 'Chanakya Pandit',
            domain: 'Arthashastra & Neeti',
            desc: 'Learn practical lessons about smart decisions, leadership, discipline, and relationships.',
          },
          charaka: {
            name: 'Vaidya Charaka',
            domain: 'Ayurveda & Vitality',
            desc: 'Discover traditional knowledge about healthy living, food, daily habits, and balance.',
          },
          vyasa: {
            name: 'Sage Vyasa',
            domain: 'Mahabharata & Vedanta',
            desc: 'Explore stories and lessons about courage, family, truth, and doing what is right.',
          },
          patanjali: {
            name: 'Sage Patanjali',
            domain: 'Yoga Sutras & Mind',
            desc: 'Discover how yoga, focus, and self-discipline can help you build a calm and balanced mind.',
          },
        },
      },
    },
    ayurveda: {
      title: 'Ayurveda & Sacred Plant Matrix',
      subtitle: 'Explore medicinal plants from Ayurveda, their health benefits, traditional uses, and how they help maintain balance in the body.',
      searchPlaceholder: 'Search by plant name, Sanskrit, symptom, benefit...',
      doshaAction: 'Dosha Action',
      allPlants: 'All Plants',
      vata: 'Vata',
      pitta: 'Pitta',
      kapha: 'Kapha',
      tridosha: 'Tridoshic',
      targetSystem: 'Target System',
      allTargetSystems: 'All Target Systems',
      systems: {
        vitality: 'Vitality',
        brain: 'Mind & Focus',
        immunity: 'Immunity',
        digestion: 'Digestion',
        skin: 'Skin Detox',
        joints: 'Joints',
        heart: 'Heart',
      },
      showing: 'Showing',
      of: 'of',
      medicinalPlants: 'medicinal plants',
      resetFilters: 'Reset filters',
      noPlantsFound: 'No Plants Found',
      showAll: 'Show all plants',
      exploreRemedy: 'Explore Remedy',
      primerTitle: 'Why Formulations, Anupanas & Timings Matter',
      primerSubtitle: 'In the Charaka Samhita, a plant acts dynamically through four classical energetic dimensions:',
    },
    library: {
      sacredText: 'Sacred Text',
      continueLearning: 'Continue Learning →',
      continueChapter: (num: number) => `Continue Learning (Ch ${num}) →`,
      exploreChapters: (count: number) => `Explore All ${count} Chapters`,
      testYourself: 'Test Yourself',
      consultSages: 'Consult Sages',
      unabridgedText: 'Unabridged Text ↗',
      meditativeDrone: 'Meditative Drone',
      omDronePlaying: 'Om Drone Playing',
      personalProgress: 'Personal Progress',
      complete: 'Complete',
      readLabel: 'Read',
      readyLabel: (num: number) => `Ch ${num} Ready`,
      chapterWiseLearning: 'Chapter-wise Learning',
      exploreBookDesc: (total: number, title: string) => `Explore all ${total} chapters of the ${title}`,
      readingHistory: 'Reading History:',
      all: 'All',
      readFilter: 'Read',
      remaining: 'Remaining',
      thematicFilter: 'Thematic Filter:',
      allThemes: 'All Themes',
      reset: 'Reset',
      searchPlaceholder: 'Search chapters...',
      grid: 'Grid',
      list: 'List',
      chapterOf: (num: number, total: number) => `CHAPTER ${num} OF ${total}`,
      readShloka: 'READ SHLOKA',
      markRead: 'Mark Read',
      markedRead: '✓ Read',
      askSages: 'Ask Sages',
      quizzes: 'Quizzes',
      books: {
        gita: 'Bhagavad Gita',
        ramayana: 'Valmiki Ramayana',
        mahabharata: 'Mahabharata',
        panchatantra: 'Panchatantra',
        ayurveda: 'Charaka Samhita',
        arthashastra: 'Arthashastra',
        yogasutras: 'Patanjali Yoga Sutras',
      },
    },
    wisdom: {
      title: 'Vedic Wisdom Dialogue',
      signInSave: 'Sign In to Save History',
      history: 'History',
    },
    graph: {
      title: 'The Vedic Knowledge Graph',
      subtitle: 'Explore the connections between classical Indian philosophy, doctrines, sacred texts, the six Darshanas, and great sages through an interconnected Vedic knowledge graph.',
      allEntities: 'All Entities',
      searchPlaceholder: 'Search concepts, texts, sages...',
      stats: {
        nodes: 'Philosophical Nodes',
        edges: 'Semantic Edges',
        darshanas: 'Darshanas (Schools)',
        doctrines: 'Doctrines (Tattvas)',
        texts: 'Canonical Texts',
      },
      types: {
        concept: 'Concepts',
        text: 'Canonical Texts',
        tradition: 'Schools (Darshanas)',
        author: 'Sages & Preceptors',
        practice: 'Practices & Disciplines',
      },
    },
    games: {
      title: 'Choose Your Game',
      subtitle: 'Explore stories and knowledge through fun puzzles.',
      solved: 'Solved',
      map: 'Map',
      levelGrid: 'Level Grid',
      shop: 'Shop',
      profile: 'Profile',
      sound: 'Sound',
      soundEffects: 'Sound effects',
      on: 'On',
      off: 'Off',
      gamesBack: 'Games',
      level: 'Level',
      reshuffle: 'Reshuffle',
      pause: 'Pause',
      resume: 'Resume',
      pausedTitle: 'Game Paused',
      pausedSubtitle: 'Take a mindful breath and resume whenever you are ready.',
      gameMode: 'Game Mode',
      slideMode: 'Slide Mode',
      swapMode: 'Swap Mode',
      music: 'Music',
      ambientMusic: 'Calm background tone',
      restartLevel: 'Restart Level',
      divineHints: 'Divine Hints',
      emptyHints: 'Place a tile in its correct spot to reveal a clue.',
      guessTheName: 'Guess the Name',
      guessPlaceholder: 'Type name here...',
      submit: 'Submit',
      needClue: 'Need Clue?',
      hideClue: 'Hide Clue',
      coins: 'Coins',
      nextLevel: 'Next Level',
      levelCompleted: 'Congratulations! Level Completed!',
      categories: {
        ramayan: { name: 'Ramayana', subtitle: 'The Journey of Rama' },
        mahabharat: { name: 'Mahabharata', subtitle: 'The Great Epic of India' },
        ayurveda: { name: 'Ayurveda', subtitle: 'Ancient science of life' },
        temples: { name: 'Divine Temples', subtitle: 'Architectural Wonders' },
        culture: { name: 'Indian Culture', subtitle: 'Our Roots, Our Heritage' },
      },
    },
    languages: {
      title: 'Languages & Translation',
      subtitle: 'Type in sacred Indic scripts, translate verses accurately, and explore word-by-word meanings.',
      keyboardTab: 'Keyboard',
      translateTab: 'Translate',
      textTranslationMode: 'Text Translation',
      ocrMode: 'Image & Manuscript OCR',
      autoDetect: 'Auto Detect',
      tryVerseLabel: 'Try a verse:',
      sourcePlaceholder: 'Enter sacred verse, shloka, sutra, or philosophical inquiry to translate...',
      devanagariOption: 'देवनागरी (Devanagari)',
      gujaratiOption: 'ગુજરાતી (Gujarati)',
      copy: 'Copy',
      copied: 'Copied',
      clear: 'Clear',
      chars: 'chars',
      translateTo: 'Translate to:',
      translateCta: 'Translate →',
      translating: 'Translating...',
      shiftHint: '⇧ Shift (Matras / Conjuncts)',
      spaceLabel: 'Space',
      backspaceLabel: '⌫ Backspace',
      placeholderKb: 'Click virtual keys below, or type directly...',
      translationEmptyTitle: 'Translation & Breakdown',
      translationEmptyDesc: 'Translation, IAST transliteration, and word-by-word breakdown will appear here.',
    },
    auth: {
      sanctumAccess: 'Sanctum Access',
      welcomePrefix: 'Welcome to',
      brandName: 'AI Gurukul',
      loginSubtitle: 'Enter your full name and email address to access the sanctuary.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'Enter your email',
      continueBtn: 'Continue',
      signingIn: 'Signing in...',
      enteringSanctum: 'Entering sanctuary...',
      nameError: 'Please enter your full name (at least 2 characters).',
      emailError: 'Please enter a valid email address.',
      sacredEnrollment: 'Sacred Enrollment',
      beginQuest: 'Begin Your Quest',
      registerSubtitle: 'Create your account and select your initial wisdom guide for personalized study.',
      enrollBtn: 'Enroll in AI Gurukul',
      creatingAccount: 'Creating Account...',
      alreadyHaveAccount: 'Already have an account?',
      logInLink: 'Log In',
    },
    documents: {
      breadcrumbTitle: 'Sacred Knowledge Ingestion & RAG Studio',
      heroTitle: 'Sacred Knowledge Ingestion & RAG Studio',
    },
  },
  hi: {
    nav: {
      library: 'पुस्तकालय',
      wisdom: 'ज्ञान संवाद',
      ayurveda: 'आयुर्वेद',
      graph: 'ज्ञान ग्राफ़',
      quizzes: 'क्विज़',
      games: 'खेल',
      translate: 'अनुवाद',
      brandTitle: 'एआई गुरुकुल',
      brandTagline: 'वैदिक बुद्धिमत्ता 2.0',
      login: 'लॉगिन',
      enroll: 'पंजीकरण',
      signOut: 'लॉग आउट',
      resumeGame: 'खेल जारी रखें',
      adminDashboard: 'एडमिन डैशबोर्ड',
      role: 'भूमिका',
      status: 'स्थिति',
      completed: 'पूर्ण',
      activeStatus: 'सक्रिय',
      roleAdmin: 'एडमिन',
      roleLearner: 'शिक्षार्थी',
      roleScholar: 'विद्वान',
      language: 'भाषा',
      navigationMenu: 'नेविगेशन मेनू',
      close: 'बंद करें',
      seekerIdentity: 'साधक परिचय',
      sanctumShortcuts: 'त्वरित मार्ग',
      sanctumHomeOverview: 'मुख्य पृष्ठ',
    },
    footer: {
      tagline: 'शाश्वत ज्ञान। आधुनिक शिक्षा।',
      desc: 'विद्यार्थियों को भारत के प्राचीन महाकाव्यों, दर्शन और सचेत परंपरा से जोड़ना।',
      explore: 'अन्वेषण करें',
      resources: 'स्रोत',
      about: 'परिचय',
      followUs: 'हमसे जुड़ें',
      madeWith: 'प्रेम से निर्मित',
      inIndia: 'भारत में',
      copyright: '© 2026 AiGurukul Technologies. सर्वाधिकार सुरक्षित।',
      privacy: 'गोपनीयता नीति',
      terms: 'सेवा की शर्तें',
      support: 'सहायता',
      close: 'बंद करें',
      links: {
        library: 'पुस्तकालय',
        quizzes: 'क्विज़ निर्माता',
        graph: 'ज्ञान ग्राफ़',
        aiAssistant: 'एआई सहायक',
        ramayanMahabharat: 'रामायण एवं महाभारत',
        ayurveda: 'आयुर्वेद',
        temples: 'मंदिर',
        indianCulture: 'भारतीय संस्कृति',
        aboutUs: 'AiGurukul के बारे में',
        howItWorks: 'यह कैसे काम करता है',
        faqs: 'सामान्य प्रश्न',
        contactUs: 'संपर्क करें',
      },
    },
    home: {
      heroLines: ['जीवन में उलझन है?', '5000 वर्षों के ज्ञान से', 'समाधान पूछें।'],
      eyebrow: 'प्राचीन ज्ञान · आधुनिक समाधान',
      subtitle: 'प्राचीन भारतीय ज्ञान का अन्वेषण करें और आधुनिक जीवन के लिए व्यावहारिक समाधान पाएँ।',
      stats: {
        guides: 'ज्ञान आचार्य',
        languages: 'भाषाएँ',
        plants: 'औषधीय पौधे',
        nodes: 'ज्ञान बिंदु',
      },
      features: {
        learnConcepts: {
          badge: 'अन्वेषण और अध्ययन',
          title: 'सिद्धांत सीखें',
          subtitle: 'भारतीय ज्ञान जानें',
          desc: 'भगवद् गीता, पंचतंत्र, आयुर्वेद और अन्य ग्रंथों से कहानियाँ, उपदेश और जीवन की सीख जानें।',
          cta: 'सभी अध्याय देखें',
        },
        solveProblem: {
          badge: 'व्यक्तिगत मार्गदर्शन',
          title: 'समस्या का समाधान',
          subtitle: 'जीवन के लिए मार्गदर्शन',
          desc: 'अपने मन की बात साझा करें और श्री कृष्ण तथा चाणक्य के ज्ञान से व्यावहारिक मार्गदर्शन पाएँ।',
          cta: 'व्यक्तिगत मार्गदर्शन लें',
        },
        knowledgeGraph: {
          badge: 'संबंध खोजें',
          title: 'ज्ञान ग्राफ़',
          subtitle: 'ज्ञान के आपसी संबंध समझें',
          desc: 'जानें कि भारत के महान शास्त्र, दर्शन, परंपराएँ और ऋषि कैसे आपस में जुड़े हुए हैं।',
          cta: 'संबंध देखें',
        },
        translator: {
          badge: '6 भाषाएँ',
          title: 'पांडुलिपि अनुवादक',
          subtitle: 'प्राचीन ग्रंथ समझें',
          desc: 'सरल अनुवाद और ऑन-स्क्रीन भाषा कीबोर्ड के साथ प्राचीन ग्रंथों का अध्ययन करें।',
          cta: 'पांडुलिपि अनुवाद करें',
        },
        quizGen: {
          badge: 'अपना क्विज़ बनाएँ',
          title: 'क्विज़ निर्माता',
          subtitle: 'स्वयं क्विज़ बनाएँ',
          desc: 'कोई विषय चुनें या दस्तावेज़ अपलोड करें और इंटरैक्टिव क्विज़ द्वारा अपने ज्ञान की परीक्षा लें।',
          cta: 'क्विज़ बनाएँ',
        },
        playGame: {
          badge: 'खेलें और जीतें',
          title: 'खेल खेलें',
          subtitle: 'खेल-खेल में सीखें',
          desc: 'रोचक पहेलियों और ज्ञान खेलों को हल करें। सिक्के कमाएँ, चुनौतियाँ पूरी करें और पुरस्कार पाएँ।',
          cta: 'खेलें और पुरस्कार पाएँ',
        },
      },
      guides: {
        eyebrow: 'आचार्याः • प्राचीन ज्ञान के मार्गदर्शक',
        title: 'भारत के महान ज्ञान आचार्यों से सीखें',
        subtitle: 'भारतीय परंपरा के महान विचारकों और गुरुओं से मिलें। उनके शाश्वत उपदेशों से दैनिक जीवन का मार्गदर्शन पाएँ।',
        seekGuidance: 'मार्गदर्शन लें',
        personas: {
          krishna: {
            name: 'भगवान श्री कृष्ण',
            domain: 'भगवद् गीता एवं धर्म',
            desc: 'कर्तव्य, सही निर्णय, शांत मन और जीवन की चुनौतियों का सामना करने की सीख लें।',
          },
          chanakya: {
            name: 'चाणक्य पंडित',
            domain: 'अर्थशास्त्र एवं नीति',
            desc: 'बुद्धिमत्तापूर्ण निर्णय, नेतृत्व, अनुशासन और संबंधों पर व्यावहारिक सूत्र सीखें।',
          },
          charaka: {
            name: 'वैद्य चरक',
            domain: 'आयुर्वेद एवं स्वास्थ्य',
            desc: 'स्वस्थ जीवन, आहार, दिनचर्या और शरीर-मन के संतुलन का पारंपरिक ज्ञान जानें।',
          },
          vyasa: {
            name: 'महर्षि वेदव्यास',
            domain: 'महाभारत एवं वेदांत',
            desc: 'साहस, परिवार, सत्य और धर्म के मार्ग पर चलने की प्रेरणादायक कथाएँ जानें।',
          },
          patanjali: {
            name: 'महर्षि पतञ्जलि',
            domain: 'योग सूत्र एवं मन',
            desc: 'जानें कि योग, एकाग्रता और आत्म-संयम से शांत एवं संतुलित मन कैसे बनाएँ।',
          },
        },
      },
    },
    ayurveda: {
      title: 'आयुर्वेद एवं पवित्र वनस्पति कोष',
      subtitle: 'आयुर्वेद की औषधीय वनस्पतियों, उनके स्वास्थ्य लाभों, पारंपरिक उपयोगों और शरीर के संतुलन के बारे में जानें।',
      searchPlaceholder: 'पौधे का नाम, संस्कृत नाम, लक्षण या लाभ खोजें...',
      doshaAction: 'दोष प्रभाव',
      allPlants: 'सभी पौधे',
      vata: 'वात',
      pitta: 'पित्त',
      kapha: 'कफ',
      tridosha: 'त्रिदोषहर',
      targetSystem: 'लक्षित अंग तंत्र',
      allTargetSystems: 'सभी अंग तंत्र',
      systems: {
        vitality: 'जीवन शक्ति',
        brain: 'मन और एकाग्रता',
        immunity: 'रोग प्रतिरोधक क्षमता',
        digestion: 'पाचन',
        skin: 'त्वचा शुद्धि',
        joints: 'जोड़ों का स्वास्थ्य',
        heart: 'हृदय',
      },
      showing: 'प्रदर्शित',
      of: 'में से',
      medicinalPlants: 'औषधीय पौधे',
      resetFilters: 'फ़िल्टर रीसेट करें',
      noPlantsFound: 'कोई पौधा नहीं मिला',
      showAll: 'सभी पौधे दिखाएँ',
      exploreRemedy: 'औषधि देखें',
      primerTitle: 'योग, अनुपान और समय का महत्व क्यों है',
      primerSubtitle: 'चरक संहिता के अनुसार प्रत्येक वनस्पति चार शास्त्रीय गुणों के माध्यम से कार्य करती है:',
    },
    library: {
      sacredText: 'पवित्र ग्रंथ',
      continueLearning: 'अध्ययन जारी रखें →',
      continueChapter: (num: number) => `अध्ययन जारी रखें (अध्याय ${num}) →`,
      exploreChapters: (count: number) => `सभी ${count} अध्याय देखें`,
      testYourself: 'स्वयं को परखें',
      consultSages: 'आचार्यों से पूछें',
      unabridgedText: 'मूल ग्रंथ ↗',
      meditativeDrone: 'ध्यान नाद',
      omDronePlaying: 'ॐ नाद सक्रिय',
      personalProgress: 'व्यक्तिगत प्रगति',
      complete: 'पूर्ण',
      readLabel: 'पठित',
      readyLabel: (num: number) => `अध्याय ${num} तैयार`,
      chapterWiseLearning: 'अध्याय-वार अध्ययन',
      exploreBookDesc: (total: number, title: string) => `${title} के सभी ${total} अध्यायों का अध्ययन करें`,
      readingHistory: 'पठन स्थिति:',
      all: 'सभी',
      readFilter: 'पठित',
      remaining: 'शेष',
      thematicFilter: 'विषय फ़िल्टर:',
      allThemes: 'सभी विषय',
      reset: 'रीसेट',
      searchPlaceholder: 'अध्याय खोजें...',
      grid: 'ग्रिड',
      list: 'सूची',
      chapterOf: (num: number, total: number) => `अध्याय ${num} / ${total}`,
      readShloka: 'श्लोक पढ़ें',
      markRead: 'पठित चिह्नित करें',
      markedRead: '✓ पठित',
      askSages: 'आचार्यों से पूछें',
      quizzes: 'क्विज़',
      books: {
        gita: 'भगवद् गीता',
        ramayana: 'वाल्मीकि रामायण',
        mahabharata: 'महाभारत',
        panchatantra: 'पंचतंत्र',
        ayurveda: 'चरक संहिता',
        arthashastra: 'अर्थशास्त्र',
        yogasutras: 'पतंजलि योग सूत्र',
      },
    },
    wisdom: {
      title: 'वैदिक ज्ञान संवाद',
      signInSave: 'इतिहास सहेजने हेतु लॉगिन करें',
      history: 'इतिहास',
    },
    graph: {
      title: 'वैदिक ज्ञान ग्राफ़',
      subtitle: 'एक आपस में जुड़े वैदिक ज्ञान ग्राफ़ के माध्यम से भारतीय दर्शन, सिद्धांतों, पवित्र ग्रंथों, षड्दर्शन और महान ऋषियों के संबंधों का अन्वेषण करें।',
      allEntities: 'सभी इकाइयाँ',
      searchPlaceholder: 'सिद्धांत, ग्रंथ या ऋषि खोजें...',
      stats: {
        nodes: 'दार्शनिक बिंदु',
        edges: 'अर्थपूर्ण संबंध',
        darshanas: 'दर्शन परंपराएँ',
        doctrines: 'तत्त्व एवं सिद्धांत',
        texts: 'प्रमुख ग्रंथ',
      },
      types: {
        concept: 'सिद्धांत',
        text: 'प्रमुख ग्रंथ',
        tradition: 'दर्शन (परंपराएँ)',
        author: 'ऋषि एवं आचार्य',
        practice: 'साधना एवं अभ्यास',
      },
    },
    games: {
      title: 'अपना खेल चुनें',
      subtitle: 'मज़ेदार पहेलियों के माध्यम से कथाएँ और ज्ञान जानें।',
      solved: 'हल किए गए',
      map: 'मानचित्र',
      levelGrid: 'स्तर ग्रिड',
      shop: 'दुकान',
      profile: 'प्रोफ़ाइल',
      sound: 'ध्वनि',
      soundEffects: 'ध्वनि प्रभाव',
      on: 'चालू',
      off: 'बंद',
      gamesBack: 'खेल',
      level: 'स्तर',
      reshuffle: 'पुनः मिलाएँ',
      pause: 'रोकें',
      resume: 'जारी रखें',
      pausedTitle: 'खेल विराम',
      pausedSubtitle: 'जब आप तैयार हों तो खेल फिर से शुरू करें।',
      gameMode: 'खेल मोड',
      slideMode: 'स्लाइड मोड',
      swapMode: 'स्वैप मोड',
      music: 'संगीत',
      ambientMusic: 'शांत पृष्ठभूमि संगीत',
      restartLevel: 'स्तर पुनः शुरू करें',
      divineHints: 'दिव्य संकेत',
      emptyHints: 'संकेत देखने के लिए किसी टुकड़े को सही स्थान पर रखें।',
      guessTheName: 'नाम पहचानें',
      guessPlaceholder: 'यहाँ नाम लिखें...',
      submit: 'जमा करें',
      needClue: 'संकेत चाहिए?',
      hideClue: 'संकेत छिपाएँ',
      coins: 'सिक्के',
      nextLevel: 'अगला स्तर',
      levelCompleted: 'बधाई हो! स्तर पूर्ण हुआ!',
      categories: {
        ramayan: { name: 'रामायण', subtitle: 'श्री राम की जीवन यात्रा' },
        mahabharat: { name: 'महाभारत', subtitle: 'भारत का महान महाकाव्य' },
        ayurveda: { name: 'आयुर्वेद', subtitle: 'जीवन का प्राचीन विज्ञान' },
        temples: { name: 'दिव्य मंदिर', subtitle: 'स्थापत्य कला के अद्भुत केंद्र' },
        culture: { name: 'भारतीय संस्कृति', subtitle: 'हमारी जड़ें, हमारी धरोहर' },
      },
    },
    languages: {
      title: 'भाषाएँ एवं अनुवाद',
      subtitle: 'पवित्र भारतीय लिपियों में टाइप करें, श्लोकों का सटीक अनुवाद करें और शब्द-दर-शब्द अर्थ जानें।',
      keyboardTab: 'कीबोर्ड',
      translateTab: 'अनुवाद',
      textTranslationMode: 'पाठ अनुवाद',
      ocrMode: 'चित्र एवं पांडुलिपि OCR',
      autoDetect: 'स्वतः पहचानें',
      tryVerseLabel: 'श्लोक आज़माएँ:',
      sourcePlaceholder: 'अनुवाद के लिए पवित्र श्लोक, सूत्र या दार्शनिक प्रश्न यहाँ लिखें...',
      devanagariOption: 'देवनागरी (Devanagari)',
      gujaratiOption: 'ગુજરાતી (Gujarati)',
      copy: 'कॉपी',
      copied: 'कॉपी हुआ',
      clear: 'साफ़ करें',
      chars: 'अक्षर',
      translateTo: 'अनुवाद भाषा:',
      translateCta: 'अनुवाद करें →',
      translating: 'अनुवाद हो रहा है...',
      shiftHint: '⇧ Shift (मात्राएँ / संयुक्ताक्षर)',
      spaceLabel: 'स्पेस',
      backspaceLabel: '⌫ बैकस्पेस',
      placeholderKb: 'नीचे दी गई कुंजियों से लिखें या सीधे टाइप करें...',
      translationEmptyTitle: 'अनुवाद और पद-विश्लेषण',
      translationEmptyDesc: 'अनुवाद, IAST लिप्यंतरण और शब्द-दर-शब्द विश्लेषण यहाँ दिखाई देगा।',
    },
    auth: {
      sanctumAccess: 'गुरुकुल प्रवेश',
      welcomePrefix: 'स्वागत है',
      brandName: 'AI Gurukul',
      loginSubtitle: 'सत्र आरंभ करने के लिए अपना पूरा नाम और ईमेल पता दर्ज करें।',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'अपना नाम दर्ज करें',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'अपना ईमेल दर्ज करें',
      continueBtn: 'आगे बढ़ें',
      signingIn: 'प्रवेश हो रहा है...',
      enteringSanctum: 'गुरुकुल में प्रवेश हो रहा है...',
      nameError: 'कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।',
      emailError: 'कृपया एक मान्य ईमेल पता दर्ज करें।',
      sacredEnrollment: 'पवित्र नामांकन',
      beginQuest: 'अपनी यात्रा आरंभ करें',
      registerSubtitle: 'अपना खाता बनाएँ और अध्ययन के लिए अपना मार्गदर्शक चुनें।',
      enrollBtn: 'AI Gurukul में नामांकन करें',
      creatingAccount: 'खाता बनाया जा रहा है...',
      alreadyHaveAccount: 'क्या आपका पहले से खाता है?',
      logInLink: 'लॉग इन करें',
    },
    documents: {
      breadcrumbTitle: 'पवित्र ज्ञान संग्रह एवं RAG स्टूडियो',
      heroTitle: 'पवित्र ज्ञान संग्रह एवं RAG स्टूडियो',
    },
  },
  gu: {
    nav: {
      library: 'પુસ્તકાલય',
      wisdom: 'જ્ઞાન સંવાદ',
      ayurveda: 'આયુર્વેદ',
      graph: 'જ્ઞાન ગ્રાફ',
      quizzes: 'ક્વિઝ',
      games: 'રમતો',
      translate: 'અનુવાદ',
      brandTitle: 'એઆઈ ગુરુકુળ',
      brandTagline: 'વૈદિક બુદ્ધિમત્તા 2.0',
      login: 'લૉગિન',
      enroll: 'નોંધણી',
      signOut: 'લૉગ આઉટ',
      resumeGame: 'રમત ચાલુ રાખો',
      adminDashboard: 'એડમિન ડેશબોર્ડ',
      role: 'ભૂમિકા',
      status: 'સ્થિતિ',
      completed: 'પૂર્ણ',
      activeStatus: 'સક્રિય',
      roleAdmin: 'એડમિન',
      roleLearner: 'વિદ્યાર્થી',
      roleScholar: 'વિદ્વાન',
      language: 'ભાષા',
      navigationMenu: 'નેવિગેશન મેનૂ',
      close: 'બંધ કરો',
      seekerIdentity: 'સાધક ઓળખ',
      sanctumShortcuts: 'ઝડપી માર્ગો',
      sanctumHomeOverview: 'મુખ્ય પૃષ્ઠ',
    },
    footer: {
      tagline: 'શાશ્વત જ્ઞાન. આધુનિક શિક્ષણ.',
      desc: 'વિદ્યાર્થીઓને ભારતના પ્રાચીન મહાકાવ્યો, દર્શન અને સભાન વારસા સાથે જોડવું.',
      explore: 'અન્વેષણ કરો',
      resources: 'સંસાધનો',
      about: 'પરિચય',
      followUs: 'અમારી સાથે જોડાઓ',
      madeWith: 'પ્રેમથી નિર્મિત',
      inIndia: 'ભારતમાં',
      copyright: '© 2026 AiGurukul Technologies. સર્વાધિકાર સુરક્ષિત.',
      privacy: 'ગોપનીયતા નીતિ',
      terms: 'સેવાની શરતો',
      support: 'સહાય',
      close: 'બંધ કરો',
      links: {
        library: 'પુસ્તકાલય',
        quizzes: 'ક્વિઝ નિર્માતા',
        graph: 'જ્ઞાન ગ્રાફ',
        aiAssistant: 'એઆઈ સહાયક',
        ramayanMahabharat: 'રામાયણ અને મહાભારત',
        ayurveda: 'આયુર્વેદ',
        temples: 'મંદિરો',
        indianCulture: 'ભારતીય સંસ્કૃતિ',
        aboutUs: 'AiGurukul વિશે',
        howItWorks: 'કેવી રીતે કાર્ય કરે છે',
        faqs: 'વારંવાર પૂછાતા પ્રશ્નો',
        contactUs: 'સંપર્ક કરો',
      },
    },
    home: {
      heroLines: ['જીવનમાં મૂંઝવણ છે?', '5000 વર્ષના જ્ઞાન પાસેથી', 'માર્ગદર્શન મેળવો.'],
      eyebrow: 'પ્રાચીન જ્ઞાન · આધુનિક ઉકેલ',
      subtitle: 'પ્રાચીન ભારતીય જ્ઞાનનું અન્વેષણ કરો અને આધુનિક જીવન માટે વ્યવહારુ ઉકેલો શોધો.',
      stats: {
        guides: 'જ્ઞાન માર્ગદર્શકો',
        languages: 'ભાષાઓ',
        plants: 'ઔષધીય વનસ્પતિઓ',
        nodes: 'જ્ઞાન બિંદુઓ',
      },
      features: {
        learnConcepts: {
          badge: 'શીખો અને જાણો',
          title: 'સિદ્ધાંતો શીખો',
          subtitle: 'ભારતીય જ્ઞાન જાણો',
          desc: 'ભગવદ્ ગીતા, પંચતંત્ર, આયુર્વેદ અને અન્ય ગ્રંથોમાંથી વાર્તાઓ, બોધ અને જીવનના પાઠ શીખો.',
          cta: 'બધા અધ્યાયો જુઓ',
        },
        solveProblem: {
          badge: 'વ્યક્તિગત માર્ગદર્શન',
          title: 'સમસ્યાનો ઉકેલ',
          subtitle: 'જીવન માટે માર્ગદર્શન',
          desc: 'તમારા મનની વાત રજૂ કરો અને શ્રી કૃષ્ણ તથા ચાણક્યના જ્ઞાનમાંથી વ્યવહારુ માર્ગદર્શન મેળવો.',
          cta: 'વ્યક્તિગત માર્ગદર્શન મેળવો',
        },
        knowledgeGraph: {
          badge: 'સંબંધો જાણો',
          title: 'જ્ઞાન ગ્રાફ',
          subtitle: 'જ્ઞાનના જોડાણો સમજો',
          desc: 'ભારતના મહાન શાસ્ત્રો, દર્શન, પરંપરાઓ અને ઋષિઓ કેવી રીતે જોડાયેલા છે તેનું અન્વેષણ કરો.',
          cta: 'જોડાણો જુઓ',
        },
        translator: {
          badge: '6 ભાષાઓ',
          title: 'હસ્તપ્રત અનુવાદક',
          subtitle: 'પ્રાચીન ગ્રંથો સમજો',
          desc: 'સરળ અનુવાદ અને ઓન-સ્ક્રીન ભાષા કીબોર્ડની મદદથી પ્રાચીન ગ્રંથોનો અભ્યાસ કરો.',
          cta: 'હસ્તપ્રત અનુવાદ કરો',
        },
        quizGen: {
          badge: 'તમારી ક્વિઝ બનાવો',
          title: 'ક્વિઝ નિર્માતા',
          subtitle: 'પોતાની ક્વિઝ બનાવો',
          desc: 'કોઈ વિષય પસંદ કરો અથવા દસ્તાવેજ અપલોડ કરીને ઇન્ટરેક્ટિવ ક્વિઝ બનાવો અને જ્ઞાન ચકાસો.',
          cta: 'ક્વિઝ બનાવો',
        },
        playGame: {
          badge: 'રમો અને જીતો',
          title: 'રમત રમો',
          subtitle: 'રમત દ્વારા શીખો',
          desc: 'રસપ્રદ કોયડાઓ અને જ્ઞાનની રમતો ઉકેલો. સિક્કા કમાઓ, પડકારો પૂર્ણ કરો અને ઇનામો મેળવો.',
          cta: 'રમો અને ઇનામ મેળવો',
        },
      },
      guides: {
        eyebrow: 'આચાર્યાઃ • પ્રાચીન જ્ઞાનના માર્ગદર્શકો',
        title: 'ભારતના મહાન જ્ઞાન આચાર્યો પાસેથી શીખો',
        subtitle: 'ભારતીય પરંપરાના મહાન ચિંતકો અને ગુરુઓને મળો. તેમના શાશ્વત ઉપદેશો દ્વારા રોજિંદા જીવનનું માર્ગદર્શન મેળવો.',
        seekGuidance: 'માર્ગદર્શન મેળવો',
        personas: {
          krishna: {
            name: 'ભગવાન શ્રી કૃષ્ણ',
            domain: 'ભગવદ્ ગીતા અને ધર્મ',
            desc: 'કર્તવ્ય, સારા નિર્ણયો, શાંત મન અને જીવનના પડકારોનો સામનો કરવાની સમજ મેળવો.',
          },
          chanakya: {
            name: 'ચાણક્ય પંડિત',
            domain: 'અર્થશાસ્ત્ર અને નીતિ',
            desc: 'ચતુર નિર્ણયો, નેતૃત્વ, શિસ્ત અને સંબંધો અંગેના વ્યવહારુ પાઠ શીખો.',
          },
          charaka: {
            name: 'વૈદ્ય ચરક',
            domain: 'આયુર્વેદ અને સ્વાસ્થ્ય',
            desc: 'સ્વસ્થ જીવનશૈલી, આહાર, દિનચર્યા અને શરીર-મનના સંતુલનનું પરંપરાગત જ્ઞાન જાણો.',
          },
          vyasa: {
            name: 'મહર્ષિ વેદવ્યાસ',
            domain: 'મહાભારત અને વેદાંત',
            desc: 'હિંમત, પરિવાર, સત્ય અને યોગ્ય આચરણની પ્રેરણાદાયી કથાઓ અને ઉપદેશો જાણો.',
          },
          patanjali: {
            name: 'મહર્ષિ પતંજલિ',
            domain: 'યોગ સૂત્ર અને મન',
            desc: 'યોગ, એકાગ્રતા અને આત્મ-સંયમ દ્વારા શાંત અને સંતુલિત મન કેવી રીતે કેળવવું તે શીખો.',
          },
        },
      },
    },
    ayurveda: {
      title: 'આયુર્વેદ અને પવિત્ર વનસ્પતિ કોષ',
      subtitle: 'આયુર્વેદની ઔષધીય વનસ્પતિઓ, તેમના સ્વાસ્થ્ય લાભો, પરંપરાગત ઉપયોગો અને શરીરમાં સંતુલન જાળવવાની રીત જાણો.',
      searchPlaceholder: 'છોડનું નામ, સંસ્કૃત નામ, લક્ષણ અથવા ફાયદા શોધો...',
      doshaAction: 'દોષ પ્રભાવ',
      allPlants: 'બધા છોડ',
      vata: 'વાત',
      pitta: 'પિત્ત',
      kapha: 'કફ',
      tridosha: 'ત્રિદોષહર',
      targetSystem: 'લક્ષિત અંગ તંત્ર',
      allTargetSystems: 'બધા અંગ તંત્રો',
      systems: {
        vitality: 'જીવન શક્તિ',
        brain: 'મન અને એકાગ્રતા',
        immunity: 'રોગપ્રતિકારક શક્તિ',
        digestion: 'પાચન',
        skin: 'ત્વચા શુદ્ધિ',
        joints: 'સાંધાનું સ્વાસ્થ્ય',
        heart: 'હૃદય',
      },
      showing: 'દર્શાવેલ',
      of: 'માંથી',
      medicinalPlants: 'ઔષધીય વનસ્પતિઓ',
      resetFilters: 'ફિલ્ટર રીસેટ કરો',
      noPlantsFound: 'કોઈ વનસ્પતિ મળી નથી',
      showAll: 'બધી વનસ્પતિઓ જુઓ',
      exploreRemedy: 'ઔષધિ જુઓ',
      primerTitle: 'ઔષધિ, અનુપાન અને સમયનું મહત્વ',
      primerSubtitle: 'ચરક સંહિતા અનુસાર દરેક વનસ્પતિ ચાર શાસ્ત્રીય ગુણધર્મો દ્વારા કાર્ય કરે છે:',
    },
    library: {
      sacredText: 'પવિત્ર ગ્રંથ',
      continueLearning: 'અભ્યાસ ચાલુ રાખો →',
      continueChapter: (num: number) => `અભ્યાસ ચાલુ રાખો (અધ્યાય ${num}) →`,
      exploreChapters: (count: number) => `બધા ${count} અધ્યાયો જુઓ`,
      testYourself: 'પોતાની કસોટી કરો',
      consultSages: 'આચાર્યોને પૂછો',
      unabridgedText: 'મૂળ ગ્રંથ ↗',
      meditativeDrone: 'ધ્યાન નાદ',
      omDronePlaying: 'ૐ નાદ ચાલુ છે',
      personalProgress: 'વ્યક્તિગત પ્રગતિ',
      complete: 'પૂર્ણ',
      readLabel: 'વાંચેલ',
      readyLabel: (num: number) => `અધ્યાય ${num} તૈયાર`,
      chapterWiseLearning: 'અધ્યાય મુજબ અભ્યાસ',
      exploreBookDesc: (total: number, title: string) => `${title} ના બધા ${total} અધ્યાયોનો અભ્યાસ કરો`,
      readingHistory: 'વાંચન સ્થિતિ:',
      all: 'બધા',
      readFilter: 'વાંચેલા',
      remaining: 'બાકી',
      thematicFilter: 'વિષય ફિલ્ટર:',
      allThemes: 'બધા વિષયો',
      reset: 'રીસેટ',
      searchPlaceholder: 'અધ્યાય શોધો...',
      grid: 'ગ્રીડ',
      list: 'યાદી',
      chapterOf: (num: number, total: number) => `અધ્યાય ${num} / ${total}`,
      readShloka: 'શ્લોક વાંચો',
      markRead: 'વાંચેલ તરીકે નોંધો',
      markedRead: '✓ વાંચેલ',
      askSages: 'આચાર્યોને પૂછો',
      quizzes: 'ક્વિઝ',
      books: {
        gita: 'ભગવદ્ ગીતા',
        ramayana: 'વાલ્મીકિ રામાયણ',
        mahabharata: 'મહાભારત',
        panchatantra: 'પંચતંત્ર',
        ayurveda: 'ચરક સંહિતા',
        arthashastra: 'અર્થશાસ્ત્ર',
        yogasutras: 'પતંજલિ યોગ સૂત્ર',
      },
    },
    wisdom: {
      title: 'વૈદિક જ્ઞાન સંવાદ',
      signInSave: 'ઇતિહાસ સાચવવા લૉગિન કરો',
      history: 'ઇતિહાસ',
    },
    graph: {
      title: 'વૈદિક જ્ઞાન ગ્રાફ',
      subtitle: 'એકબીજા સાથે જોડાયેલા વૈદિક જ્ઞાન ગ્રાફ દ્વારા ભારતીય દર્શન, સિદ્ધાંતો, પવિત્ર ગ્રંથો, ષડ્દર્શન અને મહાન ઋષિઓના સંબંધોનું અન્વેષણ કરો.',
      allEntities: 'બધા ઘટકો',
      searchPlaceholder: 'સિદ્ધાંતો, ગ્રંથો, ઋષિઓ શોધો...',
      stats: {
        nodes: 'દાર્શનિક બિંદુઓ',
        edges: 'અર્થપૂર્ણ જોડાણો',
        darshanas: 'દર્શન પરંપરાઓ',
        doctrines: 'તત્ત્વો અને સિદ્ધાંતો',
        texts: 'મૂળ ગ્રંથો',
      },
      types: {
        concept: 'સિદ્ધાંતો',
        text: 'મૂળ ગ્રંથો',
        tradition: 'દર્શન (પરંપરાઓ)',
        author: 'ઋષિઓ અને આચાર્યો',
        practice: 'સાધના અને અભ્યાસ',
      },
    },
    games: {
      title: 'તમારી રમત પસંદ કરો',
      subtitle: 'રસપ્રદ કોયડાઓ દ્વારા કથાઓ અને જ્ઞાનનું અન્વેષણ કરો.',
      solved: 'ઉકેલાયેલ',
      map: 'નકશો',
      levelGrid: 'સ્તર ગ્રીડ',
      shop: 'દુકાન',
      profile: 'પ્રોફાઇલ',
      sound: 'અવાજ',
      soundEffects: 'ધ્વનિ અસરો',
      on: 'ચાલુ',
      off: 'બંધ',
      gamesBack: 'રમતો',
      level: 'સ્તર',
      reshuffle: 'ફરીથી ભેળવો',
      pause: 'રોકો',
      resume: 'ચાલુ રાખો',
      pausedTitle: 'રમત અટકાવેલ છે',
      pausedSubtitle: 'તમે તૈયાર હોવ ત્યારે રમત ફરીથી શરૂ કરો.',
      gameMode: 'રમત મોડ',
      slideMode: 'સ્લાઇડ મોડ',
      swapMode: 'સ્વેપ મોડ',
      music: 'સંગીત',
      ambientMusic: 'શાંત પૃષ્ઠભૂમિ સંગીત',
      restartLevel: 'સ્તર ફરી શરૂ કરો',
      divineHints: 'દિવ્ય સંકેતો',
      emptyHints: 'સંકેત જોવા માટે કોઈ ટુકડો તેના સાચા સ્થાને મૂકો.',
      guessTheName: 'નામ ઓળખો',
      guessPlaceholder: 'અહીં નામ લખો...',
      submit: 'જમા કરો',
      needClue: 'સંકેત જોઈએ છે?',
      hideClue: 'સંકેત છુપાવો',
      coins: 'સિક્કા',
      nextLevel: 'આગળનું સ્તર',
      levelCompleted: 'અભિનંદન! સ્તર પૂર્ણ થયું!',
      categories: {
        ramayan: { name: 'રામાયણ', subtitle: 'શ્રી રામની જીવન યાત્રા' },
        mahabharat: { name: 'મહાભારત', subtitle: 'ભારતનું મહાન મહાકાવ્ય' },
        ayurveda: { name: 'આયુર્વેદ', subtitle: 'જીવનનું પ્રાચીન વિજ્ઞાન' },
        temples: { name: 'દિવ્ય મંદિરો', subtitle: 'સ્થાપત્ય કલાના અદ્ભુત ધામો' },
        culture: { name: 'ભારતીય સંસ્કૃતિ', subtitle: 'આપણા મૂળ, આપણો વારસો' },
      },
    },
    languages: {
      title: 'ભાષાઓ અને અનુવાદ',
      subtitle: 'પવિત્ર ભારતીય લિપિઓમાં ટાઇપ કરો, શ્લોકોનો સચોટ અનુવાદ કરો અને શબ્દશઃ અર્થ જાણો.',
      keyboardTab: 'કીબોર્ડ',
      translateTab: 'અનુવાદ',
      textTranslationMode: 'પાઠ અનુવાદ',
      ocrMode: 'છબી અને હસ્તપ્રત OCR',
      autoDetect: 'આપોઆપ ઓળખો',
      tryVerseLabel: 'શ્લોક અજમાવો:',
      sourcePlaceholder: 'અનુવાદ માટે પવિત્ર શ્લોક, સૂત્ર અથવા દાર્શનિક પ્રશ્ન અહીં લખો...',
      devanagariOption: 'देवनागरी (Devanagari)',
      gujaratiOption: 'ગુજરાતી (Gujarati)',
      copy: 'કૉપિ',
      copied: 'કૉપિ થયું',
      clear: 'સાફ કરો',
      chars: 'અક્ષરો',
      translateTo: 'અનુવાદ ભાષા:',
      translateCta: 'અનુવાદ કરો →',
      translating: 'અનુવાદ થઈ રહ્યો છે...',
      shiftHint: '⇧ Shift (માત્રાઓ / જોડાક્ષરો)',
      spaceLabel: 'સ્પેસ',
      backspaceLabel: '⌫ બૅકસ્પેસ',
      placeholderKb: 'નીચેની કીથી લખો અથવા સીધું ટાઇપ કરો...',
      translationEmptyTitle: 'અનુવાદ અને પદ-વિશ્લેષણ',
      translationEmptyDesc: 'અનુવાદ, IAST લિપ્યંતરણ અને શબ્દશઃ વિશ્લેષણ અહીં દેખાશે.',
    },
    auth: {
      sanctumAccess: 'ગુરુકુળ પ્રવેશ',
      welcomePrefix: 'સ્વાગત છે',
      brandName: 'AI Gurukul',
      loginSubtitle: 'પ્રવેશ કરવા માટે તમારું પૂરું નામ અને ઇમેઇલ સરનામું દાખલ કરો.',
      fullNameLabel: 'પૂરું નામ',
      fullNamePlaceholder: 'તમારું નામ લખો',
      emailLabel: 'ઇમેઇલ સરનામું',
      emailPlaceholder: 'તમારું ઇમેઇલ લખો',
      continueBtn: 'આગળ વધો',
      signingIn: 'પ્રવેશ થઈ રહ્યો છે...',
      enteringSanctum: 'ગુરુકુળમાં પ્રવેશ થઈ રહ્યો છે...',
      nameError: 'કૃપા કરીને તમારું પૂરું નામ લખો (ઓછામાં ઓછા 2 અક્ષરો).',
      emailError: 'કૃપા કરીને માન્ય ઇમેઇલ સરનામું દાખલ કરો.',
      sacredEnrollment: 'પવિત્ર નોંધણી',
      beginQuest: 'તમારી યાત્રા શરૂ કરો',
      registerSubtitle: 'તમારું ખાતું બનાવો અને અભ્યાસ માટે તમારા માર્ગદર્શક પસંદ કરો.',
      enrollBtn: 'AI Gurukul માં નોંધણી કરો',
      creatingAccount: 'ખાતું બની રહ્યું છે...',
      alreadyHaveAccount: 'પહેલેથી ખાતું છે?',
      logInLink: 'લૉગ ઇન કરો',
    },
    documents: {
      breadcrumbTitle: 'પવિત્ર જ્ઞાન સંગ્રહ અને RAG સ્ટુડિયો',
      heroTitle: 'પવિત્ર જ્ઞાન સંગ્રહ અને RAG સ્ટુડિયો',
    },
  },
};
