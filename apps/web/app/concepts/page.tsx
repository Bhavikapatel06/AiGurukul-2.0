'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../../hooks/useAuth';
import { trackActivity } from '../../lib/activity';

// =========================================================================
// DATA STRUCTURES
// =========================================================================

interface WordMeaning {
  sanskrit: string;
  transliteration: string;
  meaning: string;
}

interface ChapterDetail {
  id: string;
  number: number;
  sanskritTitle: string;
  transliteration: string;
  englishTitle: string;
  summary: string;
  tags: string[];
  keyShloka: {
    speaker?: string;
    sanskrit: string;
    transliteration: string;
    translation: string;
    wordBreakdown?: WordMeaning[];
  };
  coreLesson: string;
  modernConnection: string;
  onlineReadUrl: string;
}

interface AncientBook {
  id: string;
  title: string;
  sanskritTitle: string;
  heroImage: string;
  heroHighlights: [string, string, string];
  heroQuote: string;
  heroQuoteSource: string;
  icon: string;
  color: string;
  author: string;
  period: string;
  scope: string;
  tradition: string;
  overview: string;
  fullOnlineUrl: string;
  chapters: ChapterDetail[];
}

// =========================================================================
// CANONICAL ANCIENT BOOKS REPOSITORY
// =========================================================================

const ANCIENT_BOOKS: AncientBook[] = [
  // -----------------------------------------------------------------------
  // 1. BHAGAVAD GITA (All 18 Chapters)
  // -----------------------------------------------------------------------
  {
    id: 'gita',
    title: 'Bhagavad Gita',
    sanskritTitle: 'श्रीमद्भगवद्गीता',
    heroImage: '/images/library/gita.webp',
    heroHighlights: ['18 Chapters', '700 Shlokas', 'Timeless Wisdom'],
    heroQuote: 'Whenever there is a decline in righteousness and a rise in unrighteousness, I manifest Myself.',
    heroQuoteSource: 'Bhagavad Gita (4.7)',
    icon: '🕉️',
    color: '#C6A45C',
    author: 'Maharishi Vedavyasa (Krishna-Arjuna Dialogue)',
    period: '~500 BCE – 200 BCE',
    scope: '18 Chapters · 700 Shlokas',
    tradition: 'Prasthanatrayi · Bhishma Parva of Mahabharata',
    overview:
      'A 700-verse dialogue between Prince Arjuna and Lord Krishna on the battlefield of Kurukshetra. Each of the 18 chapters focuses on a different path to liberation — duty, action, devotion, psychological mastery, or transcendental knowledge.',
    fullOnlineUrl: 'https://www.holy-bhagavad-gita.org/',
    chapters: [
      {
        id: 'gita-ch-1',
        number: 1,
        sanskritTitle: 'अर्जुन विषाद योग',
        transliteration: 'Arjuna Vishada Yoga',
        englishTitle: "The Yoga of Arjuna's Grief",
        summary:
          'Arjuna sees his own teachers, mentors, and kinsmen aligned for battle. Overcome with ethical anguish and emotional paralysis, he drops his bow Gandiva.',
        tags: ['Grief', 'Duty', 'Paralysis', 'Dilemma'],
        keyShloka: {
          speaker: 'धृतराष्ट्र उवाच —',
          sanskrit:
            'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः।\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय॥',
          transliteration:
            'dharma-kṣetre kuru-kṣetre samavetā yuyutsavaḥ |\nmāmakāḥ pāṇḍavāś caiva kim akurvata sañjaya ||',
          translation:
            'Dhritarashtra said: O Sanjaya, assembled on the sacred plain of Kurukshetra with a desire to fight, what did my sons and the sons of Pandu do?',
          wordBreakdown: [
            { sanskrit: 'धर्मक्षेत्रे', transliteration: 'dharma-kṣetre', meaning: 'in the field of righteousness' },
            { sanskrit: 'कुरुक्षेत्रे', transliteration: 'kuru-kṣetre', meaning: 'at the sacred field of Kurukshetra' },
            { sanskrit: 'समवेताः', transliteration: 'samavetāḥ', meaning: 'assembled together' },
            { sanskrit: 'युयुत्सवः', transliteration: 'yuyutsavaḥ', meaning: 'desiring to fight' },
            { sanskrit: 'मामकाः', transliteration: 'māmakāḥ', meaning: 'my people' },
            { sanskrit: 'पाण्डवाः', transliteration: 'pāṇḍavāḥ', meaning: 'the sons of Pandu' },
          ],
        },
        coreLesson:
          'Even the greatest warrior can be paralysed by emotion. Acknowledging grief is the first step to wisdom.',
        modernConnection:
          'Arjuna shows classic acute stress response symptoms — racing heart, trembling limbs, mental fog. Modern psychology calls this "crisis paralysis." Before we can solve a life dilemma, we must face our subconscious attachments.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/1',
      },
      {
        id: 'gita-ch-2',
        number: 2,
        sanskritTitle: 'सांख्य योग',
        transliteration: 'Sankhya Yoga',
        englishTitle: 'The Yoga of Knowledge',
        summary:
          'Krishna reveals the immortal nature of the Soul (Atman), the transient nature of the body, and introduces the foundational formula of Nishkama Karma.',
        tags: ['Soul', 'Immortality', 'Nishkama Karma', 'Equanimity'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
          transliteration:
            'karmaṇy evādhikāras te mā phaleṣu kadācana |\nmā karma-phala-hetur bhūr mā te saṅgo \'stv akarmaṇi ||',
          translation:
            'You have a right only to perform your duty, but never to the fruits of action. Never consider yourself the cause of results, nor let your attachment be to inaction.',
          wordBreakdown: [
            { sanskrit: 'कर्मणि', transliteration: 'karmaṇi', meaning: 'in action / duty' },
            { sanskrit: 'एव', transliteration: 'eva', meaning: 'only' },
            { sanskrit: 'अधिकारः', transliteration: 'adhikāraḥ', meaning: 'right / mastery' },
            { sanskrit: 'ते', transliteration: 'te', meaning: 'your' },
            { sanskrit: 'मा फलेषु', transliteration: 'mā phaleṣu', meaning: 'never in the results' },
            { sanskrit: 'अकर्मणि', transliteration: 'akarmaṇi', meaning: 'in inaction / sloth' },
          ],
        },
        coreLesson:
          'Focus 100% of your energy on your craft and preparation, not on outcome anxiety.',
        modernConnection:
          'Outcome bias and anxiety cripple modern high-performers during exams and career interviews. Detaching from the scoreboard while giving full effort maximizes flow state and psychological resilience.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/2',
      },
      {
        id: 'gita-ch-3',
        number: 3,
        sanskritTitle: 'कर्म योग',
        transliteration: 'Karma Yoga',
        englishTitle: 'The Yoga of Action',
        summary:
          'Krishna teaches that one cannot abstain from action. One must perform duties as a sacred contribution to society (Lokasamgraha) without selfish desire.',
        tags: ['Action', 'Duty', 'Selfless Work', 'Lokasamgraha'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यद्यदाचरति श्रेष्ठस्तत्तदेवेतरोजनः।\nस यत्प्रमाणं कुरुते लोकस्तदनुवर्तते॥',
          transliteration:
            'yad yad ācarati śreṣṭhas tat tad evetaro janaḥ |\nsa yat pramāṇaṁ kurute lokas tad anuvartate ||',
          translation:
            'Whatever standard a great person sets by exemplary action, ordinary people follow. Whatever benchmark they establish, the entire world pursues.',
        },
        coreLesson:
          'Leadership is not about commanding others; it is about inspiring through personal integrity.',
        modernConnection:
          'In modern corporate culture and parenting, authentic values are caught, not taught. Leaders who hold themselves to high ethical benchmarks naturally build high-trust organizations.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/3',
      },
      {
        id: 'gita-ch-4',
        number: 4,
        sanskritTitle: 'ज्ञान कर्म संन्यास योग',
        transliteration: 'Jnana Karma Sanyasa Yoga',
        englishTitle: 'The Yoga of Knowledge & Renunciation of Action',
        summary:
          'The ancient lineage of spiritual wisdom is explained. Action ignited by the fire of wisdom ceases to create binding karma.',
        tags: ['Wisdom', 'Avatara', 'Dharma', 'Sacrifice'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥',
          transliteration:
            'yadā yadā hi dharmasya glānir bhavati bhārata |\nabhyutthānam adharmasya tadātmānaṁ sṛjāmy aham ||',
          translation:
            'Whenever there is a decline in righteousness and a rise in unrighteousness, O Bharata, at that time I manifest Myself.',
        },
        coreLesson:
          'When moral order collapses, the universe naturally organizes forces to restore balance.',
        modernConnection:
          'Whenever corrupt or toxic systems reach an unsustainable tipping point, whistleblowers, courageous innovators, and reformers emerge to realign humanity with ethical principles.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/4',
      },
      {
        id: 'gita-ch-5',
        number: 5,
        sanskritTitle: 'कर्म संन्यास योग',
        transliteration: 'Karma Sanyasa Yoga',
        englishTitle: 'The Yoga of Renunciation',
        summary:
          'Clarifies the harmony between outer duty and inner detachment. Like a lotus leaf untouched by water, the wise person acts in the world without being stained.',
        tags: ['Renunciation', 'Inner Peace', 'Lotus Metaphor'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः।\nलिप्यते न स पापेन पद्मपत्रमिवाम्भसा॥',
          transliteration:
            'brahmaṇy ādhāya karmāṇi saṅgaṁ tyaktvā karoti yaḥ |\nlipyate na sa pāpena padma-patram ivāmbhasā ||',
          translation:
            'One who acts offering all deeds to the Supreme, abandoning all selfish attachment, remains untouched by negativity, like a lotus leaf in water.',
        },
        coreLesson:
          'You do not have to escape the world to be pure. Engage fully, but do not let greed stick to your soul.',
        modernConnection:
          'You can work in high-pressure finance, tech, or politics without letting cynical, manipulative office politics erode your inner character.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/5',
      },
      {
        id: 'gita-ch-6',
        number: 6,
        sanskritTitle: 'आत्मसंयम योग',
        transliteration: 'Atma Samyama Yoga',
        englishTitle: 'The Yoga of Meditation & Mind Mastery',
        summary:
          'The practical manual of Dhyana (meditation). The mind can be your greatest friend or your deadliest adversary depending on how it is disciplined.',
        tags: ['Meditation', 'Mind Control', 'Habits', 'Self-Mastery'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
          transliteration:
            'uddhared ātmanātmānaṁ nātmānam avasādayet |\nātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ ||',
          translation:
            'Elevate yourself through your own mind; do not degrade yourself. For the mind alone is your best ally, and the mind alone is your worst enemy.',
        },
        coreLesson:
          'Nobody can save you if your own self-talk is destructive; nobody can defeat you if your mind is disciplined.',
        modernConnection:
          'Modern cognitive behavioral therapy (CBT) revolves around this truth: reframing negative self-talk into constructive agency is the key to overcoming depression and self-sabotage.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/6',
      },
      {
        id: 'gita-ch-7',
        number: 7,
        sanskritTitle: 'ज्ञान विज्ञान योग',
        transliteration: 'Jnana Vijnana Yoga',
        englishTitle: 'The Yoga of Knowledge & Realization',
        summary:
          'Krishna reveals the twin energies of the cosmos: the material nature (Prakriti) and the conscious spirit (Purusha).',
        tags: ['Creation', 'Cosmic Energy', 'Realization'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव॥',
          transliteration:
            'mattaḥ parataraṁ nānyat kiñcid asti dhanañjaya |\nmayi sarvam idaṁ protaṁ sūtre maṇi-gaṇā iva ||',
          translation:
            'There is nothing higher than Me, O Arjuna. All this universe is strung upon Me, like pearls upon a sacred thread.',
        },
        coreLesson:
          'Behind diverse physical phenomena lies an underlying unifying consciousness.',
        modernConnection:
          'Just as theoretical physics seeks the unified field theory behind all forces, ancient Indian thought recognized the fundamental interconnection of all life.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/7',
      },
      {
        id: 'gita-ch-8',
        number: 8,
        sanskritTitle: 'अक्षरब्रह्म योग',
        transliteration: 'Akshara Brahma Yoga',
        englishTitle: 'The Yoga of the Imperishable Absolute',
        summary:
          'Explains the mystery of death, the nature of continuous mindfulness, and how the focus of one’s lifetime thoughts determines transition.',
        tags: ['Mindfulness', 'Death', 'Cosmic Cycles'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'अन्तकाले च मामेव स्मरन्मुक्त्वा कलेवरम्।\nयः प्रयाति स मद्भावं याति नास्त्यत्र संशयः॥',
          transliteration:
            'anta-kāle ca mām eva smaran muktvā kalevaram |\nyaḥ prayāti sa mad-bhāvaṁ yāti nāsty atra saṁśayaḥ ||',
          translation:
            'Whoever remembers Me at the time of leaving the body attains My divine state; of this there is no doubt.',
        },
        coreLesson:
          'What you practice every day is what will spontaneously surface in times of extreme crisis.',
        modernConnection:
          'Under extreme pressure, soldiers, surgeons, and athletes do not rise to the occasion; they sink to the level of their daily training habits.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/8',
      },
      {
        id: 'gita-ch-9',
        number: 9,
        sanskritTitle: 'राजविद्या राजगुह्य योग',
        transliteration: 'Raja Vidya Raja Guhya Yoga',
        englishTitle: 'The Yoga of Sovereign Science & Secret',
        summary:
          'The most profound confidential science of devotion: how the Divine personally supports those who surrender wholeheartedly with pure intention.',
        tags: ['Grace', 'Devotion', 'Protection'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥',
          transliteration:
            'ananyāś cintayanto māṁ ye janāḥ paryupāsate |\nteṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham ||',
          translation:
            'To those who constantly contemplate Me with undivided devotion, I personally provide what they lack and preserve what they possess.',
        },
        coreLesson:
          'Complete trust in righteous principles dissolves the paralysis of chronic worry.',
        modernConnection:
          'Psychological surrender to purpose frees immense cognitive bandwidth previously wasted on catastrophic future anxieties.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/9',
      },
      {
        id: 'gita-ch-10',
        number: 10,
        sanskritTitle: 'विभूति योग',
        transliteration: 'Vibhuti Yoga',
        englishTitle: 'The Yoga of Divine Splendors',
        summary:
          'Krishna enumerates how the Divine is present as the highest excellence in every category of creation.',
        tags: ['Excellence', 'Divine Spark', 'Wonder'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यद्यद्विभूतिमत्सत्त्वं श्रीमदूर्जितमेव वा।\nतत्तदेवावगच्छ त्वं मम तेजोऽंशसम्भवम्॥',
          transliteration:
            'yad yad vibhūtimat sattvaṁ śrīmad ūrjitam eva vā |\ntat tad evāvagaccha tvaṁ mama tejo-\'ṁśa-sambhavam ||',
          translation:
            'Whatever is glorious, majestic, beautiful, or mighty in this world, understand it to be born of a mere spark of My supreme splendor.',
        },
        coreLesson:
          'Cultivate awe for exceptional beauty, intelligence, and virtue in the world around you.',
        modernConnection:
          'Cultivating daily gratitude and awe for nature and human brilliance is scientifically proven to reduce cortisol and increase creative problem-solving.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/10',
      },
      {
        id: 'gita-ch-11',
        number: 11,
        sanskritTitle: 'विश्वरूप दर्शन योग',
        transliteration: 'Vishwarupa Darshana Yoga',
        englishTitle: 'The Yoga of the Cosmic Vision',
        summary:
          'Arjuna receives divine sight and witnesses the awe-inspiring, terrifying cosmic form of Krishna encompassing time, life, and annihilation.',
        tags: ['Cosmic Vision', 'Time', 'Awe', 'Kala'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'कालोऽस्मि लोकक्षयकृत्प्रवृद्धो लोकान्समाहर्तुमिह प्रवृत्ततः।\nऋतेऽपि त्वां न भविष्यन्ति सर्वे येऽवस्थिताः प्रत्यनीकेषु योधाः॥',
          transliteration:
            'kālo \'smi loka-kṣaya-kṛt pravṛddho lokān samāhartum iha pravṛttaḥ |\nṛte \'pi tvāṁ na bhaviṣyanti sarve ye \'vasthitāḥ pratyanīkeṣu yodhāḥ ||',
          translation:
            'I am mighty Time, the shatterer of worlds, engaged in subduing the realms. Even without your fight, all the warriors assembled in enemy ranks will cease to be.',
        },
        coreLesson:
          'You are an instrument of a much greater cosmic timeline. Do your duty without arrogant delusion of control.',
        modernConnection:
          'When Oppenheimer witnessed the first atomic detonation, this is the shloka he recalled: recognizing that human arrogance is dwarfed by the unstoppable forces of nature.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/11',
      },
      {
        id: 'gita-ch-12',
        number: 12,
        sanskritTitle: 'भक्ति योग',
        transliteration: 'Bhakti Yoga',
        englishTitle: 'The Yoga of Devotion',
        summary:
          'Outlines the qualities of an authentic devotee: non-envious, compassionate, patient, free from egoism, balanced in joy and grief.',
        tags: ['Devotion', 'Compassion', 'Emotional Balance'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः।\nहर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः॥',
          transliteration:
            'yasmān nodvijate loko lokān nodvijate ca yaḥ |\nharṣāmarṣa-bhayodvegair mukto yaḥ sa ca me priyaḥ ||',
          translation:
            'One by whom the world is not agitated and who is not agitated by the world, free from euphoric extremes, anger, fear, and anxiety — such a person is dear to Me.',
        },
        coreLesson:
          'True spiritual maturity means you do not disrupt others, nor do others easily upset your calm.',
        modernConnection:
          'This is the pinnacle of Emotional Intelligence (EQ): possessing an unshakeable inner anchor that neither reacts defensively to criticism nor seeks toxic external validation.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/12',
      },
      {
        id: 'gita-ch-13',
        number: 13,
        sanskritTitle: 'क्षेत्र क्षेत्रज्ञ विभाग योग',
        transliteration: 'Kshetra Kshetragnya Vibhaga Yoga',
        englishTitle: 'The Yoga of the Field & the Knower',
        summary:
          'Distinguishes between the biological field of experience (Kshetra) and the silent conscious observer (Kshetragnya).',
        tags: ['Observer', 'Consciousness', 'Metacognition'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'इदं शरीरं कौन्तेय क्षेत्रमित्यभिधीयते।\nएतद्यो वेत्ति तं प्राहुः क्षेत्रज्ञ इति तद्विदः॥',
          transliteration:
            'idaṁ śarīraṁ kaunteya kṣetram ity abhidhīyate |\netad yo vetti taṁ prāhuḥ kṣetrajña iti tad-vidaḥ ||',
          translation:
            'This physical body, O son of Kunti, is called the Field; and the one who knows it is called the Knower of the Field by the wise.',
        },
        coreLesson:
          'You are not your fleeting thoughts or pains; you are the awareness observing them.',
        modernConnection:
          'Practicing metacognitive awareness ("I am noticing an angry thought" rather than "I am angry") allows you to break free from reactive emotional loops.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/13',
      },
      {
        id: 'gita-ch-14',
        number: 14,
        sanskritTitle: 'गुणत्रय विभाग योग',
        transliteration: 'Gunatraya Vibhaga Yoga',
        englishTitle: 'The Yoga of the Three Gunas',
        summary:
          'Analyzes how the three fundamental qualities of nature — Sattva (clarity), Rajas (passion/restlessness), and Tamas (inertia/fog) — dictate human behavior.',
        tags: ['Gunas', 'Sattva', 'Rajas', 'Tamas', 'Psychology'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'गुणानेतानतीत्य त्रीन्देही देहसमुद्भवान्।\nजन्ममृत्युजरादुःखैर्विमुक्तोऽमृतमश्नुते॥',
          transliteration:
            'guṇān etān atītya trīn dehī deha-samudbhavān |\njanma-mṛtyu-jarā-duḥkhair vimukto \'mṛtam aśnute ||',
          translation:
            'Transcending these three qualities that arise from material nature, the embodied soul is freed from birth, death, decay, and sorrow, tasting immortality.',
        },
        coreLesson:
          'Diagnose whether your mind is in Tamas (sluggish procrastination), Rajas (hyperactive agitation), or Sattva (lucid calm), and consciously cultivate Sattva.',
        modernConnection:
          'Understanding your mental state helps you make better lifestyle choices — like reducing social media doomscrolling (Tamas/Rajas) in favor of deep creative focus and sleep (Sattva).',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/14',
      },
      {
        id: 'gita-ch-15',
        number: 15,
        sanskritTitle: 'पुरुषोत्तम योग',
        transliteration: 'Purushottama Yoga',
        englishTitle: 'The Yoga of the Supreme Divine Person',
        summary:
          'The metaphor of the cosmic Ashvattha tree with roots above and branches below. Cutting attachments with the axe of dispassion.',
        tags: ['Cosmic Tree', 'Detachment', 'Supreme Being'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'सर्वस्य चाहं हृदि सन्निविष्टो मत्तः स्मृतिर्ज्ञानमपोहनं च।\nवेदैश्च सर्वैरहमेव वेद्यो वेदान्तकृद्वेदविदेव चाहम्॥',
          transliteration:
            'sarvasya cāhaṁ hṛdi sanniviṣṭo mattaḥ smṛtir jñānam apohanaṁ ca |\nvedaiś ca sarvair aham eva vedyo vedānta-kṛd veda-vid eva cāham ||',
          translation:
            'I am seated in everyone’s heart, and from Me come memory, knowledge, and their loss. By all the Vedas, I alone am to be known; I am the author of Vedanta and the knower of the Vedas.',
        },
        coreLesson:
          'Inner wisdom and intuition come from connecting to the deep conscious core within you.',
        modernConnection:
          'Intuition is not magic; it is the synthesis of deep subconscious pattern recognition when the conscious ego quiets down.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/15',
      },
      {
        id: 'gita-ch-16',
        number: 16,
        sanskritTitle: 'दैवासुर सम्पद् विभाग योग',
        transliteration: 'Daivasura Sampad Vibhaga Yoga',
        englishTitle: 'The Yoga of Divine & Demonic Qualities',
        summary:
          'Contrasts noble qualities (fearlessness, purity, charity, forgiveness) against destructive traits (pride, arrogance, deceit, anger, harshness).',
        tags: ['Ethics', 'Integrity', 'Dark Triad', 'Virtue'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः।\nकामः क्रोधस्तथा लोभस्तस्मादेतत्त्रयं त्यजेत्॥',
          transliteration:
            'tri-vidhaṁ narakasyedaṁ dvāraṁ nāśanam ātmanaḥ |\nkāmaḥ krodhas tathā lobhas tasmād etat trayaṁ tyajet ||',
          translation:
            'There are three gateways leading to the ruin of the self: Lust, Anger, and Greed. Therefore, one must renounce these three.',
        },
        coreLesson:
          'Uncontrolled impulse, resentment, and insatiable greed always destroy life relationships and mental sanity.',
        modernConnection:
          'Every toxic corporate scandal, financial fraud, and personal burnout crisis can be traced back to the deadly trio of impulsivity, rage, and unchecked greed.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/16',
      },
      {
        id: 'gita-ch-17',
        number: 17,
        sanskritTitle: 'श्रद्धात्रय विभाग योग',
        transliteration: 'Shraddhatraya Vibhaga Yoga',
        englishTitle: 'The Yoga of the Threefold Faith',
        summary:
          'Explains how faith, diet, speech, and charity are shaped by the three Gunas. The sacred power of speech that is truthful, beneficial, and pleasing.',
        tags: ['Speech', 'Diet', 'Faith', 'Charity'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत्।\nस्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते॥',
          transliteration:
            'anudvega-karaṁ vākyaṁ satyaṁ priya-hitaṁ ca yat |\nsvādhyāyābhyasanaṁ caiva vāṅ-mayaṁ tapa ucyate ||',
          translation:
            'Speech that causes no agitation, that is truthful, pleasant, and beneficial, combined with regular self-study, is declared the austerity of speech.',
        },
        coreLesson:
          'Never use honesty as a blunt weapon to cruelty. Speak what is true, kind, and useful.',
        modernConnection:
          'Before posting or replying in heated communications: Ask: Is it true? Is it necessary? Is it kind? If not, pause before hitting send.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/17',
      },
      {
        id: 'gita-ch-18',
        number: 18,
        sanskritTitle: 'मोक्ष संन्यास योग',
        transliteration: 'Moksha Sanyasa Yoga',
        englishTitle: 'The Yoga of Liberation by Renunciation',
        summary:
          'The master synthesis of the entire Gita. Summarizes the nature of work, determination, joy, and the crowning call to follow your authentic calling (Svabhava).',
        tags: ['Liberation', 'Svadharma', 'Surrender', 'Mastery'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥',
          transliteration:
            'sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja |\nahaṁ tvā sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ ||',
          translation:
            'Abandoning all conventional dependencies, surrender unto Me alone. I shall deliver you from all distress and sins; do not grieve!',
        },
        coreLesson:
          'When you surrender the burden of ego and align with cosmic truth, fear vanishes completely.',
        modernConnection:
          'True freedom is not doing whatever whim arises; it is knowing who you are, fulfilling your authentic purpose without fear, and letting go of what you cannot control.',
        onlineReadUrl: 'https://www.holy-bhagavad-gita.org/chapter/18',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 2. VALMIKI RAMAYANA (7 Kandas)
  // -----------------------------------------------------------------------
  {
    id: 'ramayana',
    title: 'Valmiki Ramayana',
    sanskritTitle: 'श्रीमद्वाल्मीकिरामायणम्',
    heroImage: '/images/library/ramayana.webp',
    heroHighlights: ['7 Kandas', '24,000 Shlokas', 'Adi Kavya Epic'],
    heroQuote: 'Truthfulness alone triumphs; steadfast Dharma upholds the cosmos and guards all righteous beings.',
    heroQuoteSource: 'Valmiki Ramayana · Ayodhya Kanda',
    icon: '🏹',
    color: '#E06C75',
    author: 'Adi Kavi Maharishi Valmiki',
    period: '~1000 BCE – 500 BCE',
    scope: '7 Kandas · 24,000 Shlokas',
    tradition: 'Itihasa · Maryada Purushottama Canon',
    overview:
      'The primordial Sanskrit epic celebrating Maryada Purushottama Sri Rama — the embodiment of virtue, filial duty, unwavering truthfulness, sovereign governance, and victory of Dharma over tyranny.',
    fullOnlineUrl: 'https://www.valmikiramayan.net/',
    chapters: [
      {
        id: 'ram-kanda-1',
        number: 1,
        sanskritTitle: 'बालकाण्डम्',
        transliteration: 'Bala Kanda',
        englishTitle: 'The Book of Divine Youth & Promise',
        summary:
          'The birth of Rama in Ayodhya, his tutelage under Sage Vishvamitra, slaying of demoness Tataka, protection of sacred rituals, and the lifting of Shiva’s bow in Mithila to win Sita.',
        tags: ['Youth', 'Mentorship', 'Character', 'Preparation'],
        keyShloka: {
          sanskrit:
            'को न्वस्मिन् साम्प्रतं लोके गुणवान् कश्च वीर्यवान्।\nधर्मज्ञश्च कृतज्ञश्च सत्यवाक्यो दृढव्रतः॥',
          transliteration:
            'ko nv asmin sāmprataṁ loke guṇavān kaś ca vīryavān |\ndharmajñaś ca kṛtajñaś ca satya-vākyo dṛḍha-vrataḥ ||',
          translation:
            'Valmiki asks Narada: Who in this world today possesses noble virtue, unmatched prowess, deep knowledge of righteousness, gratitude, truthfulness, and steadfast resolve?',
        },
        coreLesson:
          'Greatness is not an accident of birth; it is built on disciplined mentorship, gratitude, and moral steadfastness.',
        modernConnection:
          'Early habits, respectful apprenticeship, and learning how to protect constructive work from toxic disruptions form the foundation of lifelong mastery.',
        onlineReadUrl: 'https://www.valmikiramayan.net/utf8/baala/sarga1/bala_1_frame.htm',
      },
      {
        id: 'ram-kanda-2',
        number: 2,
        sanskritTitle: 'अयोध्याकाण्डम्',
        transliteration: 'Ayodhya Kanda',
        englishTitle: 'The Book of Ayodhya & Sacrificial Duty',
        summary:
          'On the eve of Rama’s coronation, Queen Kaikeyi demands his fourteen-year exile. Rama accepts with tranquil grace to protect his father’s word and sovereign honor.',
        tags: ['Duty', 'Sacrifice', 'Parental Respect', 'Honor'],
        keyShloka: {
          sanskrit:
            'न ह्यतो धर्मचरणं किञ्चिदस्ति महत्तरम्।\nयथा पितरि शुश्रूषा तस्य वा वचनक्रिया॥',
          transliteration:
            'na hy ato dharma-caraṇaṁ kiñcid asti mahattaram |\nyathā pitari śuśrūṣā tasya vā vacana-kriyā ||',
          translation:
            'There is indeed no higher practice of righteousness than honoring one’s parents and upholding their honorable pledge with dignity.',
        },
        coreLesson:
          'Character is revealed when unexpected disaster strikes right when triumph was promised.',
        modernConnection:
          'When life abruptly cancels your promotions or plans through unfair circumstances, meeting adversity with calmness rather than bitterness defines your spiritual caliber.',
        onlineReadUrl: 'https://www.valmikiramayan.net/utf8/ayodhya/sarga1/ayodhya_1_frame.htm',
      },
      {
        id: 'ram-kanda-3',
        number: 3,
        sanskritTitle: 'अरण्यकाण्डम्',
        transliteration: 'Aranya Kanda',
        englishTitle: 'The Book of the Forest & Ordeal',
        summary:
          'Life in the sacred forests, encounters with sages and rakshasas, the golden deer illusion, and the tragic abduction of Sita by Ravana.',
        tags: ['Forest', 'Vigilance', 'Illusion', 'Separation'],
        keyShloka: {
          sanskrit:
            'रामो विग्रहवान् धर्मः साधुः सत्यपराक्रमः।\nराजा सर्वस्य लोकस्य देवानां मघवानिव॥',
          transliteration:
            'rāmo vigrahavān dharmaḥ sādhuḥ satya-parākramaḥ |\nrājā sarvasya lokasya devānāṁ maghavān iva ||',
          translation:
            'Rama is the living embodiment of righteousness, noble, valiant in truth, and protector of all worlds like Indra is to the gods.',
        },
        coreLesson:
          'Beware of superficial allurements that seem glittering (the golden deer); they often distract from safety.',
        modernConnection:
          'Modern get-rich-quick scams, deceptive social media promises, and addictions are modern golden deers that trap even smart people when vigilance drops.',
        onlineReadUrl: 'https://www.valmikiramayan.net/utf8/aranya/sarga1/aranya_1_frame.htm',
      },
      {
        id: 'ram-kanda-4',
        number: 4,
        sanskritTitle: 'किष्किन्धाकाण्डम्',
        transliteration: 'Kishkindha Kanda',
        englishTitle: 'The Book of Kishkindha & Sacred Alliance',
        summary:
          'Rama meets Hanuman and forms a sacred alliance with Sugriva at Lake Pampa. Overcoming despair, they mobilize the Vanara forces to search all four corners of the Earth.',
        tags: ['Friendship', 'Hanuman', 'Alliance', 'Determination'],
        keyShloka: {
          sanskrit:
            'उत्साहो बलवान् आर्य नास्त्युत्साहात् परं बलम्।\nसोत्साहस्य हि लोकेषु न किञ्चिदपि दुर्लभम्॥',
          transliteration:
            'utsāho balavān ārya nāsty utsāhāt paraṁ balam |\nsotsāhasya hi lokeṣu na kiñcid api durlabham ||',
          translation:
            'Enthusiasm and resolve are the greatest strength, O noble one! There is no power superior to unyielding enthusiasm. For one with enthusiasm, nothing in this world is unattainable.',
        },
        coreLesson:
          'Despair achieves nothing. Courageous action combined with high-trust alliances can move mountains.',
        modernConnection:
          'Teamwork, psychological safety, and infectious enthusiasm can conquer impossible startup goals when individuals stop pointing fingers and align on a shared quest.',
        onlineReadUrl: 'https://www.valmikiramayan.net/utf8/kish/sarga1/kishkindha_1_frame.htm',
      },
      {
        id: 'ram-kanda-5',
        number: 5,
        sanskritTitle: 'सुन्दरकाण्डम्',
        transliteration: 'Sundara Kanda',
        englishTitle: 'The Book of Beauty, Courage & Hanuman’s Leap',
        summary:
          'Hanuman leaps across the ocean to Lanka, discovers Sita in the Ashoka Vatika, delivers Rama’s signet ring, outwits Ravana’s court, and restores supreme hope.',
        tags: ['Courage', 'Hanuman', 'Devotion', 'Hope'],
        keyShloka: {
          sanskrit:
            'नमोऽस्तु रामाय सलक्ष्मणाय देव्यै च तस्यै जनकात्मजायै।\nनमोऽस्तु रुद्रेन्द्रयमानिलेभ्यो नमोऽस्तु चन्द्रार्कमरुद्गणेभ्यः॥',
          transliteration:
            'namo \'stu rāmāya sa-lakṣmaṇāya devyai ca tasyai janakātmajāyai |\nnamo \'stu rudrendra-yamānilebhyo namo \'stu candrārka-marud-gaṇebhyaḥ ||',
          translation:
            'Salutations to Rama along with Lakshmana, and to the divine Sita, daughter of Janaka! Salutations to Rudra, Indra, Yama, Vayu, and the celestial forces of Sun, Moon, and Maruts!',
        },
        coreLesson:
          'You possess latent powers inside you. All you need is selfless purpose to leap across oceans of doubt.',
        modernConnection:
          'Imposter syndrome vanishes when your motivation shifts from self-aggrandizement to serving others. Purpose unlocks reservoirs of focus and resilience.',
        onlineReadUrl: 'https://www.valmikiramayan.net/utf8/sundara/sarga1/sundara_1_frame.htm',
      },
      {
        id: 'ram-kanda-6',
        number: 6,
        sanskritTitle: 'युद्धकाण्डम्',
        transliteration: 'Yuddha Kanda',
        englishTitle: 'The Book of War, Justice & Victory',
        summary:
          'The building of Ram Setu across the ocean, the epic battle between the forces of Dharma and Ravana’s titans, the vanquishing of Ravana, and the sacred return to Ayodhya.',
        tags: ['Justice', 'Motherland', 'Leadership', 'Dharma'],
        keyShloka: {
          sanskrit:
            'अपि स्वर्णमयी लङ्का न मे लक्ष्मण रोचते।\nजननी जन्मभूमिश्च स्वर्गादपि गरीयसी॥',
          transliteration:
            'api svarṇamayī laṅkā na me lakṣmaṇa rocate |\njananī janmabhūmiś ca svargād api garīyasī ||',
          translation:
            'Even though Lanka is made of solid gold, Lakshmana, it does not appeal to my heart. Mother and Motherland are far more exalted than heaven itself!',
        },
        coreLesson:
          'Material opulence can never buy honor, family roots, and the soil that nurtured your soul.',
        modernConnection:
          'No salary or foreign luxury compensates for abandoning your core cultural roots and integrity. True pride lies in giving back to your roots and loved ones.',
        onlineReadUrl: 'https://www.valmikiramayan.net/utf8/yuddha/sarga1/yuddha_1_frame.htm',
      },
      {
        id: 'ram-kanda-7',
        number: 7,
        sanskritTitle: 'उत्तरकाण्डम्',
        transliteration: 'Uttara Kanda',
        englishTitle: 'The Book of the Sovereign Ideal (Ramrajya)',
        summary:
          'The establishment of Ramrajya — the model of welfare governance where no citizen suffers from poverty, injustice, or untimely grief. The story of Lava and Kusha singing the epic.',
        tags: ['Ramrajya', 'Governance', 'Legacy', 'Public Duty'],
        keyShloka: {
          sanskrit:
            'न पर्यदेवयन् वृद्धा बालप्रेतेषु कर्मसु।\nसर्वं मुदितमेवासीत् सर्वो धर्मपरोऽभवत्॥',
          transliteration:
            'na paryadevayan vṛddhā bāla-preteṣu karmasu |\nsarvaṁ muditam evāsīt sarvo dharma-paro \'bhavat ||',
          translation:
            'In Ramrajya, no elder ever wept over the loss of a youth. All hearts were joyful, and every citizen was naturally devoted to righteousness.',
        },
        coreLesson:
          'The hallmark of a great civilization is that the vulnerable are protected and justice is universal.',
        modernConnection:
          'Good governance, corporate social responsibility, and ethical leadership must prioritize public well-being above short-term self-interest.',
        onlineReadUrl: 'https://www.valmikiramayan.net/utf8/yuddha/sarga128/yuddha_128_frame.htm',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 3. PANCHATANTRA (5 Tantras)
  // -----------------------------------------------------------------------
  {
    id: 'panchatantra',
    title: 'Panchatantra',
    sanskritTitle: 'पञ्चतन्त्रम्',
    heroImage: '/images/library/panchatantra.webp',
    heroHighlights: ['5 Tantras', 'Neeti Sutras', 'Applied Wisdom'],
    heroQuote: 'True intelligence discerns alliance from deception, turning adversity into clarity and lasting wisdom.',
    heroQuoteSource: 'Panchatantra · Mitrabheda',
    icon: '🐘',
    color: '#61AFEF',
    author: 'Pandit Vishnu Sharma',
    period: '~300 BCE',
    scope: '5 Tantras · Animal Fables & Neeti Sutras',
    tradition: 'Neeti Shastra · Applied Pragmatism & Strategy',
    overview:
      'The world’s most celebrated Sanskrit treatise on practical intelligence, statecraft, friendship, and conflict management, told through witty interconnected animal fables.',
    fullOnlineUrl: 'https://www.sacred-texts.com/hin/pancha/',
    chapters: [
      {
        id: 'pancha-1',
        number: 1,
        sanskritTitle: 'मित्रभेदः',
        transliteration: 'Mitra Bheda',
        englishTitle: 'The Estrangement of Friends',
        summary:
          'How the trusting friendship between the lion Pingalaka and the bull Sanjivaka was poisoned by the conniving jackal Damanaka through false rumors.',
        tags: ['Gossip', 'Manipulation', 'Trust', 'Vigilance'],
        keyShloka: {
          sanskrit:
            'यस्य नास्ति स्वयं प्रज्ञा शास्त्रं तस्य करोति किम्।\nलोचनाभ्यां विहीनस्य दर्पणः किं करिष्यति॥',
          transliteration:
            'yasya nāsti svayaṁ prajñā śāstraṁ tasya karoti kim |\nlocanābhyāṁ vihīnasya darpaṇaḥ kiṁ kariṣyati ||',
          translation:
            'For one who lacks their own discernment, what can scriptures do? For a person devoid of eyes, what purpose does a mirror serve?',
        },
        coreLesson:
          'Never permit cunning third parties to whisper doubts that poison your most loyal friendships.',
        modernConnection:
          'Office politics and toxic whisper networks routinely destroy high-performing partnerships. Always verify rumors directly with your trusted colleague.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/pancha/index.htm',
      },
      {
        id: 'pancha-2',
        number: 2,
        sanskritTitle: 'मित्रसम्प्राप्तिः',
        transliteration: 'Mitra Samprapti',
        englishTitle: 'The Winning of Friends (Alliance)',
        summary:
          'How four naturally incompatible creatures — a crow, mouse, turtle, and deer — formed an unbreakable bond and repeatedly saved one another from hunters.',
        tags: ['Diversity', 'Alliances', 'Loyalty', 'Survival'],
        keyShloka: {
          sanskrit:
            'अल्पैरपि हि वस्तुभिः संहतिः कार्यसाधिका।\nतृणैर्गुणत्वमापन्नैर्बध्यन्ते मत्तदन्तिनः॥',
          transliteration:
            'alpair api hi vastubhiḥ saṁhatiḥ kārya-sādhikā |\ntṛṇair guṇatvam āpannair badhyante matta-dantinaḥ ||',
          translation:
            'Even frail and small items, when united, accomplish momentous deeds. Tiny blades of grass woven into a rope can bind even a furious rogue elephant!',
        },
        coreLesson:
          'Strength is not in individual size, but in cohesive, diverse collaboration.',
        modernConnection:
          'A cross-functional team with varied skillsets (design, engineering, storytelling) outcompetes solitary geniuses every single time.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/pancha/index.htm',
      },
      {
        id: 'pancha-3',
        number: 3,
        sanskritTitle: 'काकोलूकीयम्',
        transliteration: 'Kakolukiyam',
        englishTitle: 'On Crows & Owls (War & Peace)',
        summary:
          'The ancient enmity between crows and owls. How a wise crow pretended to be injured, infiltrated the owl fortress as a spy, and eliminated the threat.',
        tags: ['Strategy', 'Espionage', 'Timing', 'Deception'],
        keyShloka: {
          sanskrit:
            'न विश्वसेदविश्वस्ते विश्वस्ते नातिविश्वसेत्।\nविश्वासाद्भयमुत्पन्नं मूलान्यपि निकृन्तति॥',
          transliteration:
            'na viśvased aviśvaste viśvaste nātiviśvaset |\nviśvāsād bhayam utpannaṁ mūlāny api nikṛntati ||',
          translation:
            'Never trust the untrustworthy, nor place blind trust even in the trusted. A danger born of misplaced trust tears up the deepest roots.',
        },
        coreLesson:
          'Maintain situational awareness. Overconfidence and naive trust invite disaster.',
        modernConnection:
          'Cybersecurity and zero-trust architectures in modern tech follow this rule: verify continuously, protect sensitive credentials, and never assume passive safety.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/pancha/index.htm',
      },
      {
        id: 'pancha-4',
        number: 4,
        sanskritTitle: 'लब्धप्रणाशम्',
        transliteration: 'Labdhapranasam',
        englishTitle: 'The Loss of Gains (Greed & Guile)',
        summary:
          'The monkey and the crocodile. How quick wit saved the monkey when the crocodile was lured by his wife’s greed into attempting to drown his friend.',
        tags: ['Presence of Mind', 'Greed', 'Quick Thinking'],
        keyShloka: {
          sanskrit:
            'आपत्सु ये न मुह्यन्ति धीराः पश्यन्ति चोभयम्।\nन तेषां सीदते बुद्धिर्गभीरमिव सागरम्॥',
          transliteration:
            'āpatsu ye na muhyanti dhīrāḥ paśyanti cobhayam |\nna teṣāṁ sīdate buddhir gabhīram iva sāgaram ||',
          translation:
            'The courageous who do not panic in emergencies and calmly observe both sides never lose their intellect; they remain deep like the ocean.',
        },
        coreLesson:
          'When caught in an unexpected trap, do not panic. Quick wit and psychological composure can save your life.',
        modernConnection:
          'In crisis management and public relations, panic makes situations 10x worse. Breathing, analyzing leverage, and acting deliberately resolves crises.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/pancha/index.htm',
      },
      {
        id: 'pancha-5',
        number: 5,
        sanskritTitle: 'अपरीक्षितकारकम्',
        transliteration: 'Apariksitakarakam',
        englishTitle: 'Action Without Examination (The Mongoose Fable)',
        summary:
          'The famous story of the loyal mongoose and the snake. The mother kills the bloodstained mongoose in hasty assumption, only to discover it had saved her baby from a cobra.',
        tags: ['Impulsivity', 'Assumptions', 'Patience', 'Tragedy'],
        keyShloka: {
          sanskrit:
            'सहसा विदधीत न क्रियां विवेकः परमापदां पदम्।\nवृणुते हि विमृश्यकारिणं गुणलुब्धाः स्वयमेव सम्पदः॥',
          transliteration:
            'sahasā vidadhīta na kriyāṁ vivekaḥ param-āpadāṁ padam |\nvṛṇute hi vimṛśya-kāriṇaṁ guṇa-lubdhāḥ svayam eva sampadaḥ ||',
          translation:
            'Never act in rash haste! Lack of discernment is the breeding ground of catastrophic disaster. Fortune, attracted by virtues, voluntarily crowns the thoughtful actor.',
        },
        coreLesson:
          'Never react on superficial appearances without verifying the facts.',
        modernConnection:
          'Mob outrage and cancel culture thrive on knee-jerk assumptions. Always take 24 hours to investigate facts before launching accusations.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/pancha/index.htm',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 4. CHARAKA SAMHITA (Ayurveda)
  // -----------------------------------------------------------------------
  {
    id: 'ayurveda',
    title: 'Charaka Samhita',
    sanskritTitle: 'चरकसंहिता',
    heroImage: '/images/library/charaka.webp',
    heroHighlights: ['8 Sthanas', '120 Adhyayas', 'Holistic Ayurveda'],
    heroQuote: 'When diet is aligned, medicine is of no need; when diet is wrong, medicine is of no use.',
    heroQuoteSource: 'Charaka Samhita · Sutra Sthana',
    icon: '🌿',
    color: '#3A9B8C',
    author: 'Acharya Charaka / Agnivesha',
    period: '~600 BCE – 200 BCE',
    scope: '8 Sthanas · 120 Adhyayas',
    tradition: 'Ayurveda · Holistic Well-Being & Bio-Energetics',
    overview:
      'The foundational master-text of Ayurvedic medicine. It details Tri-Dosha physiology, mind-body constitution (Prakriti), seasonal living (Ritucharya), herbal pharmacology, and preventive health.',
    fullOnlineUrl: 'https://www.carakasamhitaonline.com/',
    chapters: [
      {
        id: 'charaka-1',
        number: 1,
        sanskritTitle: 'सूत्रस्थानम्',
        transliteration: 'Sutra Sthana',
        englishTitle: 'Foundations of Life & Vital Health',
        summary:
          'The definition of Ayus (life), the balance of Vata, Pitta, and Kapha, daily rituals (Dinacharya), and the role of pure diet (Ahara) as the primary medicine.',
        tags: ['Dinacharya', 'Tri-Dosha', 'Ahara', 'Prevention'],
        keyShloka: {
          sanskrit:
            'हिताहितं सुखं दुःखमायुस्तस्य हिताहितम्।\nमानं च तच्च यत्रोक्तमायुर्वेदः स उच्यते॥',
          transliteration:
            'hitāhitaṁ sukhaṁ duḥkham āyus tasya hitāhitam |\nmānaṁ ca tac ca yatroktam āyurvedaḥ sa ucyate ||',
          translation:
            'Ayurveda is defined as the sacred science that explains what is wholesome and unwholesome, happy and sorrowful for life, its measure and its ultimate nature.',
        },
        coreLesson:
          'Health is not merely the absence of disease; it is the vibrant harmony of body, senses, mind, and spirit.',
        modernConnection:
          'Preventive lifestyle medicine, circadian rhythm alignment, and anti-inflammatory diets are modern rediscoveries of Charaka’s 2500-year-old Sutra Sthana.',
        onlineReadUrl: 'https://www.carakasamhitaonline.com/index.php?title=Sutra_Sthana',
      },
      {
        id: 'charaka-2',
        number: 2,
        sanskritTitle: 'विमानस्थानम्',
        transliteration: 'Vimana Sthana',
        englishTitle: 'The Measure of Doses, Toxins & Epidemics',
        summary:
          'Epidemic causation (Janapadodhvamsa), environmental pollution of water, air, and soil, and the scientific methods of diagnosis through direct observation and inference.',
        tags: ['Public Health', 'Environment', 'Epidemiology'],
        keyShloka: {
          sanskrit:
            'प्रज्ञापराधः सर्वेषां रोगाणां मूलकारणम्।',
          transliteration:
            'prajñāparādhaḥ sarveṣāṁ rogāṇāṁ mūla-kāraṇam |',
          translation:
            'Volitional transgression against your own intellect (Prajnaparadha) is the root cause of all illnesses.',
        },
        coreLesson:
          'We fall ill not through ignorance, but by knowingly doing what damages us.',
        modernConnection:
          'Eating processed junk foods when we know they hurt us, skipping sleep for Netflix, and sitting sedentary for 12 hours are textbook modern examples of Prajnaparadha.',
        onlineReadUrl: 'https://www.carakasamhitaonline.com/index.php?title=Vimana_Sthana',
      },
      {
        id: 'charaka-3',
        number: 3,
        sanskritTitle: 'चिकित्सास्थानम्',
        transliteration: 'Chikitsa Sthana',
        englishTitle: 'Therapeutics, Herbal Formulations & Rasayana',
        summary:
          'Comprehensive treatment protocols, rejuvenative therapies (Rasayana), immune-boosting formulations (Chyawanprash, Ashwagandha), and holistic rehabilitation.',
        tags: ['Herbs', 'Rasayana', 'Longevity', 'Immunity'],
        keyShloka: {
          sanskrit:
            'दीर्घमायुः स्मृतिं मेधामारोग्यं तरुणं वयः।\nप्रभो वर्णं स्वरोदार्यं देहेन्द्रियबलं परम्॥',
          transliteration:
            'dīrgham āyuḥ smṛtiṁ medhām ārogyaṁ taruṇaṁ vayaḥ |\nprabho varṇaṁ svarodāryaṁ dehendriya-balaṁ param ||',
          translation:
            'Through authentic Rasayana therapy, one gains longevity, photographic memory, brilliant intellect, robust health, radiant youth, and supreme vitality.',
        },
        coreLesson:
          'Invest in cellular regeneration and mental rejuvenation every single day.',
        modernConnection:
          'Modern bio-hacking, adaptogens, and longevity science mirror Charaka’s Rasayana protocols for delaying biological aging.',
        onlineReadUrl: 'https://www.carakasamhitaonline.com/index.php?title=Chikitsa_Sthana',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 5. CHANAKYA ARTHASHASTRA
  // -----------------------------------------------------------------------
  {
    id: 'arthashastra',
    title: 'Arthashastra',
    sanskritTitle: 'कौटिलीय अर्थशास्त्रम्',
    heroImage: '/images/library/arthashastra.webp',
    heroHighlights: ['15 Adhikaranas', 'Statecraft & Wealth', 'Strategic Dharma'],
    heroQuote: 'In the happiness of the people lies the leader’s happiness; in their welfare rests true prosperity.',
    heroQuoteSource: 'Arthashastra (1.19.34)',
    icon: '⚖️',
    color: '#C46B3A',
    author: 'Acharya Chanakya (Kautilya)',
    period: '~350 BCE – 283 BCE',
    scope: '15 Adhikaranas · Statecraft, Wealth & Defense',
    tradition: 'Artha & Dandaniti · Strategic Governance',
    overview:
      'The foundational Indian manual on statecraft, economic prosperity, anti-corruption systems, intelligence networks, and international diplomacy.',
    fullOnlineUrl: 'https://www.sacred-texts.com/hin/arta/',
    chapters: [
      {
        id: 'artha-1',
        number: 1,
        sanskritTitle: 'विनयाधिकारिकम्',
        transliteration: 'Vinayadhikarika',
        englishTitle: 'The Discipline & Self-Control of the Leader',
        summary:
          'The supreme prerequisite for holding power: conquering the six inner enemies (lust, anger, greed, arrogance, jealousy, and rashness).',
        tags: ['Leadership', 'Discipline', 'Self-Control'],
        keyShloka: {
          sanskrit:
            'इन्द्रियजयमूलो हि विनयः।\nकामक्रोधलोभमानमदहर्षत्यागेनेन्द्रियजयं कुर्यात्॥',
          transliteration:
            'indriya-jaya-mūlo hi vinayaḥ |\nkāma-krodha-lobha-māna-mada-harṣa-tyāgenendriya-jayaṁ kuryāt ||',
          translation:
            'True leadership discipline is rooted in mastery over the senses. One achieves sense-mastery by abandoning lust, rage, greed, egoism, intoxication, and irrational exuberance.',
        },
        coreLesson:
          'If you cannot govern your own impulses, you have zero moral authority to govern other human beings.',
        modernConnection:
          'Founders and CEOs who suffer from emotional volatility or megalomania burn through company capital and alienate talented teams.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/arta/index.htm',
      },
      {
        id: 'artha-2',
        number: 2,
        sanskritTitle: 'अध्यक्षप्रचारः',
        transliteration: 'Adhyakshaprachara',
        englishTitle: 'Administration, Auditing & Public Wealth',
        summary:
          'The building of robust treasuries, transparent public accounting, meritocratic appointments, and detecting financial fraud in government departments.',
        tags: ['Finance', 'Anti-Corruption', 'Accountability'],
        keyShloka: {
          sanskrit:
            'प्रजासुखे सुखं राज्ञः प्रजानां च हिते हितम्।\nनात्मप्रियं हितं राज्ञः प्रजानां तु प्रियं हितम्॥',
          transliteration:
            'prajā-sukhe sukhaṁ rājñaḥ prajānāṁ ca hite hitam |\nnātma-priyaṁ hitaṁ rājñaḥ prajānāṁ tu priyaṁ hitam ||',
          translation:
            'In the happiness of the people lies the happiness of the king; in their welfare, his welfare. Whatever pleases himself is not considered good by the king; only what pleases the people is truly good.',
        },
        coreLesson:
          'A leader’s true wealth is the prosperity and security of those they serve.',
        modernConnection:
          'Servant leadership and shareholder capitalism being replaced by stakeholder stewardship is Chanakya’s ancient maxim put into modern practice.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/arta/index.htm',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 6. PATANJALI YOGA SUTRAS
  // -----------------------------------------------------------------------
  {
    id: 'yogasutras',
    title: 'Patanjali Yoga Sutras',
    sanskritTitle: 'पातञ्जलयोगसूत्राणि',
    heroImage: '/images/library/yogasutras.webp',
    heroHighlights: ['4 Padas', '196 Sutras', 'Raja Yoga Mastery'],
    heroQuote: 'Yoga is the stilling of the changing fluctuations of the mind, revealing one’s luminous inner nature.',
    heroQuoteSource: 'Yoga Sutras (1.2–1.3)',
    icon: '🧘',
    color: '#98C379',
    author: 'Maharishi Patanjali',
    period: '~400 BCE – 200 BCE',
    scope: '4 Padas · 196 Sutras',
    tradition: 'Darshana · Classical Raja Yoga & Meditation',
    overview:
      'The definitive psychology text of classical India. It lays out the Eight Limbs of Yoga (Ashtanga Yoga) for quieting mental oscillations and attaining pure consciousness (Kaivalya).',
    fullOnlineUrl: 'https://www.sacred-texts.com/hin/yogasutr.htm',
    chapters: [
      {
        id: 'yoga-1',
        number: 1,
        sanskritTitle: 'समाधिपादः',
        transliteration: 'Samadhi Pada',
        englishTitle: 'The Portion on Contemplative Stillness',
        summary:
          'Defines Yoga as the mastery and cessation of mental fluctuations. The nature of concentration, obstacles, and effortless absorption.',
        tags: ['Stillness', 'Meditation', 'Focus', 'Mindfulness'],
        keyShloka: {
          sanskrit:
            'योगश्चित्तवृत्तिनिरोधः।\nतदा द्रष्टुः स्वरूपेऽवस्थानम्॥',
          transliteration:
            'yogaś citta-vṛtti-nirodhaḥ |\ntadā draṣṭuḥ svarūpe \'vasthānam ||',
          translation:
            'Yoga is the cessation of the restless whirls of the mind. Then the Seer abides comfortably in their own true nature.',
        },
        coreLesson:
          'When the water of the lake is calm, you can finally see the jewels at the bottom. Quiet your mind to know who you are.',
        modernConnection:
          'Attention spans fragmented by notifications and dopamine spikes find instant healing in Patanjali’s practice of sustained single-pointed awareness.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/yogasutr.htm',
      },
      {
        id: 'yoga-2',
        number: 2,
        sanskritTitle: 'साधनापादः',
        transliteration: 'Sadhana Pada',
        englishTitle: 'The Portion on Daily Practice (Ashtanga Yoga)',
        summary:
          'The practical path: Yamas (ethical restrains), Niyamas (observances), Asana (posture), Pranayama (breathwork), and Pratyahara (sensory withdrawal).',
        tags: ['Ashtanga', 'Breathwork', 'Habits', 'Yamas'],
        keyShloka: {
          sanskrit:
            'मैत्रीकरुणामुदितोपेक्षाणां सुखदुःखपुण्यापुण्यविषयाणां भावनातश्चित्तप्रसादनम्॥',
          transliteration:
            'maitrī-karuṇā-muditopekṣāṇāṁ sukha-duḥkha-puṇyāpuṇya-viṣayāṇāṁ bhāvanātaś citta-prasādanam ||',
          translation:
            'The mind becomes serene by cultivating friendliness toward the happy, compassion for the sorrowful, delight in the virtuous, and neutral equanimity toward the wicked.',
        },
        coreLesson:
          'Protect your peace by not reacting with jealousy to others’ success, nor with anger to malice.',
        modernConnection:
          'Patanjali’s fourfold social attitude formula is the most elegant mental health safeguard against toxic comparison and internet hostility.',
        onlineReadUrl: 'https://www.sacred-texts.com/hin/yogasutr.htm',
      },
    ],
  },
];

// =========================================================================
// MAIN PAGE COMPONENT
// =========================================================================

export default function AncientKnowledgePage() {
  const { user, isAuthenticated } = useAuth();
  const [authPromptOpen, setAuthPromptOpen] = useState<boolean>(false);

  const [selectedBookId, setSelectedBookId] = useState<string>('gita');
  const [activeModalChapter, setActiveModalChapter] = useState<ChapterDetail | null>(null);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [readingStatusFilter, setReadingStatusFilter] = useState<'all' | 'read' | 'remaining'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');
  const [fontSizeScale, setFontSizeScale] = useState<number>(1);
  const [copiedFeedback, setCopiedFeedback] = useState<boolean>(false);
  const [isReciting, setIsReciting] = useState<boolean>(false);
  const [isDronePlaying, setIsDronePlaying] = useState<boolean>(false);

  // Persistence: Scoped strictly per authenticated seeker
  const [lastReadChapters, setLastReadChapters] = useState<Record<string, string>>({});
  const [completedChapters, setCompletedChapters] = useState<Record<string, string[]>>({});

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const currentBook =
    ANCIENT_BOOKS.find((b) => b.id === selectedBookId) || ANCIENT_BOOKS[0];

  // Quietly preload all 6 tiny WebP hero artworks (~24 KB each) for instant tab switching
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const preload = () => {
      ANCIENT_BOOKS.forEach((book) => {
        const img = new window.Image();
        img.src = book.heroImage;
      });
    };
    const timer = window.setTimeout(preload, 250);
    return () => window.clearTimeout(timer);
  }, []);

  // Load persistence scoped strictly to the authenticated seeker (or clear for guest)
  useEffect(() => {
    if (user?.id) {
      try {
        const storedLast = localStorage.getItem(`aigurukul_last_read_chapters_${user.id}`);
        if (storedLast) setLastReadChapters(JSON.parse(storedLast));
        else setLastReadChapters({});

        const storedComp = localStorage.getItem(`aigurukul_completed_chapters_${user.id}`);
        if (storedComp) setCompletedChapters(JSON.parse(storedComp));
        else setCompletedChapters({});
      } catch {
        // Ignore storage errors in restricted contexts
      }
    } else {
      // Guest seeker: clear individual history state so other people's progress is not displayed
      setLastReadChapters({});
      setCompletedChapters({});
    }
  }, [user?.id]);

  // Sync modal scroll lock
  useEffect(() => {
    if (activeModalChapter) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsReciting(false);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeModalChapter]);

  // Handle open chapter modal & update last read (scoped to seeker)
  const handleOpenChapter = useCallback(
    (chapter: ChapterDetail) => {
      setActiveModalChapter(chapter);
      trackActivity({
        eventType: 'scripture_read',
        feature: 'library',
        entityId: `${currentBook.id}:${chapter.id}`,
        entityTitle: chapter.englishTitle || chapter.sanskritTitle || chapter.id,
        metadata: { bookId: currentBook.id, chapterNumber: chapter.number },
      });
      if (user?.id) {
        setLastReadChapters((prev) => {
          const next = { ...prev, [currentBook.id]: chapter.id };
          try {
            localStorage.setItem(`aigurukul_last_read_chapters_${user.id}`, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    },
    [currentBook.id, user?.id]
  );

  // Navigation within modal
  const currentChapterIdx = activeModalChapter
    ? currentBook.chapters.findIndex((c) => c.id === activeModalChapter.id)
    : -1;

  const handlePrevChapter = useCallback(() => {
    if (currentChapterIdx > 0) {
      handleOpenChapter(currentBook.chapters[currentChapterIdx - 1]);
    }
  }, [currentChapterIdx, currentBook.chapters, handleOpenChapter]);

  const handleNextChapter = useCallback(() => {
    if (currentChapterIdx >= 0 && currentChapterIdx < currentBook.chapters.length - 1) {
      handleOpenChapter(currentBook.chapters[currentChapterIdx + 1]);
    }
  }, [currentChapterIdx, currentBook.chapters, handleOpenChapter]);

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeModalChapter) {
        if (e.key === 'Escape') {
          setActiveModalChapter(null);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrevChapter();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNextChapter();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalChapter, handlePrevChapter, handleNextChapter]);

  // Mark chapter as read/completed (scoped strictly to authenticated seeker)
  const handleToggleCompleted = (chapterId: string) => {
    if (!isAuthenticated || !user?.id) {
      setAuthPromptOpen(true);
      return;
    }

    setCompletedChapters((prev) => {
      const bookList = prev[currentBook.id] || [];
      const updated = bookList.includes(chapterId)
        ? bookList.filter((id) => id !== chapterId)
        : [...bookList, chapterId];
      const next = { ...prev, [currentBook.id]: updated };
      try {
        localStorage.setItem(`aigurukul_completed_chapters_${user.id}`, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Copy Shloka to clipboard
  const handleCopyShloka = (chapter: ChapterDetail) => {
    const textToCopy = `${chapter.keyShloka.speaker ? chapter.keyShloka.speaker + '\n' : ''}${chapter.keyShloka.sanskrit}\n\n${chapter.keyShloka.transliteration}\n\nTranslation:\n"${chapter.keyShloka.translation}"\n\n— ${currentBook.title}, Chapter ${chapter.number}: ${chapter.englishTitle}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 2200);
    });
  };

  // Recite Sanskrit Shloka audio
  const handleToggleRecitation = (chapter: ChapterDetail) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isReciting) {
      window.speechSynthesis.cancel();
      setIsReciting(false);
    } else {
      window.speechSynthesis.cancel();
      const text = `${chapter.sanskritTitle}. ${chapter.englishTitle}. ${chapter.keyShloka.transliteration}. ${chapter.keyShloka.translation}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.88;
      utterance.pitch = 0.95;
      utterance.onend = () => setIsReciting(false);
      utterance.onerror = () => setIsReciting(false);
      window.speechSynthesis.speak(utterance);
      setIsReciting(true);
    }
  };

  // Ambient Meditative Om Drone (Web Audio API)
  const handleToggleDrone = () => {
    if (typeof window === 'undefined') return;
    if (isDronePlaying) {
      oscRef.current?.stop();
      oscRef.current?.disconnect();
      setIsDronePlaying(false);
    } else {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(136.1, ctx.currentTime); // Sacred Om frequency (C#)
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        audioCtxRef.current = ctx;
        oscRef.current = osc;
        gainRef.current = gain;
        setIsDronePlaying(true);
      } catch (err) {
        console.warn('Audio not allowed', err);
      }
    }
  };

  // Current book completion tracking & reading history
  const totalChapters = currentBook.chapters.length;
  const bookCompletedList = completedChapters[currentBook.id] || [];
  const completedCount = bookCompletedList.length;
  const remainingCount = Math.max(0, totalChapters - completedCount);
  const progressPercent = Math.round((completedCount / totalChapters) * 100);

  // Last read chapter computation
  const lastReadChapterId = lastReadChapters[currentBook.id];
  const firstUnreadChapter = currentBook.chapters.find((c) => !bookCompletedList.includes(c.id));
  const continueChapter =
    currentBook.chapters.find((c) => c.id === lastReadChapterId) ||
    firstUnreadChapter ||
    currentBook.chapters[0];

  // Thematic tags collection for filter chips
  const allBookTags = Array.from(
    new Set(currentBook.chapters.flatMap((c) => c.tags))
  ).slice(0, 8);

  const filteredChapters = currentBook.chapters.filter((ch) => {
    const isCompleted = bookCompletedList.includes(ch.id);
    if (readingStatusFilter === 'read' && !isCompleted) return false;
    if (readingStatusFilter === 'remaining' && isCompleted) return false;

    const matchesSearch =
      !searchFilter.trim() ||
      ch.sanskritTitle.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.transliteration.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.englishTitle.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.summary.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.tags.some((t) => t.toLowerCase().includes(searchFilter.toLowerCase()));

    const matchesTag =
      selectedTag === 'all' ||
      ch.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());

    return matchesSearch && matchesTag;
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#12100C',
        color: '#F3EBDD',
        paddingBottom: '5rem',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            /* Unified Library Top Bar */
            .ag-lib-topbar {
              border-bottom: 1px solid rgba(198, 164, 92, 0.22);
              background: linear-gradient(180deg, rgba(16, 12, 8, 0.98) 0%, rgba(12, 9, 6, 0.98) 100%);
              position: relative;
              z-index: 45;
              width: 100%;
            }

            .ag-lib-topbar-inner {
              max-width: 1440px;
              margin: 0 auto;
              padding: 0.38rem 1.25rem;
              display: grid;
              grid-template-columns: auto minmax(0, 1fr) auto;
              align-items: center;
              gap: 1rem;
              min-height: 54px;
            }

            .ag-lib-back {
              color: #D8CFC0;
              text-decoration: none;
              display: inline-flex;
              align-items: center;
              gap: 0.4rem;
              font-size: 0.85rem;
              font-weight: 500;
              white-space: nowrap;
              transition: color 0.15s ease;
            }

            .ag-lib-back:hover {
              color: #F0D48D;
            }

            .ag-lib-tabs {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 0.65rem;
              overflow-x: auto;
              overflow-y: hidden;
              scrollbar-width: none;
              -webkit-overflow-scrolling: touch;
              padding: 0.18rem 0.35rem;
            }

            .ag-lib-tabs::-webkit-scrollbar {
              display: none;
            }

            .ag-lib-tab {
              display: inline-flex;
              align-items: center;
              gap: 0.5rem;
              background: transparent;
              border: 1px solid transparent;
              border-radius: 999px;
              padding: 0.42rem 0.95rem;
              color: #CFC6B6;
              font-size: 0.84rem;
              font-weight: 500;
              white-space: nowrap;
              cursor: pointer;
              flex-shrink: 0;
              transition: color 0.18s ease, border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
            }

            .ag-lib-tab:hover {
              color: #F3EBDD;
              background: rgba(198, 164, 92, 0.06);
              border-color: rgba(198, 164, 92, 0.24);
            }

            .ag-lib-tab.active {
              color: #F2D78E;
              font-weight: 600;
              border: 1px solid rgba(216, 188, 122, 0.72);
              background: radial-gradient(circle at 50% 50%, rgba(198, 164, 92, 0.16) 0%, rgba(198, 164, 92, 0.06) 100%);
              box-shadow: 0 0 14px rgba(198, 164, 92, 0.16), inset 0 0 8px rgba(198, 164, 92, 0.1);
            }

            .ag-lib-rightlinks {
              display: flex;
              align-items: center;
              gap: 0.65rem;
              font-size: 0.84rem;
              font-weight: 500;
              white-space: nowrap;
            }

            .ag-lib-rightlinks a {
              color: #D8CFC0;
              text-decoration: none;
              transition: color 0.15s ease;
            }

            .ag-lib-rightlinks a:hover {
              color: #F0D48D;
            }

            .ag-lib-rightlinks-sep {
              color: rgba(198, 164, 92, 0.35);
              user-select: none;
            }

            @media (max-width: 1120px) {
              .ag-lib-topbar-inner {
                grid-template-columns: auto auto;
                grid-template-rows: auto auto;
                gap: 0;
                padding: 0;
                min-height: 0;
              }

              .ag-lib-back {
                padding: 0.55rem 0 0.55rem 1rem;
              }

              .ag-lib-rightlinks {
                justify-self: end;
                padding: 0.55rem 1rem 0.55rem 0;
              }

              .ag-lib-tabs {
                grid-column: 1 / -1;
                justify-content: flex-start;
                border-top: 1px solid rgba(198, 164, 92, 0.12);
                padding: 0.45rem 0.85rem;
                gap: 0.55rem;
              }

              .ag-lib-tab {
                padding: 0.36rem 0.82rem;
                font-size: 0.8rem;
              }
            }

            /* Ornate Hero Card */
            .library-hero-card.library-hero-illustrated {
              position: relative !important;
              padding: 0 !important;
              border-radius: 14px !important;
              border: 1px solid rgba(198, 164, 92, 0.38) !important;
              background: linear-gradient(110deg, #0F0B07 0%, #14100A 65%, #100C07 100%) !important;
              box-shadow:
                0 10px 36px rgba(0, 0, 0, 0.65),
                inset 0 0 0 1px rgba(198, 164, 92, 0.12) !important;
              margin-top: 1.25rem !important;
              margin-bottom: 1.35rem !important;
            }

            .ag-lib-corner {
              position: absolute;
              width: 46px;
              height: 46px;
              pointer-events: none;
              z-index: 4;
              color: rgba(216, 188, 122, 0.55);
            }

            .ag-lib-corner-tl { top: 6px; left: 6px; }
            .ag-lib-corner-tr { top: 6px; right: 6px; transform: scaleX(-1); }
            .ag-lib-corner-bl { bottom: 6px; left: 6px; transform: scaleY(-1); }
            .ag-lib-corner-br { bottom: 6px; right: 6px; transform: scale(-1, -1); }

            .library-hero-layout {
              display: grid;
              grid-template-columns: clamp(290px, 35%, 425px) minmax(0, 1fr);
              align-items: stretch;
              width: 100%;
            }

            .library-hero-visual {
              position: relative;
              min-height: 292px;
              overflow: hidden;
              background: #0F0B07;
            }

            .library-hero-artwork {
              object-fit: cover;
              object-position: center 26%;
              transition: transform 0.45s ease;
            }

            .library-hero-fade {
              position: absolute;
              inset: 0;
              pointer-events: none;
              background:
                linear-gradient(90deg, rgba(15, 11, 7, 0.12) 0%, rgba(15, 11, 7, 0.08) 54%, rgba(18, 14, 9, 0.84) 86%, #130F09 100%),
                linear-gradient(180deg, rgba(15, 11, 7, 0.25) 0%, transparent 18%, transparent 80%, rgba(15, 11, 7, 0.45) 100%);
            }

            .library-hero-content {
              position: relative;
              z-index: 3;
              display: flex;
              flex-direction: column;
              justify-content: center;
              padding: 1.65rem 2.25rem 1.55rem 0.65rem;
              min-width: 0;
            }

            .ag-lib-highlights {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.75rem 1.4rem;
              margin-bottom: 0.85rem;
            }

            .ag-lib-highlight-item {
              display: inline-flex;
              align-items: center;
              gap: 0.48rem;
              font-size: 0.84rem;
              font-weight: 500;
              color: #E8DFCE;
            }

            .ag-lib-hero-pills {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.75rem;
              margin-top: 0.35rem;
            }

            .ag-lib-pill-primary {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 0.5rem;
              min-height: 40px;
              padding: 0.55rem 1.35rem;
              border-radius: 999px;
              border: 1px solid #E5C77E;
              background: linear-gradient(135deg, #E2C174 0%, #C6A45C 100%);
              color: #141008;
              font-size: 0.86rem;
              font-weight: 700;
              cursor: pointer;
              transition: transform 0.16s ease, box-shadow 0.16s ease;
              box-shadow: 0 4px 16px rgba(198, 164, 92, 0.25);
              white-space: nowrap;
            }

            .ag-lib-pill-primary:hover {
              transform: translateY(-1px);
              box-shadow: 0 6px 22px rgba(198, 164, 92, 0.38);
            }

            .ag-lib-pill-secondary {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 0.5rem;
              min-height: 40px;
              padding: 0.55rem 1.25rem;
              border-radius: 999px;
              border: 1px solid rgba(198, 164, 92, 0.34);
              background: rgba(20, 16, 10, 0.85);
              color: #F3EBDD;
              font-size: 0.85rem;
              font-weight: 500;
              text-decoration: none;
              cursor: pointer;
              transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
              white-space: nowrap;
            }

            .ag-lib-pill-secondary:hover {
              border-color: #D8BC7A;
              background: rgba(198, 164, 92, 0.12);
              color: #E7C981;
            }

            .ag-lib-hero-utility {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.5rem 1rem;
              margin-top: 0.85rem;
              font-size: 0.77rem;
              color: #9E9382;
            }

            .ag-lib-hero-utility a,
            .ag-lib-hero-utility button {
              color: #A9A092;
              background: none;
              border: none;
              padding: 0;
              font: inherit;
              cursor: pointer;
              text-decoration: none;
              transition: color 0.15s ease;
            }

            .ag-lib-hero-utility a:hover,
            .ag-lib-hero-utility button:hover {
              color: #E7C981;
            }

            /* Two-Column Progress & Sacred Quote Banner */
            .ag-lib-progress-strip {
              position: relative;
              display: grid;
              grid-template-columns: minmax(260px, 0.95fr) 1px minmax(0, 1.35fr);
              align-items: center;
              gap: 1.5rem;
              background: linear-gradient(95deg, rgba(24, 19, 12, 0.95) 0%, rgba(16, 12, 8, 0.96) 100%);
              border: 1px solid rgba(198, 164, 92, 0.28);
              border-radius: 12px;
              padding: 1rem 1.5rem;
              margin-bottom: 2rem;
              overflow: hidden;
              box-shadow: 0 4px 20px rgba(0, 0, 0, 0.45);
            }

            .ag-lib-progress-left {
              display: flex;
              align-items: center;
              gap: 1rem;
              min-width: 0;
            }

            .ag-lib-progress-divider {
              width: 1px;
              height: 56px;
              background: rgba(198, 164, 92, 0.18);
            }

            .ag-lib-progress-right {
              position: relative;
              display: flex;
              align-items: center;
              justify-content: center;
              padding-right: 4.5rem;
              text-align: center;
              min-width: 0;
            }

            .ag-lib-progress-lotus {
              position: absolute;
              right: -0.25rem;
              top: 50%;
              transform: translateY(-50%);
              opacity: 0.72;
              pointer-events: none;
            }

            /* Ornamental Chapter-wise Learning Heading */
            .ag-lib-section-heading-wrap {
              position: relative;
              display: flex;
              flex-direction: column;
              align-items: center;
              text-align: center;
              margin-bottom: 1.15rem;
            }

            .ag-lib-ornate-title {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 0.9rem;
              width: 100%;
              max-width: 680px;
            }

            .ag-lib-ornate-line {
              flex: 1;
              height: 1px;
              max-width: 140px;
              background: linear-gradient(90deg, transparent, rgba(198, 164, 92, 0.55));
            }

            .ag-lib-ornate-line-right {
              background: linear-gradient(90deg, rgba(198, 164, 92, 0.55), transparent);
            }

            /* Filter & Search Controls */
            .ag-lib-controls-bar {
              display: flex;
              align-items: flex-end;
              justify-content: space-between;
              flex-wrap: wrap;
              gap: 0.85rem 1.25rem;
              margin-bottom: 1.25rem;
            }

            .ag-lib-filters-col {
              display: flex;
              flex-direction: column;
              gap: 0.55rem;
              min-width: 0;
            }

            .ag-lib-filter-row {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.45rem 0.65rem;
            }

            .ag-lib-history-pill {
              padding: 0.26rem 0.75rem;
              border-radius: 999px;
              border: 1px solid transparent;
              background: transparent;
              color: #A9A092;
              font-size: 0.78rem;
              font-weight: 500;
              cursor: pointer;
              transition: all 0.15s ease;
              white-space: nowrap;
            }

            .ag-lib-history-pill:hover {
              color: #F3EBDD;
            }

            .ag-lib-history-pill.active {
              border-color: rgba(198, 164, 92, 0.35);
              background: rgba(198, 164, 92, 0.14);
              color: #F3EBDD;
            }

            .ag-lib-search-right {
              display: flex;
              align-items: center;
              gap: 0.65rem;
              flex-wrap: wrap;
            }

            /* 4-Column Responsive Chapter Cards Grid */
            .ag-lib-cards-grid {
              display: grid;
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 1rem;
              width: 100%;
            }

            .ag-lib-card {
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              background: linear-gradient(160deg, rgba(24, 19, 12, 0.94) 0%, rgba(15, 12, 8, 0.98) 100%);
              border: 1px solid rgba(198, 164, 92, 0.24);
              border-radius: 12px;
              padding: 1rem 1rem 0.95rem;
              cursor: pointer;
              transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
              box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
              min-width: 0;
            }

            .ag-lib-card:hover {
              transform: translateY(-3px);
              border-color: rgba(216, 188, 122, 0.52);
              box-shadow: 0 12px 28px rgba(0, 0, 0, 0.6), 0 0 20px rgba(198, 164, 92, 0.12);
            }

            .ag-lib-card.completed {
              border-color: rgba(94, 234, 212, 0.36);
            }

            .ag-lib-card-summary {
              font-size: 0.79rem;
              line-height: 1.5;
              color: rgba(224, 216, 202, 0.8);
              margin: 0 0 0.85rem;
              display: -webkit-box;
              -webkit-line-clamp: 4;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }

            @media (max-width: 1200px) {
              .ag-lib-cards-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr));
              }
            }

            @media (max-width: 960px) {
              .library-hero-layout {
                grid-template-columns: 1fr;
              }

              .library-hero-visual {
                min-height: 0;
                height: clamp(195px, 34vw, 250px);
                width: 100%;
              }

              .library-hero-artwork {
                object-position: center 22%;
              }

              .library-hero-fade {
                background:
                  linear-gradient(180deg, rgba(15, 11, 7, 0.08) 0%, rgba(15, 11, 7, 0.14) 48%, rgba(16, 12, 8, 0.84) 84%, #110D08 100%),
                  linear-gradient(90deg, rgba(15, 11, 7, 0.25) 0%, transparent 18%, transparent 82%, rgba(15, 11, 7, 0.35) 100%);
              }

              .library-hero-content {
                padding: 0.65rem 1.35rem 1.4rem;
              }

              .ag-lib-progress-strip {
                grid-template-columns: 1fr;
                gap: 1rem;
                padding: 1rem 1.15rem;
              }

              .ag-lib-progress-divider {
                width: 100%;
                height: 1px;
              }

              .ag-lib-progress-right {
                padding-right: 3.5rem;
                justify-content: flex-start;
                text-align: left;
              }

              .ag-lib-cards-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
              }
            }

            @media (max-width: 640px) {
              .library-hero-card.library-hero-illustrated {
                padding: 0 !important;
                border-radius: 12px !important;
                margin-top: 0.85rem !important;
              }

              .library-hero-visual {
                height: clamp(165px, 46vw, 210px);
              }

              .library-hero-content {
                padding: 0.5rem 1rem 1.2rem;
              }

              .ag-lib-hero-pills {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 0.5rem;
              }

              .ag-lib-pill-primary {
                grid-column: 1 / -1;
                width: 100%;
              }

              .ag-lib-pill-secondary {
                width: 100%;
                padding: 0.5rem 0.75rem;
                font-size: 0.8rem;
              }

              .ag-lib-progress-right {
                padding-right: 0;
              }

              .ag-lib-progress-lotus {
                display: none;
              }

              .ag-lib-search-right {
                width: 100%;
                justify-content: space-between;
              }

              .ag-lib-cards-grid {
                grid-template-columns: 1fr;
              }
            }
          `,
        }}
      />
      {/* ===================================================================
          1 & 2. UNIFIED TOP SUBHEADER & SCRIPTURE TABS BAR
          =================================================================== */}
      <header className="ag-lib-topbar">
        <div className="ag-lib-topbar-inner">
          <Link href="/" className="ag-lib-back">
            <span style={{ fontSize: '0.95rem', lineHeight: 1 }}>←</span>
            <span>Back</span>
          </Link>

          <nav className="ag-lib-tabs" aria-label="Scripture Selection" role="tablist">
            {ANCIENT_BOOKS.map((book) => {
              const isSelected = book.id === currentBook.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedBookId(book.id);
                    setSearchFilter('');
                    setSelectedTag('all');
                    setReadingStatusFilter('all');
                  }}
                  title={book.title}
                  className={`ag-lib-tab ${isSelected ? 'active' : ''}`}
                >
                  {book.id === 'gita' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 5.5C2.5 4.4 3.4 3.5 4.5 3.5H11V19.5H4.5C3.4 19.5 2.5 20.1 2.5 21V5.5Z" fill="#E6C77E" stroke="#9B7732" strokeWidth="1.2" />
                      <path d="M21.5 5.5C21.5 4.4 20.6 3.5 19.5 3.5H13V19.5H19.5C20.6 19.5 21.5 20.1 21.5 21V5.5Z" fill="#C9A55A" stroke="#9B7732" strokeWidth="1.2" />
                      <line x1="12" y1="3.5" x2="12" y2="20" stroke="#7E5E22" strokeWidth="1.3" />
                    </svg>
                  )}
                  {book.id === 'ramayana' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 2.5L7.5 9H16.5L12 2.5Z" fill="#E6C77E" stroke="#9B7732" strokeWidth="1.1" />
                      <path d="M5 9H19V11.5H5V9Z" fill="#C9A55A" />
                      <path d="M6.5 11.5V20M10 11.5V20M14 11.5V20M17.5 11.5V20" stroke="#D8BC7A" strokeWidth="1.6" />
                      <path d="M4 20H20" stroke="#9B7732" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  )}
                  {book.id === 'panchatantra' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4.5 19.5L18.5 5.5M18.5 5.5H14.5M18.5 5.5V9.5" stroke="#E2C174" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M19.5 19.5L5.5 5.5M5.5 5.5H9.5M5.5 5.5V9.5" stroke="#C6A45C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M4 17.5L6.5 20M20 17.5L17.5 20" stroke="#9B7732" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  )}
                  {book.id === 'ayurveda' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 19C5 11.5 10.5 6 19 5C18 13.5 12.5 19 5 19Z" fill="#78AA5E" stroke="#4D7838" strokeWidth="1.2" />
                      <path d="M5 19C9 14.5 13 10.5 18 6" stroke="#B4D99A" strokeWidth="1.2" strokeLinecap="round" />
                      <path d="M4 14C4 9.5 7 6.5 11.5 6C11 10.5 8 13.5 4 14Z" fill="#5D8D46" fillOpacity="0.85" />
                    </svg>
                  )}
                  {book.id === 'arthashastra' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 4C9.8 8 9.8 12.5 12 16C14.2 12.5 14.2 8 12 4Z" fill="#E89354" />
                      <path d="M6.8 7.5C6.2 11.5 8 14.8 11.4 16.4C10.8 12.6 9.3 9.4 6.8 7.5Z" fill="#D46E3A" />
                      <path d="M17.2 7.5C14.7 9.4 13.2 12.6 12.6 16.4C16 14.8 17.8 11.5 17.2 7.5Z" fill="#D46E3A" />
                      <path d="M3.5 13C5.8 16.2 8.8 17.6 12 17.6C15.2 17.6 18.2 16.2 20.5 13C17.2 14 14.5 15.2 12 16.5C9.5 15.2 6.8 14 3.5 13Z" fill="#F0B16E" />
                    </svg>
                  )}
                  {book.id === 'yogasutras' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="5.5" r="2.2" fill="#E6C26E" />
                      <path d="M12 8.5C9.8 8.5 8.5 10.5 8.5 13L5.5 16.5C4.8 17.3 5.4 18.5 6.5 18.5H17.5C18.6 18.5 19.2 17.3 18.5 16.5L15.5 13C15.5 10.5 14.2 8.5 12 8.5Z" fill="#D4A94F" />
                      <path d="M6 18.8H18" stroke="#E6C26E" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  )}
                  <span>{book.title}</span>
                </button>
              );
            })}
          </nav>

          <div className="ag-lib-rightlinks">
            <Link href="/wisdom">Ask Sages</Link>
            <span className="ag-lib-rightlinks-sep" aria-hidden="true">|</span>
            <Link href="/quizzes">Quizzes</Link>
          </div>
        </div>
      </header>

      <main className="library-main-container" style={{ maxWidth: '1440px', margin: '0 auto', padding: '0 1.25rem 3.5rem', position: 'relative', zIndex: 10 }}>
        {/* ===================================================================
            3. ORNATE SCRIPTURE HERO & PRIMARY ACTIONS HUB
            =================================================================== */}
        <section
          className="library-hero-card library-hero-illustrated"
          style={{
            position: 'relative',
            borderRadius: '14px',
            border: '1px solid rgba(198, 164, 92, 0.38)',
            background: '#100D09',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {/* Four Antique-Gold Corner Filigree Ornaments */}
          {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
            <svg
              key={pos}
              className={`ag-lib-corner ag-lib-corner-${pos}`}
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <path d="M4 44 V14 C4 8 8 4 14 4 H44" stroke="currentColor" strokeWidth="1.2" />
              <path d="M10 34 C10 18 18 10 34 10" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
              <path d="M14 6 C18 13 13 18 6 14" stroke="currentColor" strokeWidth="1" />
              <circle cx="10" cy="10" r="2.2" fill="currentColor" />
              <circle cx="48" cy="4" r="1.5" fill="currentColor" />
              <circle cx="4" cy="48" r="1.5" fill="currentColor" />
            </svg>
          ))}

          <div className="library-hero-layout">
            {/* Left / Top Scripture Artwork Showcase */}
            <div className="library-hero-visual">
              <Image
                key={currentBook.id}
                src={currentBook.heroImage}
                alt={`${currentBook.title} illustration`}
                fill
                sizes="(max-width: 960px) 100vw, 425px"
                className="library-hero-artwork"
                priority
                unoptimized
              />
              <div className="library-hero-fade" aria-hidden="true" />
            </div>

            {/* Right / Bottom Scripture Details & Actions */}
            <div className="library-hero-content">
              <div style={{ marginBottom: '0.5rem' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.18rem 0.72rem',
                    borderRadius: '999px',
                    border: '1px solid rgba(198, 164, 92, 0.34)',
                    background: 'rgba(198, 164, 92, 0.08)',
                    color: '#D8BC7A',
                    fontSize: '0.72rem',
                    fontWeight: 500,
                    letterSpacing: '0.03em',
                  }}
                >
                  Sacred Text
                </span>
              </div>

              {/* Dual-Script Scripture Title */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '0.85rem',
                  flexWrap: 'wrap',
                  marginBottom: '0.7rem',
                  width: '100%',
                }}
              >
                <h1
                  className="library-hero-title"
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.7rem, 3.3vw, 2.35rem)',
                    margin: 0,
                    color: '#E7C981',
                    letterSpacing: '0.015em',
                    lineHeight: 1.15,
                    fontWeight: 600,
                    textTransform: 'none',
                    wordBreak: 'break-word',
                    maxWidth: '100%',
                  }}
                >
                  {currentBook.title}
                </h1>
                <span
                  className="library-hero-sanskrit"
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.1rem, 2vw, 1.48rem)',
                    color: '#B89B5B',
                    fontWeight: 400,
                    letterSpacing: '0.02em',
                    wordBreak: 'break-word',
                    maxWidth: '100%',
                    lineHeight: 1.2,
                  }}
                >
                  {currentBook.sanskritTitle}
                </span>
              </div>

              {/* 3 Icon-Backed Highlights (Matching Reference Mockup) */}
              <div className="ag-lib-highlights">
                <span className="ag-lib-highlight-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C6A45C" strokeWidth="1.7" aria-hidden="true">
                    <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z" />
                    <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z" />
                  </svg>
                  <span>{currentBook.heroHighlights[0]}</span>
                </span>

                <span style={{ color: 'rgba(198, 164, 92, 0.25)' }} aria-hidden="true">|</span>

                <span className="ag-lib-highlight-item">
                  <svg width="17" height="16" viewBox="0 0 24 24" fill="#C6A45C" aria-hidden="true">
                    <path d="M12 3c-2.2 4-2.2 8 0 11 2.2-3 2.2-7 0-11ZM6.5 6.5c-.6 3.6 1 6.7 4.4 8.5-.7-3.4-2.1-6.4-4.4-8.5Zm11 0c-2.3 2.1-3.7 5.1-4.4 8.5 3.4-1.8 5-4.9 4.4-8.5ZM3 12.5c2.2 3 5.5 4.4 8.8 4.2-2.7-1.9-5.8-3.4-8.8-4.2Zm18 0c-3 .8-6.1 2.3-8.8 4.2 3.3.2 6.6-1.2 8.8-4.2Z" />
                  </svg>
                  <span>{currentBook.heroHighlights[1]}</span>
                </span>

                <span style={{ color: 'rgba(198, 164, 92, 0.25)' }} aria-hidden="true">|</span>

                <span className="ag-lib-highlight-item">
                  <svg width="15" height="16" viewBox="0 0 24 24" fill="none" stroke="#C6A45C" strokeWidth="1.7" aria-hidden="true">
                    <path d="M6 2h12M6 22h12M7 2v4c0 2.5 5 5.5 5 6s-5 3.5-5 6v4M17 2v4c0 2.5-5 5.5-5 6s5 3.5 5 6v4" />
                  </svg>
                  <span>{currentBook.heroHighlights[2]}</span>
                </span>
              </div>

              {/* Scripture Overview Summary */}
              <p
                className="library-hero-desc"
                style={{
                  maxWidth: '680px',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  fontWeight: 400,
                  color: 'rgba(232, 224, 210, 0.86)',
                  margin: '0 0 1.05rem',
                }}
              >
                {currentBook.overview}
              </p>

              {/* Primary 3 Pill Buttons Matching Mockup */}
              <div className="ag-lib-hero-pills">
                <button
                  type="button"
                  onClick={() => handleOpenChapter(continueChapter)}
                  className="ag-lib-pill-primary"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fillOpacity="0.22" />
                    <polygon points="10,8 16,12 10,16" />
                  </svg>
                  <span>
                    {bookCompletedList.length > 0 ? `Continue Learning (Ch ${continueChapter.number}) →` : 'Continue Learning →'}
                  </span>
                </button>

                <a href="#chapter-explorer" className="ag-lib-pill-secondary">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D8BC7A" strokeWidth="1.7" aria-hidden="true">
                    <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z" />
                    <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z" />
                  </svg>
                  <span>Explore All {currentBook.chapters.length} Chapters</span>
                </a>

                <Link href="/quizzes" className="ag-lib-pill-secondary">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D8BC7A" strokeWidth="1.7" aria-hidden="true">
                    <path d="M8 21h8M12 17v4M6 4h12v4a6 6 0 0 1-12 0V4Z" />
                    <path d="M6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3" />
                  </svg>
                  <span>Test Yourself</span>
                </Link>
              </div>

              {/* Subtle Utility Links */}
              <div className="ag-lib-hero-utility">
                <span>{currentBook.author}</span>
                <span>·</span>
                <Link href="/wisdom">Consult Sages</Link>
                <span>·</span>
                <a href={currentBook.fullOnlineUrl} target="_blank" rel="noopener noreferrer">
                  Unabridged Text ↗
                </a>
                <span>·</span>
                <button
                  type="button"
                  onClick={handleToggleDrone}
                  style={{ color: isDronePlaying ? '#E7C981' : undefined }}
                  title="Toggle 136.1Hz Sacred Om Frequency Drone"
                >
                  {isDronePlaying ? 'Om Drone Playing' : 'Meditative Drone'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            4. COMPACT PERSONAL PROGRESS & SACRED QUOTE STRIP
            =================================================================== */}
        <section className="ag-lib-progress-strip">
          {/* Left: Personal Progress Bar */}
          <div className="ag-lib-progress-left">
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'rgba(198, 164, 92, 0.08)',
                border: '1px solid rgba(198, 164, 92, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D8BC7A" strokeWidth="1.65">
                <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z" />
                <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z" />
                <path d="M5.5 7.5h3M5.5 11h3M15.5 7.5h3M15.5 11h3" />
              </svg>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  marginBottom: '0.15rem',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: '#A9A092' }}>Personal Progress</span>
                <span style={{ fontSize: '0.74rem', color: '#9E9382' }}>
                  {isAuthenticated ? `${completedCount}/${totalChapters} Read` : `Ch ${continueChapter.number} Ready`}
                </span>
              </div>

              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F3EBDD', marginBottom: '0.48rem' }}>
                {isAuthenticated ? `${progressPercent}% Complete` : '0% Complete'}
              </div>

              <div
                style={{
                  width: '100%',
                  height: '6px',
                  borderRadius: '999px',
                  background: '#221A10',
                  border: '1px solid rgba(198, 164, 92, 0.2)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${isAuthenticated && completedCount > 0 ? Math.max(6, progressPercent) : 0}%`,
                    height: '100%',
                    borderRadius: '999px',
                    background:
                      completedCount === totalChapters
                        ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)'
                        : 'linear-gradient(90deg, #A98743 0%, #E2C174 100%)',
                    transition: 'width 0.35s ease',
                  }}
                />
              </div>
            </div>
          </div>

          <div className="ag-lib-progress-divider" aria-hidden="true" />

          {/* Right: Featured Scripture Quote & Golden Lotus */}
          <div className="ag-lib-progress-right">
            <div style={{ maxWidth: '540px' }}>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '0.9rem',
                  lineHeight: 1.5,
                  color: '#E6D9BE',
                  margin: '0 0 0.3rem',
                }}
              >
                &ldquo;{currentBook.heroQuote}&rdquo;
              </p>
              <div style={{ fontSize: '0.76rem', color: '#B59E6E', letterSpacing: '0.02em' }}>
                — {currentBook.heroQuoteSource}
              </div>
            </div>

            <svg className="ag-lib-progress-lotus" width="64" height="40" viewBox="0 0 120 68" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="stripLotusGold" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stopColor="#E4C682" />
                  <stop offset="55%" stopColor="#C6A45C" />
                  <stop offset="100%" stopColor="#7A5B23" />
                </linearGradient>
              </defs>
              <path d="M60 6 C50 20 50 37 60 50 C70 37 70 20 60 6 Z" fill="url(#stripLotusGold)" />
              <path d="M39 14 C36 28 43 41 57 50 C54 35 48 22 39 14 Z" fill="url(#stripLotusGold)" fillOpacity="0.9" />
              <path d="M81 14 C84 28 77 41 63 50 C66 35 72 22 81 14 Z" fill="url(#stripLotusGold)" fillOpacity="0.9" />
              <path d="M21 26 C25 39 37 48 54 52 C44 40 33 30 21 26 Z" fill="url(#stripLotusGold)" fillOpacity="0.82" />
              <path d="M99 26 C95 39 83 48 66 52 C76 40 87 30 99 26 Z" fill="url(#stripLotusGold)" fillOpacity="0.82" />
              <path d="M10 41 C22 52 39 56 56 55 C42 49 25 43 10 41 Z" fill="url(#stripLotusGold)" fillOpacity="0.7" />
              <path d="M110 41 C98 52 81 56 64 55 C78 49 95 43 110 41 Z" fill="url(#stripLotusGold)" fillOpacity="0.7" />
            </svg>
          </div>
        </section>

        {/* ===================================================================
            5. CHAPTER-WISE LEARNING HEADER, SEARCH & FILTERS
            =================================================================== */}
        <section id="chapter-explorer" style={{ marginBottom: '2rem' }}>
          <div className="ag-lib-section-heading-wrap">
            <div className="ag-lib-ornate-title">
              <span className="ag-lib-ornate-line" aria-hidden="true" />
              <span style={{ color: '#C6A45C', fontSize: '0.78rem' }} aria-hidden="true">❖</span>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.4rem, 2.5vw, 1.85rem)',
                  margin: 0,
                  color: '#E7C981',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                Chapter-wise Learning
              </h2>
              <span style={{ color: '#C6A45C', fontSize: '0.78rem' }} aria-hidden="true">❖</span>
              <span className="ag-lib-ornate-line ag-lib-ornate-line-right" aria-hidden="true" />
            </div>
            <p style={{ margin: '0.28rem 0 0', fontSize: '0.84rem', color: '#A9A092' }}>
              Explore all {totalChapters} chapters of the {currentBook.title}
            </p>
          </div>

          <div className="ag-lib-controls-bar">
            <div className="ag-lib-filters-col">
              {/* Reading History Filter Pills */}
              <div className="ag-lib-filter-row">
                <span style={{ fontSize: '0.76rem', color: '#C6B8A3', fontWeight: 500, flexShrink: 0 }}>
                  Reading History:
                </span>
                <button
                  type="button"
                  onClick={() => setReadingStatusFilter('all')}
                  className={`ag-lib-history-pill ${readingStatusFilter === 'all' ? 'active' : ''}`}
                >
                  All ({totalChapters})
                </button>
                <button
                  type="button"
                  onClick={() => setReadingStatusFilter('read')}
                  className={`ag-lib-history-pill ${readingStatusFilter === 'read' ? 'active' : ''}`}
                >
                  Read ({completedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setReadingStatusFilter('remaining')}
                  className={`ag-lib-history-pill ${readingStatusFilter === 'remaining' ? 'active' : ''}`}
                >
                  Remaining ({remainingCount})
                </button>
              </div>

              {/* Thematic Filter Dropdown */}
              <div className="ag-lib-filter-row">
                <label
                  htmlFor="thematic-filter-select"
                  style={{ fontSize: '0.76rem', color: '#C6B8A3', fontWeight: 500, flexShrink: 0 }}
                >
                  Thematic Filter:
                </label>
                <div style={{ position: 'relative', display: 'inline-block', minWidth: '215px' }}>
                  <select
                    id="thematic-filter-select"
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.36rem 2rem 0.36rem 0.85rem',
                      fontSize: '0.8rem',
                      borderRadius: '999px',
                      background: 'rgba(20, 16, 10, 0.95)',
                      border: '1px solid rgba(198, 164, 92, 0.3)',
                      color: selectedTag === 'all' ? '#F3EBDD' : '#E7C981',
                      cursor: 'pointer',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      outline: 'none',
                    }}
                  >
                    <option value="all" style={{ background: '#14110b', color: '#F3EBDD' }}>
                      All Themes ({currentBook.chapters.length})
                    </option>
                    {allBookTags.map((tag) => (
                      <option key={tag} value={tag} style={{ background: '#14110b', color: '#F3EBDD' }}>
                        {tag}
                      </option>
                    ))}
                  </select>
                  <span
                    style={{
                      position: 'absolute',
                      right: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                      fontSize: '0.62rem',
                      color: '#D8BC7A',
                    }}
                  >
                    ▼
                  </span>
                </div>
                {selectedTag !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTag('all')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#A9A092',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      padding: '0.2rem 0.35rem',
                      textDecoration: 'underline',
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Search Input & View Mode Toggle */}
            <div className="ag-lib-search-right">
              <div style={{ position: 'relative', width: '250px', maxWidth: '100%', flex: '1 1 220px' }}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9E9382"
                  strokeWidth="2"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search chapters..."
                  aria-label="Search chapters"
                  style={{
                    borderRadius: '999px',
                    padding: '0.46rem 2rem 0.46rem 2.35rem',
                    fontSize: '0.82rem',
                    width: '100%',
                    boxSizing: 'border-box',
                    background: 'rgba(18, 14, 9, 0.95)',
                    border: '1px solid rgba(198, 164, 92, 0.28)',
                    color: '#F3EBDD',
                    outline: 'none',
                  }}
                />
                {searchFilter && (
                  <button
                    type="button"
                    onClick={() => setSearchFilter('')}
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: '#D8BC7A',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                    }}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  style={{
                    padding: '0.35rem 0.5rem',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: viewMode === 'grid' ? '2px solid #D8BC7A' : '2px solid transparent',
                    color: viewMode === 'grid' ? '#E7C981' : '#A9A092',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: viewMode === 'grid' ? 600 : 400,
                  }}
                >
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('compact')}
                  style={{
                    padding: '0.35rem 0.5rem',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: viewMode === 'compact' ? '2px solid #D8BC7A' : '2px solid transparent',
                    color: viewMode === 'compact' ? '#E7C981' : '#A9A092',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: viewMode === 'compact' ? 600 : 400,
                  }}
                >
                  List
                </button>
              </div>
            </div>
          </div>

          {/* ===================================================================
              6A. 4-COLUMN CHAPTER GRID VIEW
              =================================================================== */}
          {viewMode === 'grid' && (
            <div className="ag-lib-cards-grid">
              {filteredChapters.map((chapter) => {
                const isCompleted = isAuthenticated && bookCompletedList.includes(chapter.id);
                return (
                  <div
                    key={chapter.id}
                    className={`ag-lib-card ${isCompleted ? 'completed' : ''}`}
                    onClick={() => handleOpenChapter(chapter)}
                  >
                    <div>
                      {/* Top Card Header: CHAPTER X OF Y + Status Pill */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.45rem',
                          marginBottom: '0.55rem',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.68rem',
                            letterSpacing: '0.07em',
                            textTransform: 'uppercase',
                            color: '#A9A092',
                            fontWeight: 600,
                          }}
                        >
                          CHAPTER {chapter.number} OF {totalChapters}
                        </span>

                        {isCompleted ? (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              padding: '0.14rem 0.5rem',
                              borderRadius: '999px',
                              background: 'rgba(94, 234, 212, 0.14)',
                              border: '1px solid rgba(94, 234, 212, 0.35)',
                              color: '#5eead4',
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            ✓ Read
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              padding: '0.14rem 0.5rem',
                              borderRadius: '999px',
                              background: 'rgba(198, 164, 92, 0.1)',
                              border: '1px solid rgba(198, 164, 92, 0.28)',
                              color: '#D8BC7A',
                              fontWeight: 500,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.24rem',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <span style={{ fontSize: '0.65rem' }}>⏳</span>
                            <span>Remaining</span>
                          </span>
                        )}
                      </div>

                      {/* Sanskrit Title */}
                      <h3
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.16rem',
                          color: '#D8BC7A',
                          margin: '0 0 0.2rem',
                          lineHeight: 1.3,
                          fontWeight: 600,
                        }}
                      >
                        {chapter.sanskritTitle}
                      </h3>

                      {/* Transliteration */}
                      <div
                        style={{
                          fontSize: '0.78rem',
                          fontStyle: 'italic',
                          color: '#9E9382',
                          marginBottom: '0.42rem',
                        }}
                      >
                        {chapter.transliteration}
                      </div>

                      {/* English Title */}
                      <h4
                        style={{
                          fontSize: '0.88rem',
                          color: '#F3EBDD',
                          margin: '0 0 0.45rem',
                          fontWeight: 600,
                          lineHeight: 1.35,
                        }}
                      >
                        {chapter.englishTitle}
                      </h4>

                      {/* Clamped Summary */}
                      <p className="ag-lib-card-summary">{chapter.summary}</p>
                    </div>

                    <div>
                      {/* Tag Pills */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem', marginBottom: '0.85rem' }}>
                        {chapter.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            style={{
                              fontSize: '0.67rem',
                              padding: '0.16rem 0.45rem',
                              borderRadius: '4px',
                              background: 'rgba(26, 21, 13, 0.9)',
                              border: '1px solid rgba(198, 164, 92, 0.26)',
                              color: '#D8BC7A',
                              fontWeight: 500,
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Bottom Two-Button Row */}
                      <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenChapter(chapter);
                          }}
                          style={{
                            flex: 1,
                            minHeight: '34px',
                            padding: '0.4rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid rgba(198, 164, 92, 0.36)',
                            background: 'rgba(198, 164, 92, 0.1)',
                            color: '#E7C981',
                            fontSize: '0.73rem',
                            fontWeight: 600,
                            letterSpacing: '0.03em',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.3rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span>READ SHLOKA</span>
                          <span style={{ fontSize: '0.7rem' }}>⌄</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleCompleted(chapter.id);
                          }}
                          style={{
                            minHeight: '34px',
                            padding: '0.4rem 0.65rem',
                            borderRadius: '6px',
                            border: isCompleted
                              ? '1px solid rgba(94, 234, 212, 0.45)'
                              : '1px solid rgba(198, 164, 92, 0.22)',
                            background: isCompleted ? 'rgba(94, 234, 212, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                            color: isCompleted ? '#5eead4' : '#B8AE9E',
                            fontSize: '0.74rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                          title={isAuthenticated ? (isCompleted ? 'Mark chapter as unread (remaining)' : 'Mark chapter as read') : 'Sign in to record read chapter'}
                        >
                          {isCompleted ? '✓ Read' : 'Mark Read'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* ===================================================================
              6B. CHAPTER COMPACT LIST VIEW
              =================================================================== */}
          {viewMode === 'compact' && (
            <div
              style={{
                background: 'rgba(20, 17, 11, 0.75)',
                border: '1px solid rgba(198, 164, 92, 0.18)',
                borderRadius: '10px',
                overflow: 'hidden',
              }}
            >
              {filteredChapters.map((chapter, idx) => {
                const isCompleted = bookCompletedList.includes(chapter.id);
                return (
                  <div
                    key={chapter.id}
                    onClick={() => handleOpenChapter(chapter)}
                    className="library-compact-item"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem 1.25rem',
                      borderBottom:
                        idx === filteredChapters.length - 1 ? 'none' : '1px solid rgba(198, 164, 92, 0.12)',
                      background: isCompleted ? 'rgba(94, 234, 212, 0.03)' : 'transparent',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease',
                      flexWrap: 'wrap',
                      gap: '0.65rem',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(198, 164, 92, 0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isCompleted ? 'rgba(94, 234, 212, 0.03)' : 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: isCompleted ? '#5eead4' : 'var(--gold-radiance)',
                          minWidth: '2.2rem',
                        }}
                      >
                        Ch {chapter.number}
                      </span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, color: '#F3EBDD' }}>
                            {chapter.sanskritTitle}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#A9A092', fontStyle: 'italic', fontWeight: 400 }}>
                            ({chapter.transliteration})
                          </span>
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--gold-radiance)', fontWeight: 500 }}>
                          {chapter.englishTitle}
                        </div>
                      </div>
                    </div>

                    <div className="library-compact-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        {chapter.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            style={{
                              fontSize: '0.7rem',
                              padding: '0.12rem 0.45rem',
                              borderRadius: '4px',
                              background: 'rgba(198, 164, 92, 0.06)',
                              border: '1px solid rgba(198, 164, 92, 0.15)',
                              color: '#A9A092',
                              fontWeight: 500,
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {/* Status indicator badge */}
                      {isCompleted ? (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '9999px',
                            background: 'rgba(94, 234, 212, 0.15)',
                            border: '1px solid rgba(94, 234, 212, 0.35)',
                            color: '#5eead4',
                            fontWeight: 500,
                          }}
                        >
                          ✓ Read
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '9999px',
                            background: 'rgba(245, 158, 11, 0.1)',
                            border: '1px solid rgba(245, 158, 11, 0.25)',
                            color: '#fcd34d',
                            fontWeight: 500,
                          }}
                        >
                          ⏳ Remaining
                        </span>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleCompleted(chapter.id);
                        }}
                        style={{
                          background: 'transparent',
                          border: isCompleted ? '1px solid rgba(94, 234, 212, 0.35)' : '1px solid rgba(198, 164, 92, 0.2)',
                          borderRadius: '5px',
                          color: isCompleted ? '#5eead4' : '#A9A092',
                          fontSize: '0.76rem',
                          padding: '0.22rem 0.55rem',
                          cursor: 'pointer',
                          fontWeight: 500,
                          minHeight: '28px',
                        }}
                        title={isCompleted ? 'Mark as unread (remaining)' : 'Mark as read'}
                      >
                        {isCompleted ? 'Unmark' : 'Done'}
                      </button>

                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: 'var(--gold-radiance)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                        }}
                      >
                        Read ↗
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ===================================================================
          7. CHAPTER DETAIL READER OVERLAY MODAL (PROPER STICKY HEADER FORMAT)
          =================================================================== */}
      {activeModalChapter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Chapter ${activeModalChapter.number}: ${activeModalChapter.englishTitle}`}
          className="library-modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '1rem',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModalChapter(null);
          }}
        >
          <div
            className="library-modal-dialog"
            style={{
              background: '#120F0A',
              border: '1px solid rgba(198, 164, 92, 0.4)',
              borderRadius: '16px',
              maxWidth: '920px',
              width: '100%',
              maxHeight: 'calc(100vh - 2.5rem)',
              height: '100%',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.9)',
              position: 'relative',
              margin: 'auto',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            {/* ---------------------------------------------------------------
                RESPONSIVE READING TOOLBAR (TEXT ONLY - CLEAN & ACCESSIBLE)
                --------------------------------------------------------------- */}
            <header
              className="library-modal-header"
              style={{
                flexShrink: 0,
                position: 'relative',
                top: 0,
                zIndex: 20,
                background: 'rgba(18, 15, 10, 0.98)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(198, 164, 92, 0.25)',
                padding: '0.85rem 1.35rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                boxSizing: 'border-box',
              }}
            >
              {/* Top Row: Scripture Breadcrumb & Quick Controls */}
              <div
                className="library-modal-header-top"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                  width: '100%',
                }}
              >
                {/* Left: Breadcrumb & Chapter Status (Text Only) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', flexWrap: 'wrap' }}>
                  <span style={{ color: '#A9A092', fontWeight: 500 }}>{currentBook.title}</span>
                  <span style={{ color: 'rgba(198, 164, 92, 0.4)' }}>›</span>
                  <span style={{ color: 'var(--gold-radiance)', fontWeight: 600 }}>
                    Chapter {activeModalChapter.number} of {totalChapters}
                  </span>
                  {isAuthenticated && (
                    bookCompletedList.includes(activeModalChapter.id) ? (
                      <span
                        style={{
                          fontSize: '0.7rem',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          background: 'rgba(94, 234, 212, 0.15)',
                          border: '1px solid rgba(94, 234, 212, 0.4)',
                          color: '#5eead4',
                          fontWeight: 600,
                        }}
                      >
                        Read
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: '0.7rem',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          background: 'rgba(245, 158, 11, 0.12)',
                          border: '1px solid rgba(245, 158, 11, 0.35)',
                          color: '#fcd34d',
                          fontWeight: 600,
                        }}
                      >
                        Remaining
                      </span>
                    )
                  )}
                </div>

                {/* Right: Actions (Font Scaler, Audio, Bookmark, Copy, Close) - TEXT ONLY */}
                <div className="library-modal-toolbar" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {/* Font Size Scaler */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(198, 164, 92, 0.25)',
                      borderRadius: '6px',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      onClick={() => setFontSizeScale((prev) => Math.max(0.85, prev - 0.1))}
                      style={{
                        padding: '0.3rem 0.55rem',
                        background: 'transparent',
                        border: 'none',
                        color: '#A9A092',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                      title="Smaller Text"
                    >
                      A−
                    </button>
                    <button
                      onClick={() => setFontSizeScale((prev) => Math.min(1.3, prev + 0.1))}
                      style={{
                        padding: '0.3rem 0.55rem',
                        background: 'transparent',
                        border: 'none',
                        color: '#A9A092',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        borderLeft: '1px solid rgba(198, 164, 92, 0.2)',
                      }}
                      title="Larger Text"
                    >
                      A+
                    </button>
                  </div>

                  {/* Audio Recite Shloka Toggle (Text Only) */}
                  <button
                    onClick={() => handleToggleRecitation(activeModalChapter)}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '6px',
                      background: isReciting ? 'rgba(198, 164, 92, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(198, 164, 92, 0.3)',
                      color: isReciting ? 'var(--gold-radiance)' : '#F3EBDD',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                    }}
                    title="Audio recitation of Sanskrit shloka"
                  >
                    {isReciting ? 'Stop' : 'Recite'}
                  </button>

                  {/* Bookmark / Mark Complete (Text Only) */}
                  <button
                    onClick={() => handleToggleCompleted(activeModalChapter.id)}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '6px',
                      background: isAuthenticated && bookCompletedList.includes(activeModalChapter.id)
                        ? 'rgba(94, 234, 212, 0.18)'
                        : 'rgba(255, 255, 255, 0.04)',
                      border: isAuthenticated && bookCompletedList.includes(activeModalChapter.id)
                        ? '1px solid rgba(94, 234, 212, 0.45)'
                        : '1px solid rgba(198, 164, 92, 0.3)',
                      color: isAuthenticated && bookCompletedList.includes(activeModalChapter.id) ? '#5eead4' : '#F3EBDD',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                    }}
                    title={isAuthenticated ? "Toggle completion status" : "Sign in to save progress"}
                  >
                    {isAuthenticated && bookCompletedList.includes(activeModalChapter.id) ? 'Completed' : 'Mark Read'}
                  </button>

                  {/* Copy Shloka Action (Text Only) */}
                  <button
                    onClick={() => handleCopyShloka(activeModalChapter)}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '6px',
                      background: copiedFeedback ? 'rgba(198, 164, 92, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(198, 164, 92, 0.3)',
                      color: copiedFeedback ? 'var(--gold-radiance)' : '#F3EBDD',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                    }}
                    title="Copy shloka and translation to clipboard"
                  >
                    {copiedFeedback ? 'Copied' : 'Copy'}
                  </button>

                  {/* Modal Close Button (Text Only) */}
                  <button
                    onClick={() => setActiveModalChapter(null)}
                    style={{
                      padding: '0.32rem 0.75rem',
                      borderRadius: '6px',
                      background: 'rgba(198, 164, 92, 0.15)',
                      border: '1px solid rgba(198, 164, 92, 0.45)',
                      color: 'var(--gold-radiance)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                    }}
                    title="Close (Press Escape)"
                  >
                    Close
                  </button>
                </div>
              </div>

              {/* Bottom Header Bar: Chapter Stepper Navigation (Text Only) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid rgba(198, 164, 92, 0.12)',
                  paddingTop: '0.45rem',
                  gap: '0.5rem',
                  flexWrap: 'nowrap',
                  width: '100%',
                }}
              >
                <button
                  onClick={handlePrevChapter}
                  disabled={currentChapterIdx <= 0}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    background: 'transparent',
                    border: 'none',
                    color: currentChapterIdx <= 0 ? 'rgba(154, 144, 120, 0.35)' : 'var(--gold-radiance)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: currentChapterIdx <= 0 ? 'not-allowed' : 'pointer',
                    padding: '0.25rem 0.5rem',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Prev
                </button>

                {/* Chapter Quick Jump Selector */}
                <select
                  value={activeModalChapter.id}
                  onChange={(e) => {
                    const ch = currentBook.chapters.find((c) => c.id === e.target.value);
                    if (ch) handleOpenChapter(ch);
                  }}
                  style={{
                    background: 'rgba(26, 22, 14, 0.95)',
                    border: '1px solid rgba(198, 164, 92, 0.3)',
                    color: '#F3EBDD',
                    fontSize: '0.82rem',
                    borderRadius: '6px',
                    padding: '0.3rem 0.65rem',
                    outline: 'none',
                    maxWidth: '380px',
                    minWidth: 0,
                    flex: '1 1 auto',
                  }}
                >
                  {currentBook.chapters.map((c) => (
                    <option key={c.id} value={c.id} style={{ background: '#120F0A', color: '#F3EBDD' }}>
                      Chapter {c.number}: {c.englishTitle}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleNextChapter}
                  disabled={currentChapterIdx >= currentBook.chapters.length - 1}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    background: 'transparent',
                    border: 'none',
                    color:
                      currentChapterIdx >= currentBook.chapters.length - 1
                        ? 'rgba(154, 144, 120, 0.35)'
                        : 'var(--gold-radiance)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: currentChapterIdx >= currentBook.chapters.length - 1 ? 'not-allowed' : 'pointer',
                    padding: '0.25rem 0.5rem',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Next
                </button>
              </div>
            </header>

            {/* ---------------------------------------------------------------
                MODAL SCROLLABLE CONTENT BODY (VERTICAL SCROLLING GUARANTEED)
                --------------------------------------------------------------- */}
            <div
              className="library-modal-body"
              style={{
                flex: '1 1 auto',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                overscrollBehaviorY: 'contain',
                padding: '2rem 2.25rem 3rem',
                fontSize: `${fontSizeScale}rem`,
                boxSizing: 'border-box',
              }}
            >
              {/* Chapter Main Title presentation */}
              <div style={{ marginBottom: '2rem' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--gold-sacred)',
                    fontWeight: 700,
                    marginBottom: '0.35rem',
                  }}
                >
                  CHAPTER {activeModalChapter.number} OF {currentBook.chapters.length} · {currentBook.title.toUpperCase()}
                </div>

                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.8rem, 3.2vw, 2.6rem)',
                    color: 'var(--gold-radiance)',
                    margin: '0 0 0.3rem',
                    fontWeight: 700,
                  }}
                >
                  {activeModalChapter.sanskritTitle}
                </h2>

                <div
                  style={{
                    fontSize: '1rem',
                    fontStyle: 'italic',
                    color: '#A9A092',
                    marginBottom: '0.75rem',
                  }}
                >
                  {activeModalChapter.transliteration}
                </div>

                <div
                  style={{
                    fontSize: '1.25rem',
                    color: '#F3EBDD',
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                    marginBottom: '1rem',
                  }}
                >
                  {activeModalChapter.englishTitle}
                </div>

                {/* Thematic Tags in Modal */}
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {activeModalChapter.tags.map((t) => (
                    <span
                      key={t}
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '4px',
                        background: 'rgba(198, 164, 92, 0.08)',
                        border: '1px solid rgba(198, 164, 92, 0.22)',
                        color: 'var(--gold-radiance)',
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Section 1: Key Shloka Sanskrit Card */}
              <div style={{ marginBottom: '2.25rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.75rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.78rem',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#A9A092',
                      fontWeight: 700,
                    }}
                  >
                    KEY SHLOKA (SANSKRIT & TRANSLITERATION)
                  </span>
                  <button
                    onClick={() => handleCopyShloka(activeModalChapter)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--gold-radiance)',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Copy Shloka
                  </button>
                </div>

                <div
                  className="library-shloka-box"
                  style={{
                    background: 'rgba(26, 22, 14, 0.85)',
                    border: '1px solid rgba(198, 164, 92, 0.25)',
                    borderRadius: '10px',
                    padding: '1.75rem',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  {activeModalChapter.keyShloka.speaker && (
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        color: '#A9A092',
                        fontSize: '1rem',
                        marginBottom: '0.65rem',
                        fontWeight: 600,
                      }}
                    >
                      {activeModalChapter.keyShloka.speaker}
                    </div>
                  )}

                  <div
                    className="library-shloka-sanskrit"
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.45rem',
                      lineHeight: 1.65,
                      color: 'var(--gold-radiance)',
                      whiteSpace: 'pre-line',
                      marginBottom: '0.9rem',
                    }}
                  >
                    {activeModalChapter.keyShloka.sanskrit}
                  </div>

                  <div
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '0.92rem',
                      fontStyle: 'italic',
                      color: '#d4ccb8',
                      whiteSpace: 'pre-line',
                      marginBottom: '1.25rem',
                    }}
                  >
                    {activeModalChapter.keyShloka.transliteration}
                  </div>

                  {/* Verbatim English Translation */}
                  <div
                    style={{
                      fontSize: '1.02rem',
                      lineHeight: 1.65,
                      color: '#F3EBDD',
                      borderTop: '1px solid rgba(198, 164, 92, 0.15)',
                      paddingTop: '1rem',
                      fontStyle: 'italic',
                    }}
                  >
                    &ldquo;{activeModalChapter.keyShloka.translation}&rdquo;
                  </div>

                  {/* Sandhi Word Breakdown Chips */}
                  {activeModalChapter.keyShloka.wordBreakdown && (
                    <div
                      style={{
                        marginTop: '1.25rem',
                        paddingTop: '1rem',
                        borderTop: '1px solid rgba(198, 164, 92, 0.12)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: '#A9A092',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          marginBottom: '0.5rem',
                        }}
                      >
                        Word-by-Word Sandhi Meaning:
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        {activeModalChapter.keyShloka.wordBreakdown.map((w, i) => (
                          <span
                            key={i}
                            style={{
                              fontSize: '0.8rem',
                              background: 'rgba(18, 16, 12, 0.8)',
                              padding: '0.3rem 0.6rem',
                              borderRadius: '4px',
                              border: '1px solid rgba(198, 164, 92, 0.2)',
                            }}
                          >
                            <strong style={{ color: 'var(--gold-radiance)' }}>{w.sanskrit}</strong>: {w.meaning}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 2: Core Lesson (Illuminated Golden Box) */}
              <div style={{ marginBottom: '2.25rem' }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#A9A092',
                    fontWeight: 700,
                    marginBottom: '0.65rem',
                  }}
                >
                  CORE SUTRA LESSON
                </div>

                <div
                  style={{
                    background: 'rgba(198, 164, 92, 0.08)',
                    border: '1px solid rgba(198, 164, 92, 0.35)',
                    borderLeft: '5px solid #C6A45C',
                    borderRadius: '8px',
                    padding: '1.4rem 1.6rem',
                    fontSize: '1.1rem',
                    fontStyle: 'italic',
                    lineHeight: 1.65,
                    color: 'var(--gold-radiance)',
                  }}
                >
                  {activeModalChapter.coreLesson}
                </div>
              </div>

              {/* Section 3: Modern Relevance / Connection */}
              <div style={{ marginBottom: '2.5rem' }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#A9A092',
                    fontWeight: 700,
                    marginBottom: '0.65rem',
                  }}
                >
                  CONTEMPORARY PSYCHOLOGICAL & LEADERSHIP CONNECTION
                </div>

                <p
                  style={{
                    fontSize: '1rem',
                    lineHeight: 1.7,
                    color: 'rgba(237, 232, 213, 0.9)',
                    margin: 0,
                  }}
                >
                  {activeModalChapter.modernConnection}
                </p>
              </div>

              {/* Section 4: Modal Bottom Action Bridge */}
              <div
                className="library-modal-bottom-actions"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderTop: '1px solid rgba(198, 164, 92, 0.18)',
                  paddingTop: '1.75rem',
                }}
              >
                <a
                  href={activeModalChapter.onlineReadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '0.7rem 1.3rem',
                    borderRadius: '6px',
                    background: 'transparent',
                    border: '1px solid rgba(94, 234, 212, 0.45)',
                    color: '#5eead4',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  Read Full Chapter Online ↗
                </a>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Link
                    href={`/wisdom?query=${encodeURIComponent(
                      `${currentBook.title} Chapter ${activeModalChapter.number}: ${activeModalChapter.englishTitle} - ${activeModalChapter.coreLesson}`
                    )}`}
                    className="btn-sacred"
                    style={{
                      padding: '0.7rem 1.4rem',
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    Ask Sage About This Shloka
                  </Link>

                  <Link
                    href="/quizzes"
                    className="btn-outline-sacred"
                    style={{
                      padding: '0.7rem 1.2rem',
                      fontSize: '0.88rem',
                      textDecoration: 'none',
                    }}
                  >
                    Take Quiz
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth prompt modal when guest tries to mark reading history */}
      {authPromptOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.82)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setAuthPromptOpen(false)}
        >
          <div
            className="library-auth-prompt-card"
            style={{
              background: 'linear-gradient(135deg, rgba(33, 29, 18, 0.98) 0%, rgba(18, 15, 10, 0.98) 100%)',
              border: '1px solid rgba(198, 164, 92, 0.45)',
              borderRadius: '16px',
              padding: '2.25rem',
              maxWidth: '460px',
              width: '100%',
              boxShadow: '0 12px 48px rgba(0, 0, 0, 0.8), 0 0 30px rgba(198, 164, 92, 0.2)',
              textAlign: 'center',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🪔</div>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.45rem',
                color: 'var(--gold-radiance)',
                margin: '0 0 0.5rem',
                fontWeight: 700,
              }}
            >
              Seeker Account Required
            </h3>
            <p
              style={{
                fontSize: '0.92rem',
                lineHeight: 1.6,
                color: 'rgba(237, 232, 213, 0.85)',
                marginBottom: '1.75rem',
              }}
            >
              Reading history and chapter completion belong specifically to your personal seeker profile so your progress is never lost or mixed with other learners. Please sign in to record your sadhana.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                href="/login"
                className="btn-sacred"
                style={{
                  padding: '0.65rem 1.4rem',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                Sign In Now
              </Link>
              <button
                onClick={() => setAuthPromptOpen(false)}
                className="btn-outline-sacred"
                style={{
                  padding: '0.65rem 1.25rem',
                  fontSize: '0.9rem',
                }}
              >
                Continue as Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
