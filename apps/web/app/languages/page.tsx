'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  SupportedLanguage,
  SUPPORTED_LANGUAGES_REGISTRY,
  VirtualKeyboardLayout,
  ManuscriptDTO,
  EtymologyEntryDTO,
  TranslationResultDTO,
  TranslateSourceLanguage,
  ImageOCRResultDTO,
} from '@ai-gurukul/types';
import { apiClient } from '../../lib/api';
import { trackActivity } from '../../lib/activity';

const CANONICAL_MANUSCRIPTS: ManuscriptDTO[] = [
  {
    id: 'manuscript-gita-2-47',
    slug: 'gita-2-47',
    title: 'Bhagavad Gita 2.47 – The Doctrine of Nishkama Karma',
    originalLanguage: 'sa',
    sourceScript: 'Devanagari',
    originalText: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration: 'karmaṇy-evādhikāras te mā phaleṣu kadācana |\nmā karma-phala-hetur bhūr mā te saṅgo \'stv akarmaṇi ||',
    canonicalSource: 'Bhagavad Gita',
    verseReference: 'Chapter 2, Verse 47',
    poeticMeter: 'Anushtubh (8 syllables per quarter)',
    authorOrRishi: 'Bhagavan Sri Krishna / Sage Vyasa',
    wordBreakdown: [
      { index: 1, word: 'कर्मणि', transliteration: 'karmaṇi', grammar: 'Locative singular of karman (neuter)', meaning: 'in action / in the performance of duty', dhatuRoot: 'कृ (kṛ)', rootMeaning: 'to act, to do' },
      { index: 2, word: 'एव', transliteration: 'eva', grammar: 'Indeclinable particle', meaning: 'only / alone / indeed' },
      { index: 3, word: 'अधिकारः', transliteration: 'adhikāraḥ', grammar: 'Nominative singular of adhikāra', meaning: 'right / jurisdiction / duty', dhatuRoot: 'अधि + कृ (kṛ)', rootMeaning: 'to preside over' },
      { index: 4, word: 'ते', transliteration: 'te', grammar: 'Genitive singular of yushmad', meaning: 'your / of you' },
      { index: 5, word: 'मा', transliteration: 'mā', grammar: 'Negative prohibitive particle', meaning: 'not / never' },
      { index: 6, word: 'फलेषु', transliteration: 'phaleṣu', grammar: 'Locative plural of phala', meaning: 'in the fruits / in results' },
      { index: 7, word: 'कदाचन', transliteration: 'kadācana', grammar: 'Indeclinable temporal adverb', meaning: 'at any time / ever' },
      { index: 8, word: 'कर्मफलहेतुः', transliteration: 'karma-phala-hetuḥ', grammar: 'Compound bahuvrihi, nominative singular', meaning: 'motivated by fruits of action', dhatuRoot: 'हि (hi) -> हेतु', rootMeaning: 'cause, instrument' },
      { index: 9, word: 'अकर्मणि', transliteration: 'akarmani', grammar: 'Locative singular of akarman', meaning: 'in inaction / sloth', dhatuRoot: 'अ + कृ (kṛ)', rootMeaning: 'non-action' },
    ],
    translations: {
      en: {
        targetLanguage: 'en',
        translation: 'You have a right only to perform your prescribed duty, but never to the fruits of action. Never consider yourself the cause of results, nor let your attachment be to inaction.',
        philosophicalCommentary: 'This verse is the bedrock of Karma Yoga. By dissociating self-worth from outcome anxiety, pure focus and moral equanimity are unlocked.',
      },
      hi: {
        targetLanguage: 'hi',
        translation: 'तुम्हारा अधिकार केवल कर्म करने में ही है, उसके फलों में कभी नहीं। इसलिए तुम कर्मों के फल का हेतु मत बनो और न ही तुम्हारी आसक्ति कर्म न करने में हो।',
        philosophicalCommentary: 'कर्मयोग का यह मूलमंत्र व्यक्ति को फल की चिंता से मुक्त कर वर्तमान क्षण में सर्वोत्तम निष्पादन की क्षमता प्रदान करता है।',
      },
      gu: {
        targetLanguage: 'gu',
        translation: 'તમારો અધિકાર ફક્ત કર્મ કરવામાં જ છે, તેના ફળમાં ક્યારેય નહીં. કર્મફળના કારણ ન બનો અને અકર્મ (કર્મ ન કરવું) માં તમારી આસક્તિ ન થાઓ.',
        philosophicalCommentary: 'નિષ્કામ કર્મનો આ પવિત્ર સંદેશ કર્તવ્યનિષ્ઠા અને માનસિક શાંતિનો અખૂટ માર્ગ બતાવે છે.',
      },
    },
  },
  {
    id: 'manuscript-tirukkural-1',
    slug: 'tirukkural-1',
    title: 'Tirukkural Couplet 1 – The Primordial Origin',
    originalLanguage: 'ta',
    sourceScript: 'Tamil',
    originalText: 'அகர முதல எழுத்தெல்லாம் ஆதி\nபகவன் முதற்றே உலகு.',
    transliteration: 'Akara mudhala ezhuthellām ādhi\nbhagavan mudhatrē ulagu.',
    canonicalSource: 'Tirukkural (Aṟattuppāl - Prologue)',
    verseReference: 'Kural 1',
    poeticMeter: 'Kural Venba (4 feet in first line, 3 in second)',
    authorOrRishi: 'Thiruvalluvar',
    wordBreakdown: [
      { index: 1, word: 'அகர', transliteration: 'Akara', grammar: 'Noun in genitive relationship', meaning: 'The letter "A" (அ)', dhatuRoot: 'அ', rootMeaning: 'primordial vowel' },
      { index: 2, word: 'முதல', transliteration: 'mudhala', grammar: 'Adverbial postposition', meaning: 'having as origin / first' },
      { index: 3, word: 'எழுத்தெல்லாம்', transliteration: 'ezhuthellām', grammar: 'Compound noun + all', meaning: 'all written sounds / letters' },
      { index: 4, word: 'ஆதி', transliteration: 'ādhi', grammar: 'Noun (Sanskrit loan cognate)', meaning: 'primordial / timeless origin' },
      { index: 5, word: 'பகவன்', transliteration: 'bhagavan', grammar: 'Noun masculine singular', meaning: 'Divine Supreme / Luminous Lord' },
      { index: 6, word: 'முதற்றே', transliteration: 'mudhatrē', grammar: 'Predicate with emphatic -e', meaning: 'has as its primary cause' },
      { index: 7, word: 'உலகு', transliteration: 'ulagu', grammar: 'Noun neuter', meaning: 'the cosmos / world' },
    ],
    translations: {
      en: {
        targetLanguage: 'en',
        translation: 'As the letter "A" is the first of all letters, so is the Primordial Divinity the origin of the cosmos.',
        philosophicalCommentary: 'Just as the vowel sound "A" breathes phonological life into all consonants, the supreme conscious principle animates all transient forms.',
      },
      hi: {
        targetLanguage: 'hi',
        translation: 'जैसे अक्षरों में "अ" पहला अक्षर है, वैसे ही सम्पूर्ण संसार का आदि कारण परम पिता परमात्मा है।',
        philosophicalCommentary: 'तिरुक्कुरल का यह प्रथम पद भाषा और ब्रह्मांड के तात्विक संबंध को उजागर करता है।',
      },
      gu: {
        targetLanguage: 'gu',
        translation: 'જેમ બધા અક્ષરોમાં "અ" પ્રથમ છે, તેમ સમગ્ર વિશ્વનો આદિ કારણ પરમાત્મા છે.',
        philosophicalCommentary: 'તિરુવલ્લુવરનું આ દિવ્ય સૂત્ર સમગ્ર સૃષ્ટિના મૂળભૂત ચૈતન્ય તરફ ધ્યાન દોરે છે.',
      },
    },
  },
  {
    id: 'manuscript-dhammapada-1',
    slug: 'dhammapada-1',
    title: 'Dhammapada Verse 1 – Mind Precedes All Phenomena',
    originalLanguage: 'pli',
    sourceScript: 'Devanagari / Romanized Pali',
    originalText: 'मनोपुब्बङ्गमा धम्मा मनोसेट्ठा मनोमया।\nमनसा चे पदुट્ઠेन भासति वा करोति वा।\nततो नं दुक्खमन्वेति चक्कं व वहतो पदं॥',
    transliteration: 'Manopubbaṅgamā dhammā manosēṭṭhā manōmayā |\nmanasā cē paduṭṭhēna bhāsati vā karōti vā |\ntatō naṁ dukkham anvēti cakkaṁ va vahato padaṁ ||',
    canonicalSource: 'Khuddaka Nikaya – Dhammapada',
    verseReference: 'Yamaka-vagga, Verse 1',
    poeticMeter: 'Anushtubh / Pathyavaktra',
    authorOrRishi: 'Gautama Buddha',
    wordBreakdown: [
      { index: 1, word: 'मनोपुब्बङ्गमा', transliteration: 'manopubbaṅgamā', grammar: 'Compound adjective, nom. plural', meaning: 'preceded by mind / mind-led', dhatuRoot: 'मनस् + गम् (gam)', rootMeaning: 'mind going before' },
      { index: 2, word: 'धम्मा', transliteration: 'dhammā', grammar: 'Nominative plural', meaning: 'mental states / psychological qualities', dhatuRoot: 'धृ (dhṛ)', rootMeaning: 'to bear, manifest' },
      { index: 3, word: 'मनोसेट्ठा', transliteration: 'manoseṭṭhā', grammar: 'Adjective nom. plural', meaning: 'having mind as their chief / sovereign' },
      { index: 4, word: 'मनोमया', transliteration: 'manomayā', grammar: 'Adjective with -maya', meaning: 'made of mind / mind-fashioned' },
      { index: 5, word: 'दुक्खम्', transliteration: 'dukkham', grammar: 'Noun neuter', meaning: 'suffering / psychological friction' },
    ],
    translations: {
      en: {
        targetLanguage: 'en',
        translation: 'Mind precedes all mental states; mind is their chief; they are mind-made. If someone speaks or acts with a corrupted mind, suffering follows them just as the cartwheel follows the hoof of the draft-ox.',
        philosophicalCommentary: 'The core Buddhist insight on psychological causality. Intentional consciousness (cetana) is the primary architect of human experience.',
      },
      hi: {
        targetLanguage: 'hi',
        translation: 'सभी धर्म (मानसिक अवस्थाएं) मन के आगे चलने वाले हैं, मन ही उनका स्वामी है। यदि कोई कलुषित मन से बोलता या करता है, तो दुःख उसके पीछे वैसे ही चलता है जैसे गाड़ी का पहिया बैल के पैरों के पीछे।',
        philosophicalCommentary: 'धम्मपद की यह वाणी चेतना की प्रधानता और कर्म के अटूट फल को स्पष्ट करती है।',
      },
      gu: {
        targetLanguage: 'gu',
        translation: 'બધી માનસિક વૃત્તિઓ મનની પાછળ ચાલે છે, મન જ તેનો સ્વામી છે. જો કોઈ દૂષિત મનથી બોલે કે વર્તે, તો દુઃખ તેની પાછળ એમ જ આવે છે જેમ બળદના પગ પાછળ પૈડું ચાલે છે.',
        philosophicalCommentary: 'બૌદ્ધ ધર્મનો આ સિદ્ધાંત નિર્મળ વિચાર અને આંતરિક શુદ્ધિનો મહિમા સમજાવે છે.',
      },
    },
  },
  {
    id: 'manuscript-narsinh-vaishnava',
    slug: 'vaishnava-jana-to',
    title: 'Vaishnava Jana To – The Saint of Compassion',
    originalLanguage: 'gu',
    sourceScript: 'Gujarati',
    originalText: 'વૈષ્ણવ જન તો તેને કહીયે જે પીડ પરાઈ જાણે રે,\nપરદુઃખે ઉપકાર કરે તોયે મન અભિમાન ન આણે રે.',
    transliteration: 'Vaiṣṇava jana tō tēnē kahīyē jē pīḍa parā\'ī jāṇē rē |\npara-duḥkhē upakāra karē tōyē mana abhimāna na āṇē rē ||',
    canonicalSource: 'Narsinh Mehta Padas (15th Century)',
    verseReference: 'Pada 1',
    poeticMeter: 'Deshi Bhajan / Matra Chhand',
    authorOrRishi: 'Narsinh Mehta (Adi Kavi of Gujarat)',
    wordBreakdown: [
      { index: 1, word: 'વૈષ્ણવ', transliteration: 'Vaishnava', grammar: 'Noun / Adjective', meaning: 'A true devotee of Vishnu / of the Divine' },
      { index: 2, word: 'જન', transliteration: 'jana', grammar: 'Noun singular', meaning: 'person / human being', dhatuRoot: 'जन् (jan)', rootMeaning: 'to be born, generate' },
      { index: 3, word: 'પીડ', transliteration: 'peed', grammar: 'Noun feminine', meaning: 'suffering / anguish / pain' },
      { index: 4, word: 'પરાઈ', transliteration: 'paraayi', grammar: 'Adjective feminine', meaning: 'of another / of fellow beings' },
      { index: 5, word: 'જાણે', transliteration: 'jaane', grammar: 'Verb present 3rd person', meaning: 'feels / experientially understands', dhatuRoot: 'ज्ञा (jñā)', rootMeaning: 'to know deeply' },
      { index: 6, word: 'અભિમાન', transliteration: 'abhimaana', grammar: 'Noun neuter', meaning: 'egotism / conceit', dhatuRoot: 'मान् (mān)', rootMeaning: 'to measure ego' },
    ],
    translations: {
      en: {
        targetLanguage: 'en',
        translation: 'Call that soul a true Vaishnava who empathizes with the pain of another; who serves those in sorrow yet never allows pride to taint their heart.',
        philosophicalCommentary: 'Narsinh Mehta defining spirituality through pure, selfless empathy and ego-transcendence rather than external ritual.',
      },
      hi: {
        targetLanguage: 'hi',
        translation: 'वैष्णव जन उसे कहिए जो दूसरों की पीड़ा को अपनी पीड़ा समझता है; जो दूसरों के दुख दूर करने पर भी अपने मन में तनिक भी अभिमान नहीं लाता।',
        philosophicalCommentary: 'नरसिंह मेहता का यह अमर भजन मानवता और निष्काम सेवा का अप्रतिम संदेश है।',
      },
      gu: {
        targetLanguage: 'gu',
        translation: 'સાચો વૈષ્ણવ તે છે જે બીજાની વેદના સમજે છે અને પરોપકાર કર્યા પછી પણ મનમાં અહંકાર નથી લાવતો.',
        philosophicalCommentary: 'ગુજરાતના આદિ કવિ નરસિંહ મહેતાનું આ પદ માનવતાનું સર્વોચ્ચ દર્શન રજૂ કરે છે.',
      },
    },
  },
  {
    id: 'manuscript-isha-upanishad-1',
    slug: 'isha-upanishad-1',
    title: 'Isha Upanishad 1 – Divine Omnipresence',
    originalLanguage: 'sa',
    sourceScript: 'Devanagari',
    originalText: 'ईशा वास्यमिदँ सर्वं यत्किञ्च जगत्यां जगत्।\nतेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम्॥',
    transliteration: 'īśā vāsyam idaṁ sarvaṁ yat kiñca jagatyāṁ jagat |\ntena tyaktena bhuñjīthā mā gṛdhaḥ kasya svid dhanam ||',
    canonicalSource: 'Shukla Yajurveda – Isha Upanishad',
    verseReference: 'Mantra 1',
    poeticMeter: 'Anushtubh',
    authorOrRishi: 'Vedic Seers / Yajnavalkya Lineage',
    wordBreakdown: [
      { index: 1, word: 'ईशा', transliteration: 'īśā', grammar: 'Instrumental singular of īś', meaning: 'by the supreme Lord', dhatuRoot: 'ईश् (īś)', rootMeaning: 'to pervade, govern' },
      { index: 2, word: 'वास्यम्', transliteration: 'vāsyam', grammar: 'Gerundive adjective', meaning: 'to be enveloped / covered', dhatuRoot: 'वस् (vas)', rootMeaning: 'to clothe, dwell in' },
      { index: 3, word: 'सर्वम्', transliteration: 'sarvam', grammar: 'Pronominal adjective', meaning: 'all / everything' },
      { index: 4, word: 'त्यक्तेन', transliteration: 'tyaktena', grammar: 'Instrumental past participle', meaning: 'through detachment / renunciation', dhatuRoot: 'त्यज् (tyaj)', rootMeaning: 'to relinquish' },
      { index: 5, word: 'भुञ्जीथाः', transliteration: 'bhuñjīthāḥ', grammar: 'Optative middle 2nd person', meaning: 'enjoy / protect yourself', dhatuRoot: 'भुज् (bhuj)', rootMeaning: 'to enjoy, nourish' },
    ],
    translations: {
      en: {
        targetLanguage: 'en',
        translation: 'All this, whatever moves in this moving world, is enveloped by the Lord. Enjoy it through renunciation; do not covet anyone’s wealth.',
        philosophicalCommentary: 'The foundation of integral ecology and Vedanta: experiencing nature with reverence rather than rapacious attachment.',
      },
      hi: {
        targetLanguage: 'hi',
        translation: 'इस गतिशील संसार में जो कुछ भी जड़-चेतन है, वह सब ईश्वर से व्याप्त है। उसका त्यागपूर्वक उपभोग करो, किसी के धन का लोभ मत करो।',
        philosophicalCommentary: 'ईशावास्योपनिषद का यह प्रथम मंत्र भौतिक और आध्यात्मिक जीवन के संतुलन का मार्ग प्रशस्त करता है।',
      },
      gu: {
        targetLanguage: 'gu',
        translation: 'આ સમગ્ર જગતમાં જે કંઈ છે તે સર્વ ઈશ્વરથી વ્યાપ્ત છે. તેનો ત્યાગભાવથી ઉપભોગ કરો, કોઈના ધનનો લોભ ન કરો.',
        philosophicalCommentary: 'ત્યાગપૂર્વક જીવન જીવવાનો આ ઉપનિષદિક ઉપદેશ શાશ્વત શાંતિ આપે છે.',
      },
    },
  },
];

const CANONICAL_ETYMOLOGIES: EtymologyEntryDTO[] = [
  {
    root: 'धृ (dhṛ)',
    rootDevanagari: 'धृञ् धारणे',
    rootIast: 'dhṛ',
    language: 'sa',
    rootMeaning: 'To hold, support, maintain, uphold, or sustain',
    linguisticFamily: 'Indo-European / Classical Sanskrit (Cognate with Latin firmus, English dur-able)',
    grammaticalAffixes: '+ मन् (man) -> धर्म (Dharma); + ति (ti) -> धरति (dharati)',
    derivedWords: ['धर्म (Dharma)', 'धरणी (Dharaṇī - Earth)', 'धारणा (Dhāraṇā - Concentration)', 'धारक (Dhāraka - Bearer)'],
    canonicalCitation: 'धारणाद् धर्म इत्याहुर्धर्मो धारयते प्रजाः (Mahabharata, Karna Parva 69.58)',
    philosophicalEvolution: 'From physical support to the cosmic moral substrate (Ṛta) upholding society, duty, and truth.',
  },
  {
    root: 'कृ (kṛ)',
    rootDevanagari: 'डुकृञ् करणे',
    rootIast: 'kṛ',
    language: 'sa',
    rootMeaning: 'To do, enact, perform, create, cause',
    linguisticFamily: 'Indo-European (Cognate with Latin creare, English create)',
    grammaticalAffixes: '+ मन् (man) -> कर्मन् (Karman); + ता (tā) -> कर्ता (Kartā); + य (ya) -> कार्य (Kārya)',
    derivedWords: ['कर्म (Karma)', 'कर्ता (Kartā - Agent)', 'क्रिया (Kriyā - Action)', 'कारण (Kāraṇa - Cause)'],
    canonicalCitation: 'गहना कर्मणो गतिः (Bhagavad Gita 4.17)',
    philosophicalEvolution: 'From sacrificial Vedic rites to the inexorable cosmic causal law of rebirth, and finally to selfless action.',
  },
  {
    root: 'ज्ञा (jñā)',
    rootDevanagari: 'ज्ञा अवबोधने',
    rootIast: 'jñā',
    language: 'sa',
    rootMeaning: 'To know, experience directly, apprehend with luminous clarity',
    linguisticFamily: 'Indo-European (Cognate with Greek gnosis, Latin cognoscere, English know)',
    grammaticalAffixes: '+ ल्युट् (lyuṭ / ana) -> ज्ञान (Jñāna); + तृ (tṛ) -> ज्ञाता (Jñātā)',
    derivedWords: ['ज्ञान (Jñāna - Wisdom)', 'जिज्ञासा (Jijñāsā - Desire to know)', 'विज्ञानी (Vijñānī - Knower)'],
    canonicalCitation: 'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते (Bhagavad Gita 4.38)',
    philosophicalEvolution: 'Contrast between discursive intellectual knowing (Apara Vidya) and direct unmediated spiritual realization (Para Vidya).',
  },
  {
    root: 'युज् (yuj)',
    rootDevanagari: 'युज् समाधौ / युजिरँ योगे',
    rootIast: 'yuj',
    language: 'sa',
    rootMeaning: 'To yoke, unite, integrate, bind, concentrate',
    linguisticFamily: 'Indo-European (Cognate with Latin iungere, English yoke/junction)',
    grammaticalAffixes: '+ घञ् (ghañ) -> योग (Yoga); + त (ta) -> युक्त (Yukta)',
    derivedWords: ['योग (Yoga)', 'योगी (Yogī)', 'युक्त (Yukta - Disciplined)', 'संयोग (Saṁyoga - Union)'],
    canonicalCitation: 'योगश्चित्तवृत्तिनिरोधः (Patanjali Yoga Sutra 1.2)',
    philosophicalEvolution: 'From yoking war chariots to stilling psychological fluctuations and realizing meditative unity.',
  },
  {
    root: 'चित् (cit)',
    rootDevanagari: 'चिती स्मृतौ / चेतने',
    rootIast: 'cit',
    language: 'sa',
    rootMeaning: 'To perceive, reflect, observe, be conscious of',
    linguisticFamily: 'Indo-Aryan (Classical Sanskrit)',
    grammaticalAffixes: '+ क्तिन् (ktin) -> चित्ति (Citti); + क्त (kta) -> चित्त (Citta); + णिच् -> चेतना (Cetanā)',
    derivedWords: ['चित्त (Citta - Mind-field)', 'चैतन्य (Caitanya - Pure Consciousness)', 'चेतना (Cetanā - Awareness)'],
    canonicalCitation: 'सच्चिदानन्दविग्रह (Sat-Cit-Ananda: Existence, Consciousness, Bliss)',
    philosophicalEvolution: 'The witnessing awareness (Sakshi) that illuminates transient sensory thoughts without being altered by them.',
  },
  {
    root: 'અહંકાર (Ahaṁkāra)',
    rootDevanagari: 'અસ્ (as) -> અસ્તિત્વ',
    rootIast: 'ahaṁ-kāra',
    language: 'gu',
    rootMeaning: 'The "I-maker" / Egoic self-identification',
    linguisticFamily: 'Indo-Aryan (Old Gujarati / Apabhramsha)',
    grammaticalAffixes: 'અહમ્ (aham - I) + કાર (kāra - maker)',
    derivedWords: ['અહંકાર (Ahamkara)', 'આત્મભાવ (Atmabhava)', 'નિરહંકાર (Nirahamkara)'],
    canonicalCitation: 'મન અભિમાન ન આણે રે (Narsinh Mehta)',
    philosophicalEvolution: 'The shift from defensive egotism to universal humility and recognition of divine presence in all.',
  },
  {
    root: 'அறம் (Aṟam)',
    rootDevanagari: 'அறு (aṟu) -> அறுத்தல்',
    rootIast: 'aṟam',
    language: 'ta',
    rootMeaning: 'To cut through wrong, sever delusion, establish moral boundary',
    linguisticFamily: 'Dravidian (Classical Tamil Sangam)',
    grammaticalAffixes: '+ அம் (am) -> அறம் (Aṟam - Virtue / Natural Law)',
    derivedWords: ['அறம் (Aṟam - Virtue)', 'அறநெறி (Aṟaneṟi - Path of Dharma)', 'அறவோன் (Aṟavōn - Sage)'],
    canonicalCitation: 'அறத்தினூஉங்கு ஆக்கமும் இல்லை (Tirukkural 32)',
    philosophicalEvolution: 'The supreme ethical standard of Tamil civilization: universal compassion, integrity, and social duty.',
  },
  {
    root: 'धम्म (Dhamma)',
    rootDevanagari: 'धम्म (Pali)',
    rootIast: 'dhamma',
    language: 'pli',
    rootMeaning: 'Pali cognate of Dharma; cosmic truth, phenomena, the Buddha’s teaching',
    linguisticFamily: 'Middle Indo-Aryan (Prakrit / Magadhi)',
    grammaticalAffixes: 'Stem dhamma + nominative case inflection',
    derivedWords: ['धम्मपद (Dhammapada)', 'धम्मचक्क (Dhammacakka)', 'अभिधम्म (Abhidhamma)'],
    canonicalCitation: 'धम्मो हवे रक्खति धम्मचारिं (Dhamma protects the one who lives in truth)',
    philosophicalEvolution: 'Specifically designates the Four Noble Truths, intentional causality, and the path to Nibbāna.',
  },
];

const OCR_SAMPLE_PRESETS = [
  {
    id: 'gita-2-47',
    title: 'Bhagavad Gita 2.47',
    sourceLang: 'sa' as TranslateSourceLanguage,
    label: 'Gita 2.47 (Nishkama Karma)',
    text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    manuscriptSlug: 'gita-2-47',
  },
  {
    id: 'gayatri-mantra',
    title: 'Rigveda 3.62.10',
    sourceLang: 'sa' as TranslateSourceLanguage,
    label: 'Gayatri Mantra (Rigveda)',
    text: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    manuscriptSlug: 'gayatri-mantra',
  },
  {
    id: 'tirukkural-1',
    title: 'Tirukkural 1',
    sourceLang: 'ta' as TranslateSourceLanguage,
    label: 'Tirukkural 1 (Origin of Cosmos)',
    text: 'அகர முதல எழுத்தெல்லாம் ஆதி\nபகவன் முதற்றே உலகு.',
    manuscriptSlug: 'tirukkural-1',
  },
  {
    id: 'dhammapada-1',
    title: 'Dhammapada 1',
    sourceLang: 'pli' as TranslateSourceLanguage,
    label: 'Dhammapada 1 (Pali)',
    text: 'मनोपुब्बङ्गमा धम्मा मनोसेट्ठा मनोमया।\nमनसा चे पदुट્ઠेन भासति वा करोति वा॥',
    manuscriptSlug: 'dhammapada-1',
  },
];

function generateSampleManuscriptDataUrl(text: string, title: string): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') return '';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Dark parchment background with gradient
    const grad = ctx.createLinearGradient(0, 0, 900, 420);
    grad.addColorStop(0, '#15120c');
    grad.addColorStop(0.5, '#1d1710');
    grad.addColorStop(1, '#15120c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 420);

    // Gold ornamental double border
    ctx.strokeStyle = '#C6A45C';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 864, 384);
    ctx.strokeStyle = 'rgba(198, 164, 92, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(26, 26, 848, 368);

    // Header badge
    ctx.fillStyle = '#C4A052';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SACRED MANUSCRIPT INSCRIPTION • ' + title.toUpperCase(), 450, 72);

    // Decorative divider line
    ctx.strokeStyle = 'rgba(198, 164, 92, 0.4)';
    ctx.beginPath();
    ctx.moveTo(250, 95);
    ctx.lineTo(650, 95);
    ctx.stroke();

    // Sacred Inscription text
    ctx.fillStyle = '#F5E6C8';
    ctx.font = 'bold 28px Georgia, serif';
    const lines = text.split('\n');
    const startY = lines.length === 1 ? 230 : 190;
    lines.forEach((line, idx) => {
      ctx.fillText(line, 450, startY + idx * 62);
    });

    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

export default function LanguagesPage() {
  const [activeLang, setActiveLang] = useState<SupportedLanguage>('sa');
  const [activeTab, setActiveTab] = useState<'keyboard' | 'translator'>('keyboard');

  // Virtual Keyboard state
  const [keyboardScript, setKeyboardScript] = useState<'sa' | 'gu'>('sa');
  const [isShifted, setIsShifted] = useState<boolean>(false);
  const [typedText, setTypedText] = useState<string>('');
  const keyboardInputRef = useRef<HTMLTextAreaElement>(null);
  const translatorInputRef = useRef<HTMLTextAreaElement>(null);

  // In-place Keyboard translation state
  const [keyboardTargetLang, setKeyboardTargetLang] = useState<SupportedLanguage>('en');
  const [keyboardTransResult, setKeyboardTransResult] = useState<TranslationResultDTO | null>(null);
  const [keyboardTransLoading, setKeyboardTransLoading] = useState<boolean>(false);
  const [keyboardTransError, setKeyboardTransError] = useState<string>('');

  // Manuscript Workbench state
  const [selectedManuscriptSlug, setSelectedManuscriptSlug] = useState<string>('gita-2-47');
  const [translationTargetLang, setTranslationTargetLang] = useState<'en' | 'hi' | 'gu'>('en');

  // Multi-tradition Translator Tool state
  const [translateMode, setTranslateMode] = useState<'text' | 'image'>('text');
  const [transSourceLang, setTransSourceLang] = useState<TranslateSourceLanguage>('auto');
  const [transTargetLang, setTransTargetLang] = useState<SupportedLanguage>('en');
  const [transInputText, setTransInputText] = useState<string>('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन');
  const [transResult, setTransResult] = useState<TranslationResultDTO | null>(null);
  const [transLoading, setTransLoading] = useState<boolean>(false);
  const [transError, setTransError] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Image & Manuscript OCR Translation state
  const [ocrImageFile, setOcrImageFile] = useState<File | null>(null);
  const [ocrImagePreview, setOcrImagePreview] = useState<string | null>(null);
  const [ocrImageBase64, setOcrImageBase64] = useState<string | null>(null);
  const [ocrImageMime, setOcrImageMime] = useState<string>('image/png');
  const [ocrSourceLang, setOcrSourceLang] = useState<TranslateSourceLanguage>('auto');
  const [ocrTargetLang, setOcrTargetLang] = useState<SupportedLanguage>('en');
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);
  const [ocrResult, setOcrResult] = useState<ImageOCRResultDTO | null>(null);
  const [ocrError, setOcrError] = useState<string>('');
  const [selectedOcrPreset, setSelectedOcrPreset] = useState<string | null>(null);

  // Etymology state
  const [etymologySearch, setEtymologySearch] = useState<string>('');
  const [selectedEtymology, setSelectedEtymology] = useState<EtymologyEntryDTO>(CANONICAL_ETYMOLOGIES[0]);

  // Virtual Keyboards definitions
  const devanagariRows = [
    [
      { normal: '१', shifted: 'ॐ' },
      { normal: '२', shifted: 'ऽ' },
      { normal: '३', shifted: '॑' },
      { normal: '४', shifted: '॒' },
      { normal: '५', shifted: '!' },
      { normal: '६', shifted: '॥' },
      { normal: '७', shifted: '।' },
      { normal: '८', shifted: '(' },
      { normal: '९', shifted: ')' },
      { normal: '०', shifted: '%' },
      { normal: '।', shifted: '॥' },
    ],
    [
      { normal: 'अ', shifted: 'ा' },
      { normal: 'आ', shifted: 'ि' },
      { normal: 'इ', shifted: 'ी' },
      { normal: 'ई', shifted: 'ु' },
      { normal: 'उ', shifted: 'ू' },
      { normal: 'ऊ', shifted: 'ृ' },
      { normal: 'ऋ', shifted: 'ॄ' },
      { normal: 'ए', shifted: 'े' },
      { normal: 'ऐ', shifted: 'ै' },
      { normal: 'ओ', shifted: 'ो' },
      { normal: 'औ', shifted: 'ौ' },
      { normal: 'अं', shifted: 'ं' },
      { normal: 'अः', shifted: 'ः' },
    ],
    [
      { normal: 'क', shifted: 'क्ष' },
      { normal: 'ख', shifted: 'ख्' },
      { normal: 'ग', shifted: 'ग्' },
      { normal: 'घ', shifted: 'घ्' },
      { normal: 'ङ', shifted: 'ङ्' },
      { normal: 'च', shifted: 'च्' },
      { normal: 'छ', shifted: 'छ्' },
      { normal: 'ज', shifted: 'ज्ञ' },
      { normal: 'झ', shifted: 'झ्' },
      { normal: 'ञ', shifted: 'ञ्' },
      { normal: '्', shifted: '्' },
    ],
    [
      { normal: 'ट', shifted: 'ट्' },
      { normal: 'ठ', shifted: 'ठ्' },
      { normal: 'ड', shifted: 'ड्' },
      { normal: 'ढ', shifted: 'ढ्' },
      { normal: 'ण', shifted: 'ण्' },
      { normal: 'त', shifted: 'त्र' },
      { normal: 'थ', shifted: 'थ्' },
      { normal: 'द', shifted: 'द्' },
      { normal: 'ध', shifted: 'ध्' },
      { normal: 'न', shifted: 'न्' },
    ],
    [
      { normal: 'प', shifted: 'प्' },
      { normal: 'फ', shifted: 'फ्' },
      { normal: 'ब', shifted: 'ब्' },
      { normal: 'भ', shifted: 'भ्' },
      { normal: 'म', shifted: 'म्' },
      { normal: 'य', shifted: 'य्' },
      { normal: 'र', shifted: 'र्' },
      { normal: 'ल', shifted: 'ल्' },
      { normal: 'व', shifted: 'व्' },
      { normal: 'श', shifted: 'श्र' },
      { normal: 'ष', shifted: 'ष्' },
      { normal: 'स', shifted: 'स्' },
      { normal: 'ह', shifted: 'ह्' },
    ],
  ];

  const gujaratiRows = [
    [
      { normal: '૧', shifted: 'ૐ' },
      { normal: '૨', shifted: 'ઽ' },
      { normal: '૩', shifted: '!' },
      { normal: '૪', shifted: '@' },
      { normal: '૫', shifted: '#' },
      { normal: '૬', shifted: '॥' },
      { normal: '૭', shifted: '।' },
      { normal: '૮', shifted: '(' },
      { normal: '૯', shifted: ')' },
      { normal: '૦', shifted: '%' },
      { normal: '।', shifted: '॥' },
    ],
    [
      { normal: 'અ', shifted: 'ા' },
      { normal: 'આ', shifted: 'િ' },
      { normal: 'ઇ', shifted: 'ી' },
      { normal: 'ઈ', shifted: 'ુ' },
      { normal: 'ઉ', shifted: 'ૂ' },
      { normal: 'ઊ', shifted: 'ૃ' },
      { normal: 'ઋ', shifted: 'ૄ' },
      { normal: 'એ', shifted: 'ે' },
      { normal: 'ઐ', shifted: 'ૈ' },
      { normal: 'ઓ', shifted: 'ો' },
      { normal: 'ઔ', shifted: 'ૌ' },
      { normal: 'અં', shifted: 'ં' },
      { normal: 'અઃ', shifted: 'ઃ' },
    ],
    [
      { normal: 'ક', shifted: 'ક્ષ' },
      { normal: 'ખ', shifted: 'ખ્' },
      { normal: 'ગ', shifted: 'ગ્' },
      { normal: 'ઘ', shifted: 'ઘ્' },
      { normal: 'ઙ', shifted: 'ઙ્' },
      { normal: 'ચ', shifted: 'ચ્' },
      { normal: 'છ', shifted: 'છ્' },
      { normal: 'જ', shifted: 'જ્ઞ' },
      { normal: 'ઝ', shifted: 'ઝ્' },
      { normal: 'ઞ', shifted: 'ઞ્' },
      { normal: '્', shifted: '્' },
    ],
    [
      { normal: 'ટ', shifted: 'ટ્' },
      { normal: 'ઠ', shifted: 'ઠ્' },
      { normal: 'ડ', shifted: 'ડ્' },
      { normal: 'ઢ', shifted: 'ઢ્' },
      { normal: 'ણ', shifted: 'ણ્' },
      { normal: 'ત', shifted: 'ત્ર' },
      { normal: 'થ', shifted: 'થ્' },
      { normal: 'દ', shifted: 'દ્' },
      { normal: 'ધ', shifted: 'ધ્' },
      { normal: 'ન', shifted: 'ન્' },
    ],
    [
      { normal: 'પ', shifted: 'પ્' },
      { normal: 'ફ', shifted: 'ફ્' },
      { normal: 'બ', shifted: 'બ્' },
      { normal: 'ભ', shifted: 'ભ્' },
      { normal: 'મ', shifted: 'મ્' },
      { normal: 'ય', shifted: 'ય્' },
      { normal: 'ર', shifted: 'ર્' },
      { normal: 'લ', shifted: 'લ્' },
      { normal: 'વ', shifted: 'વ્' },
      { normal: 'શ', shifted: 'શ્ર' },
      { normal: 'ષ', shifted: 'ષ્' },
      { normal: 'સ', shifted: 'સ્' },
      { normal: 'હ', shifted: 'હ્' },
      { normal: 'ળ', shifted: 'ળ્' },
    ],
  ];

  // Matra combination handler supporting cursor position & selection WITHOUT layout/scroll jumping
  function handleKeyPress(char: string) {
    const textarea = keyboardInputRef.current;
    const currentScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const currentScrollX = typeof window !== 'undefined' ? window.scrollX : 0;
    const isTouch = typeof window !== 'undefined' && ('ontouchstart' in window || (navigator && navigator.maxTouchPoints > 0));

    if (textarea) {
      const start = textarea.selectionStart ?? typedText.length;
      const end = textarea.selectionEnd ?? typedText.length;
      const before = typedText.slice(0, start);
      const after = typedText.slice(end);

      const isMatra = /^[\u093E-\u094F\u0951-\u0954\u0902\u0903\u0A82\u0A83\u0ABE-\u0ACF]$/.test(char);
      if (isMatra && before.length > 0) {
        const lastChar = before.slice(-1);
        // If last character is halant (virama), replace with matra
        if (lastChar === '\u094D' || lastChar === '\u0ACD') {
          const updatedBefore = before.slice(0, -1);
          const newText = updatedBefore + char + after;
          setTypedText(newText);
          const newPos = updatedBefore.length + char.length;
          setTimeout(() => {
            try {
              if (!isTouch) {
                textarea.focus({ preventScroll: true });
              }
              textarea.setSelectionRange(newPos, newPos);
            } catch {}
            if (typeof window !== 'undefined' && window.scrollY !== currentScrollY) {
              window.scrollTo(currentScrollX, currentScrollY);
            }
          }, 0);
          return;
        }
      }

      const newText = before + char + after;
      setTypedText(newText);
      const newPos = start + char.length;
      setTimeout(() => {
        try {
          if (!isTouch) {
            textarea.focus({ preventScroll: true });
          }
          textarea.setSelectionRange(newPos, newPos);
        } catch {}
        if (typeof window !== 'undefined' && window.scrollY !== currentScrollY) {
          window.scrollTo(currentScrollX, currentScrollY);
        }
      }, 0);
    } else {
      setTypedText((prev) => {
        if (!prev) return char;
        const isMatra = /^[\u093E-\u094F\u0951-\u0954\u0902\u0903\u0A82\u0A83\u0ABE-\u0ACF]$/.test(char);
        if (isMatra) {
          const lastChar = prev.slice(-1);
          if (lastChar === '\u094D' || lastChar === '\u0ACD') {
            return prev.slice(0, -1) + char;
          }
        }
        return prev + char;
      });
    }
  }

  function handleBackspace() {
    const textarea = keyboardInputRef.current;
    const currentScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const currentScrollX = typeof window !== 'undefined' ? window.scrollX : 0;
    const isTouch = typeof window !== 'undefined' && ('ontouchstart' in window || (navigator && navigator.maxTouchPoints > 0));

    if (textarea) {
      const start = textarea.selectionStart ?? typedText.length;
      const end = textarea.selectionEnd ?? typedText.length;
      if (start !== end) {
        const newText = typedText.slice(0, start) + typedText.slice(end);
        setTypedText(newText);
        setTimeout(() => {
          try {
            if (!isTouch) {
              textarea.focus({ preventScroll: true });
            }
            textarea.setSelectionRange(start, start);
          } catch {}
          if (typeof window !== 'undefined' && window.scrollY !== currentScrollY) {
            window.scrollTo(currentScrollX, currentScrollY);
          }
        }, 0);
        return;
      }
      if (start > 0) {
        const newText = typedText.slice(0, start - 1) + typedText.slice(start);
        setTypedText(newText);
        const newPos = start - 1;
        setTimeout(() => {
          try {
            if (!isTouch) {
              textarea.focus({ preventScroll: true });
            }
            textarea.setSelectionRange(newPos, newPos);
          } catch {}
          if (typeof window !== 'undefined' && window.scrollY !== currentScrollY) {
            window.scrollTo(currentScrollX, currentScrollY);
          }
        }, 0);
        return;
      }
    } else {
      setTypedText((prev) => prev.slice(0, -1));
    }
  }

  function handleSpace() {
    handleKeyPress(' ');
  }

  function handleClear() {
    setTypedText('');
    setKeyboardTransResult(null);
    setKeyboardTransError('');
  }

  async function handleKeyboardTranslate() {
    if (!typedText.trim()) return;
    setKeyboardTransLoading(true);
    setKeyboardTransError('');
    try {
      const res = await apiClient<TranslationResultDTO>('/languages/translate', {
        method: 'POST',
        body: JSON.stringify({
          sourceLanguage: keyboardScript,
          targetLanguage: keyboardTargetLang,
          text: typedText.trim(),
        }),
      });
      if (res.success && res.data) {
        setKeyboardTransResult(res.data);
      } else {
        setKeyboardTransError(res.error?.message || 'Translation failed');
      }
    } catch {
      setKeyboardTransError('Network error during translation');
    } finally {
      setKeyboardTransLoading(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(typedText);
    setCopiedKey('virtual-keyboard');
    setTimeout(() => setCopiedKey(null), 2000);
  }

  function copyToClipboard(text: string, key: string) {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((k) => (k === key ? null : k));
    }, 2000);
  }

  function handleSwapLanguages() {
    if (transSourceLang === 'auto') return;
    const oldSource = transSourceLang;
    setTransSourceLang(transTargetLang);
    setTransTargetLang(oldSource);
    if (transResult?.translatedText) {
      setTransInputText(transResult.translatedText);
      setTransResult(null);
    }
  }

  async function handleExecuteTranslation() {
    if (!transInputText.trim()) return;
    setTransLoading(true);
    setTransError('');
    try {
      const res = await apiClient<TranslationResultDTO>('/languages/translate', {
        method: 'POST',
        body: JSON.stringify({
          sourceLanguage: transSourceLang,
          targetLanguage: transTargetLang,
          text: transInputText.trim(),
        }),
      });
      if (res.success && res.data) {
        setTransResult(res.data);
        trackActivity({
          eventType: 'translation_used',
          feature: 'translation',
          entityTitle: `${transSourceLang} -> ${transTargetLang}`,
          metadata: {
            sourceLanguage: transSourceLang,
            targetLanguage: transTargetLang,
            mode: 'translate',
          },
        });
      } else {
        setTransError(res.error?.message || 'Translation failed');
      }
    } catch {
      setTransError('Network error during translation');
    } finally {
      setTransLoading(false);
    }
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setOcrError('');
    setSelectedOcrPreset(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setOcrError('File size exceeds 8MB limit. Please upload an image smaller than 8MB.');
      return;
    }

    const validMimes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validMimes.includes(file.type)) {
      setOcrError('Unsupported image format. Please upload a PNG, JPG, or WebP image.');
      return;
    }

    setOcrImageFile(file);
    setOcrImageMime(file.type);
    setOcrResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setOcrImagePreview(result);
      setOcrImageBase64(result);
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveImage() {
    setOcrImageFile(null);
    setOcrImagePreview(null);
    setOcrImageBase64(null);
    setOcrResult(null);
    setOcrError('');
    setSelectedOcrPreset(null);
  }

  function handleSelectSamplePreset(preset: typeof OCR_SAMPLE_PRESETS[0]) {
    setOcrError('');
    setSelectedOcrPreset(preset.id);
    const dataUrl = generateSampleManuscriptDataUrl(preset.text, preset.title);
    if (!dataUrl) return;
    setOcrImagePreview(dataUrl);
    setOcrImageBase64(dataUrl);
    setOcrImageMime('image/png');
    setOcrImageFile(null);
    setOcrResult(null);
    setOcrSourceLang(preset.sourceLang);
  }

  async function handleExecuteImageOCR() {
    if (!ocrImageBase64) {
      setOcrError('Please upload an image or choose a sample manuscript');
      return;
    }

    setOcrLoading(true);
    setOcrError('');
    try {
      const res = await apiClient<ImageOCRResultDTO>('/languages/ocr-translate', {
        method: 'POST',
        body: JSON.stringify({
          imageBase64: ocrImageBase64,
          mimeType: ocrImageMime,
          sourceLanguage: ocrSourceLang,
          targetLanguage: ocrTargetLang,
        }),
      });

      if (res.success && res.data) {
        setOcrResult(res.data);
      } else {
        // Fallback for preset samples if API OCR could not recognize script
        if (selectedOcrPreset) {
          const matchedPreset = OCR_SAMPLE_PRESETS.find((p) => p.id === selectedOcrPreset);
          const matchedM = CANONICAL_MANUSCRIPTS.find((m) => m.slug === matchedPreset?.manuscriptSlug);
          if (matchedM && matchedM.translations[ocrTargetLang]) {
            const trans = matchedM.translations[ocrTargetLang];
            setOcrResult({
              extractedText: matchedM.originalText,
              detectedLanguage: matchedM.originalLanguage,
              confidence: 0.98,
              isReadable: true,
              ocrProvider: 'Vedic Manuscript Engine',
              translatedText: trans?.translation,
              transliteration: matchedM.transliteration,
              etymologyNotes: trans?.philosophicalCommentary,
              translation: {
                sourceLanguage: matchedM.originalLanguage,
                targetLanguage: ocrTargetLang,
                sourceText: matchedM.originalText,
                translatedText: trans?.translation || '',
                transliteration: matchedM.transliteration,
                confidence: 0.98,
                method: 'canonical_cache',
                breakdown: matchedM.wordBreakdown,
                etymologyNotes: trans?.philosophicalCommentary,
              },
            });
            return;
          }
        }
        setOcrError(res.error?.message || 'Failed to extract or translate manuscript image');
      }
    } catch {
      if (selectedOcrPreset) {
        const matchedPreset = OCR_SAMPLE_PRESETS.find((p) => p.id === selectedOcrPreset);
        const matchedM = CANONICAL_MANUSCRIPTS.find((m) => m.slug === matchedPreset?.manuscriptSlug);
        if (matchedM && matchedM.translations[ocrTargetLang]) {
          const trans = matchedM.translations[ocrTargetLang];
          setOcrResult({
            extractedText: matchedM.originalText,
            detectedLanguage: matchedM.originalLanguage,
            confidence: 0.98,
            isReadable: true,
            ocrProvider: 'Vedic Manuscript Engine',
            translatedText: trans?.translation,
            transliteration: matchedM.transliteration,
            etymologyNotes: trans?.philosophicalCommentary,
            translation: {
              sourceLanguage: matchedM.originalLanguage,
              targetLanguage: ocrTargetLang,
              sourceText: matchedM.originalText,
              translatedText: trans?.translation || '',
              transliteration: matchedM.transliteration,
              confidence: 0.98,
              method: 'canonical_cache',
              breakdown: matchedM.wordBreakdown,
              etymologyNotes: trans?.philosophicalCommentary,
            },
          });
          return;
        }
      }
      setOcrError('Network error while processing manuscript image');
    } finally {
      setOcrLoading(false);
    }
  }

  const activeManuscript = CANONICAL_MANUSCRIPTS.find((m) => m.slug === selectedManuscriptSlug) || CANONICAL_MANUSCRIPTS[0];

  const filteredEtymologies = CANONICAL_ETYMOLOGIES.filter((e) => {
    if (!etymologySearch) return true;
    const q = etymologySearch.toLowerCase();
    return (
      e.root.toLowerCase().includes(q) ||
      e.rootMeaning.toLowerCase().includes(q) ||
      e.derivedWords.some((w) => w.toLowerCase().includes(q))
    );
  });

  return (
    <div className="translation-page-container" style={{ minHeight: '100vh', background: 'transparent', color: 'var(--text-vellum)' }}>
      <div className="temple-container" style={{ maxWidth: '1240px', margin: '0 auto' }}>

        {/* Quick Navigation Breadcrumb */}
        <div style={{ marginBottom: '1rem' }}>
          <Link
            href="/"
            aria-label="Back"
            title="Back"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: 'var(--text-dust)',
              fontSize: '1.1rem',
              lineHeight: 1,
              textDecoration: 'none',
              padding: '0.28rem 0.55rem',
              borderRadius: '6px',
              background: 'var(--surface-glass)',
              backdropFilter: 'blur(10px)',
              border: '1px solid var(--border-subtle)',
              transition: 'all 0.2s ease',
            }}
          >
            <span aria-hidden="true">←</span>
          </Link>
        </div>

        {/* Header Banner */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h1
            className="translation-title"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(1.6rem, 3.2vw, 2.25rem)',
              fontWeight: 700,
              color: 'var(--gold-radiance)',
              letterSpacing: '0.03em',
              marginBottom: '0.45rem',
              lineHeight: 1.25,
              textShadow: 'var(--text-shadow-hero)',
            }}
          >
            Languages &amp; Translation
          </h1>
          <p
            className="translation-subtitle"
            style={{
              color: 'var(--text-vellum)',
              fontWeight: 500,
              maxWidth: '780px',
              margin: '0 auto',
              lineHeight: 1.6,
              textShadow: 'var(--text-shadow-hero)',
            }}
          >
            Access authentic sacred literature across Sanskrit, Hindi, Gujarati, Tamil, and Pali. Type with high-precision virtual keyboards, explore word-by-word anatomical verse breakdowns, and trace primordial Dhatu roots.
          </p>
        </div>

        {/* Tab Controls: Single-word small heading names */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem', overflowX: 'auto' }}>
          <button
            onClick={() => setActiveTab('keyboard')}
            style={{
              background: activeTab === 'keyboard' ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)' : 'var(--surface-glass-soft)',
              border: activeTab === 'keyboard' ? '1px solid rgba(184, 144, 72, 0.65)' : '1px solid var(--border-subtle)',
              color: activeTab === 'keyboard' ? '#2B1D0E' : 'var(--text-dust)',
              padding: '0.55rem 1.35rem',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
            }}
          >
            Keyboard
          </button>

          <button
            onClick={() => setActiveTab('translator')}
            style={{
              background: activeTab === 'translator' ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)' : 'var(--surface-glass-soft)',
              border: activeTab === 'translator' ? '1px solid rgba(184, 144, 72, 0.65)' : '1px solid var(--border-subtle)',
              color: activeTab === 'translator' ? '#2B1D0E' : 'var(--text-dust)',
              padding: '0.55rem 1.35rem',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
            }}
          >
            Translate
          </button>
        </div>

        {/* TAB 1: VIRTUAL KEYBOARDS */}
        {activeTab === 'keyboard' && (
          <div>
            {/* Script Toggle & Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ color: 'var(--text-dust)', fontSize: '0.85rem', fontWeight: 600 }}>Script Layout:</span>
                <button
                  onClick={() => setKeyboardScript('sa')}
                  style={{
                    background: keyboardScript === 'sa' ? 'rgba(229, 188, 100, 0.26)' : 'var(--surface-glass)',
                    border: keyboardScript === 'sa' ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                    color: keyboardScript === 'sa' ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '6px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  संस्कृतम् / हिन्दी (Devanagari)
                </button>
                <button
                  onClick={() => setKeyboardScript('gu')}
                  style={{
                    background: keyboardScript === 'gu' ? 'rgba(229, 188, 100, 0.26)' : 'var(--surface-glass)',
                    border: keyboardScript === 'gu' ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                    color: keyboardScript === 'gu' ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '6px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  ગુજરાતી (Gujarati)
                </button>
              </div>

              {/* Shift Key Toggle Button */}
              <button
                onClick={() => setIsShifted((s) => !s)}
                style={{
                  background: isShifted ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)' : 'var(--surface-pill)',
                  color: isShifted ? '#2B1D0E' : 'var(--gold-radiance)',
                  border: '1px solid var(--border-strong)',
                  padding: '0.4rem 1rem',
                  borderRadius: '6px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <span>⇧ SHIFT {isShifted ? 'ACTIVE' : 'OFF'}</span>
                <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>({isShifted ? 'Matras' : 'Letters'})</span>
              </button>
            </div>

            {/* Live Typing Display Box */}
            <div
              className="temple-card translation-preview-card"
              style={{
                background: 'var(--surface-glass)',
                backdropFilter: 'blur(14px) saturate(135%)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '12px',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--text-dust)', fontSize: '0.82rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                <span>Inscribed Text Preview ({typedText.length} characters)</span>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={handleCopy} style={{ background: 'transparent', border: 'none', color: 'var(--gold-radiance)', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem' }}>
                    📋 Copy
                  </button>
                  <button onClick={handleClear} style={{ background: 'transparent', border: 'none', color: 'var(--accent-red-title)', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem' }}>
                    🗑️ Clear
                  </button>
                </div>
              </div>

              <textarea
                ref={keyboardInputRef}
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                placeholder="Click virtual keys below, or type directly..."
                className="translation-textarea"
                rows={3}
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                style={{
                  width: '100%',
                  lineHeight: 1.6,
                  color: 'var(--text-vellum)',
                  caretColor: 'var(--gold-sacred)',
                  background: 'var(--surface-input)',
                  borderRadius: '8px',
                  border: '1px solid var(--border-subtle)',
                  wordBreak: 'break-word',
                  fontFamily: keyboardScript === 'gu' ? 'sans-serif' : 'var(--font-serif)',
                  outline: 'none',
                  resize: 'none',
                  cursor: 'text',
                  userSelect: 'text',
                  WebkitUserSelect: 'text',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(216, 188, 122, 0.8)';
                  e.currentTarget.style.boxShadow = '0 0 0 2px rgba(198, 164, 92, 0.25)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(198, 164, 92,0.3)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />

              {/* In-Place Keyboard Translation Controls */}
              <div className="kb-action-row" style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-dust)', fontWeight: 600 }}>Translate to:</label>
                  <select
                    value={keyboardTargetLang}
                    onChange={(e) => setKeyboardTargetLang(e.target.value as SupportedLanguage)}
                    style={{
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-vellum)',
                      padding: '0.35rem 0.65rem',
                      borderRadius: '6px',
                      fontSize: '0.82rem',
                      outline: 'none',
                    }}
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                    <option value="gu">Gujarati (ગુજરાતી)</option>
                    <option value="sa">Sanskrit (संस्कृतम्)</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                    <option value="pli">Pali (पाळિ)</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button
                    onClick={handleClear}
                    style={{
                      padding: '0.4rem 0.75rem',
                      background: 'var(--surface-pill)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-dust)',
                      borderRadius: '6px',
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleKeyboardTranslate}
                    disabled={keyboardTransLoading || !typedText.trim()}
                    style={{
                      padding: '0.42rem 1.15rem',
                      background:
                        keyboardTransLoading || !typedText.trim()
                          ? 'rgba(229, 188, 100, 0.35)'
                          : 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                      color: '#2B1D0E',
                      border: '1px solid rgba(184, 144, 72, 0.45)',
                      borderRadius: '6px',
                      fontWeight: 700,
                      cursor: keyboardTransLoading || !typedText.trim() ? 'not-allowed' : 'pointer',
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      boxShadow: '0 2px 10px rgba(200, 150, 62, 0.25)',
                    }}
                  >
                    <span className="desktop-inline">{keyboardTransLoading ? 'Translating...' : 'Translate Inscribed Text ➔'}</span>
                    <span className="mobile-inline">{keyboardTransLoading ? 'Translating...' : 'Translate ➔'}</span>
                  </button>
                </div>
              </div>

              {/* In-Place Keyboard Translation Error */}
              {keyboardTransError && (
                <div
                  style={{
                    marginTop: '1rem',
                    background: 'rgba(220, 38, 38, 0.1)',
                    border: '1px solid rgba(220, 38, 38, 0.32)',
                    color: 'var(--accent-red-title)',
                    padding: '0.75rem 1rem',
                    borderRadius: '6px',
                    fontSize: '0.88rem',
                  }}
                >
                  ⚠️ {keyboardTransError}
                </div>
              )}

              {/* In-Place Keyboard Translation Result */}
              {keyboardTransResult && (
                <div
                  style={{
                    marginTop: '1.25rem',
                    background: 'rgba(229, 188, 100, 0.16)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.8rem' }}>
                      <span style={{ color: 'var(--gold-radiance)', fontWeight: 700 }}>
                        Translation ({keyboardTargetLang.toUpperCase()}):
                      </span>
                      <span style={{ background: 'var(--surface-pill)', color: 'var(--text-dust)', padding: '1px 6px', borderRadius: '10px', border: '1px solid var(--border-soft)' }}>
                        {keyboardTransResult.method.toUpperCase()}
                      </span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(keyboardTransResult.translatedText, 'kb-trans')}
                      style={{
                        background: copiedKey === 'kb-trans' ? 'rgba(16, 185, 129, 0.16)' : 'var(--surface-pill)',
                        border: `1px solid ${copiedKey === 'kb-trans' ? '#059669' : 'var(--border-subtle)'}`,
                        color: copiedKey === 'kb-trans' ? 'var(--accent-green-text)' : 'var(--gold-radiance)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '4px',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      {copiedKey === 'kb-trans' ? '✓ Copied!' : '📋 Copy Translation'}
                    </button>
                  </div>

                  <div style={{ fontSize: '1.15rem', color: 'var(--text-vellum)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                    {keyboardTransResult.translatedText}
                  </div>

                  {keyboardTransResult.transliteration && (
                    <div style={{ marginTop: '0.65rem', color: '#A78BFA', fontStyle: 'italic', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--text-dust)', fontStyle: 'normal', fontWeight: 600 }}>IAST: </span>
                      {keyboardTransResult.transliteration}
                    </div>
                  )}

                  {keyboardTransResult.etymologyNotes && (
                    <div style={{ marginTop: '0.75rem', background: 'rgba(196, 107, 58, 0.1)', borderLeft: '3px solid #B25222', padding: '0.6rem 0.85rem', borderRadius: '0 4px 4px 0', color: 'var(--text-vellum)', fontSize: '0.85rem' }}>
                      💡 {keyboardTransResult.etymologyNotes}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Virtual Keyboard Grid */}
            <div
              className="temple-card vk-keyboard-card"
              style={{
                background: 'var(--surface-glass)',
                backdropFilter: 'blur(14px)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px',
                padding: '1.25rem',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {(keyboardScript === 'sa' ? devanagariRows : gujaratiRows).map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className="vk-row"
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  {row.map((k, colIdx) => {
                    const displayChar = isShifted ? k.shifted : k.normal;
                    return (
                      <button
                        key={colIdx}
                        type="button"
                        className="vk-key"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleKeyPress(displayChar)}
                        style={{
                          background: isShifted ? 'rgba(229, 188, 100, 0.25)' : 'var(--surface-input)',
                          border: isShifted ? '1px solid var(--gold-sacred)' : '1px solid var(--border-subtle)',
                          borderRadius: '6px',
                          color: isShifted ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          userSelect: 'none',
                          WebkitUserSelect: 'none',
                          touchAction: 'manipulation',
                          transition: 'background 0.1s, transform 0.1s',
                        }}
                      >
                        {displayChar}
                      </button>
                    );
                  })}
                </div>
              ))}

              {/* Bottom Control Bar */}
              <div className="vk-control-bar" style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  className="vk-shift-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setIsShifted((s) => !s)}
                  style={{
                    flex: 1,
                    maxWidth: '120px',
                    height: '42px',
                    background: isShifted ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)' : 'var(--surface-input)',
                    color: isShifted ? '#2B1D0E' : 'var(--text-vellum)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    touchAction: 'manipulation',
                  }}
                >
                  ⇧ Shift
                </button>

                <button
                  type="button"
                  className="vk-space-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleSpace}
                  style={{
                    flex: 3,
                    maxWidth: '360px',
                    height: '42px',
                    background: 'var(--surface-input)',
                    color: 'var(--text-dust)',
                    border: '1px solid rgba(184, 144, 72, 0.32)',
                    borderRadius: '6px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    touchAction: 'manipulation',
                  }}
                >
                  ␣ Space
                </button>

                <button
                  type="button"
                  className="vk-backspace-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleBackspace}
                  style={{
                    flex: 1,
                    maxWidth: '120px',
                    height: '42px',
                    background: 'rgba(220, 38, 38, 0.1)',
                    color: '#B91C1C',
                    border: '1px solid rgba(220, 38, 38, 0.32)',
                    borderRadius: '6px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    touchAction: 'manipulation',
                  }}
                >
                  ⌫ Backspace
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TRANSLATE & SCRIPTURAL VERSE BREAKDOWN */}
        {activeTab === 'translator' && (
          <div>
            <div
              className="temple-card translation-main-card"
              style={{
                background: 'var(--surface-glass)',
                backdropFilter: 'blur(14px) saturate(135%)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px',
                padding: '1.75rem',
                marginBottom: '2rem',
              }}
            >
              <div
                className="trans-header-row"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1.5rem',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <h3 className="trans-section-title" style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold-radiance)', margin: 0 }}>
                    Shastric Translation &amp; Verse Breakdown
                  </h3>
                  <p className="trans-section-subtitle" style={{ color: 'var(--text-dust)', margin: '0.25rem 0 0 0' }}>
                    Paste sacred shlokas, custom verses, or select canonical manuscripts for deep translation and grammatical breakdown.
                  </p>
                </div>

                {/* Sub-mode selector (Text vs Image OCR) */}
                <div
                  className="trans-mode-selector"
                  style={{
                    display: 'flex',
                    background: 'var(--surface-glass-strong)',
                    padding: '4px',
                    borderRadius: '24px',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <button
                    onClick={() => setTranslateMode('text')}
                    className="trans-mode-btn"
                    style={{
                      padding: '0.45rem 1.25rem',
                      background:
                        translateMode === 'text'
                          ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)'
                          : 'transparent',
                      color: translateMode === 'text' ? '#2B1D0E' : 'var(--text-dust)',
                      border: 'none',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span>✍️</span> Text Translation
                  </button>
                  <button
                    onClick={() => setTranslateMode('image')}
                    className="trans-mode-btn"
                    style={{
                      padding: '0.45rem 1.25rem',
                      background:
                        translateMode === 'image'
                          ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)'
                          : 'transparent',
                      color: translateMode === 'image' ? '#2B1D0E' : 'var(--text-dust)',
                      border: 'none',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span>🖼️</span> Image &amp; Manuscript OCR
                  </button>
                </div>
              </div>

              {/* =========================================================================
                  SUB-MODE A: TEXT TRANSLATION WITH SACRED VERSE BREAKDOWN
              ========================================================================== */}
              {translateMode === 'text' && (
                <div>
                  {/* Sample Sacred Verses Quick-Picker */}
                  <div className="trans-samples-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem', alignItems: 'center' }}>
                    <span className="trans-samples-label" style={{ color: 'var(--gold-sacred)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Sample Sacred Verses:
                    </span>
                    {CANONICAL_MANUSCRIPTS.map((m) => {
                      const isSelected = transInputText === m.originalText;
                      return (
                        <button
                          key={m.slug}
                          type="button"
                          className="trans-sample-pill"
                          onClick={() => {
                            setTransInputText(m.originalText);
                            setTransSourceLang(m.originalLanguage as TranslateSourceLanguage);
                            setSelectedManuscriptSlug(m.slug);
                            const trans = m.translations[transTargetLang] || m.translations['en'] || Object.values(m.translations)[0];
                            setTransResult({
                              sourceLanguage: m.originalLanguage,
                              targetLanguage: transTargetLang,
                              sourceText: m.originalText,
                              translatedText: trans?.translation || '',
                              transliteration: m.transliteration,
                              confidence: 0.99,
                              method: 'canonical_cache',
                              breakdown: m.wordBreakdown,
                              etymologyNotes: trans?.philosophicalCommentary,
                              detectedSourceLanguage: m.originalLanguage,
                            });
                            setTransError('');
                          }}
                          style={{
                            background: isSelected ? 'rgba(229, 188, 100, 0.28)' : 'var(--surface-glass)',
                            border: isSelected ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                            color: isSelected ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                            padding: '0.3rem 0.75rem',
                            borderRadius: '16px',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {m.title.split('–')[0].trim()}
                        </button>
                      );
                    })}
                  </div>
                  {/* Language Selection Row */}
                  <div
                    className="trans-lang-bar"
                    style={{
                      display: 'flex',
                      gap: '0.75rem',
                      alignItems: 'center',
                      marginBottom: '1.25rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div className="trans-lang-select-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {/* Source Language Picker */}
                      <div className="trans-select-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'nowrap' }}>
                        <label style={{ fontSize: '0.85rem', color: 'var(--text-dust)', fontWeight: 600 }}>Source:</label>
                        <select
                          value={transSourceLang}
                          onChange={(e) => setTransSourceLang(e.target.value as TranslateSourceLanguage)}
                          className="trans-lang-dropdown"
                          style={{
                            background: 'var(--surface-input)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-vellum)',
                            padding: '0.4rem 0.75rem',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            outline: 'none',
                          }}
                        >
                          <option value="auto">✨ Auto Detect (स्वचालित)</option>
                          <option value="sa">Sanskrit (संस्कृतम्)</option>
                          <option value="ta">Tamil (தமிழ்)</option>
                          <option value="pli">Pali (पाळि)</option>
                          <option value="gu">Gujarati (ગુજરાતી)</option>
                          <option value="hi">Hindi (हिन्दी)</option>
                          <option value="en">English</option>
                        </select>
                      </div>

                      {/* Swap Button */}
                      <button
                        onClick={handleSwapLanguages}
                        disabled={transSourceLang === 'auto'}
                        title={transSourceLang === 'auto' ? 'Cannot swap with Auto Detect' : 'Swap languages'}
                        className="trans-swap-btn"
                        style={{
                          background: 'rgba(229, 188, 100, 0.2)',
                          border: '1px solid var(--border-strong)',
                          color: transSourceLang === 'auto' ? 'var(--text-muted)' : 'var(--gold-radiance)',
                          borderRadius: '50%',
                          width: '32px',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: transSourceLang === 'auto' ? 'not-allowed' : 'pointer',
                          fontSize: '0.95rem',
                          transition: 'all 0.15s ease',
                          flexShrink: 0,
                        }}
                      >
                        ⇄
                      </button>

                      {/* Target Language Picker */}
                      <div className="trans-select-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'nowrap' }}>
                        <label style={{ fontSize: '0.85rem', color: 'var(--text-dust)', fontWeight: 600 }}>Target:</label>
                        <select
                          value={transTargetLang}
                          onChange={(e) => setTransTargetLang(e.target.value as SupportedLanguage)}
                          className="trans-lang-dropdown"
                          style={{
                            background: 'var(--surface-input)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-vellum)',
                            padding: '0.4rem 0.75rem',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            outline: 'none',
                          }}
                        >
                          <option value="en">English</option>
                          <option value="hi">Hindi (हिन्दी)</option>
                          <option value="gu">Gujarati (ગુજરાતી)</option>
                          <option value="sa">Sanskrit (संस्कृतम्)</option>
                          <option value="ta">Tamil (தமிழ்)</option>
                          <option value="pli">Pali (पाळિ)</option>
                        </select>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="trans-actions-row" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button
                        onClick={() => {
                          setTransInputText('');
                          setTransResult(null);
                          setTransError('');
                        }}
                        className="trans-clear-btn"
                        style={{
                          padding: '0.42rem 0.9rem',
                          background: 'var(--surface-pill)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-dust)',
                          borderRadius: '6px',
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                        }}
                      >
                        Clear
                      </button>
                      <button
                        onClick={handleExecuteTranslation}
                        disabled={transLoading || !transInputText.trim()}
                        className="trans-submit-btn"
                        style={{
                          padding: '0.45rem 1.35rem',
                          background:
                            transLoading || !transInputText.trim()
                              ? 'rgba(229, 188, 100, 0.35)'
                              : 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                          color: '#2B1D0E',
                          border: '1px solid rgba(184, 144, 72, 0.45)',
                          borderRadius: '6px',
                          fontWeight: 700,
                          cursor: transLoading || !transInputText.trim() ? 'not-allowed' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          boxShadow: '0 4px 15px rgba(200, 150, 62, 0.25)',
                          fontSize: '0.85rem',
                        }}
                      >
                        {transLoading ? 'Translating...' : 'Translate ➔'}
                      </button>
                    </div>
                  </div>

                  {/* Input Text Box with character counter */}
                  <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                    <textarea
                      ref={translatorInputRef}
                      id="translation-source-input"
                      value={transInputText}
                      onChange={(e) => setTransInputText(e.target.value)}
                      placeholder="Enter sacred verse, shloka, sutra, or philosophical inquiry to translate..."
                      rows={5}
                      maxLength={10000}
                      className="trans-source-textarea"
                      style={{
                        width: '100%',
                        background: 'var(--surface-input)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        color: 'var(--text-vellum)',
                        caretColor: 'var(--gold-sacred)',
                        lineHeight: 1.6,
                        resize: 'vertical',
                        outline: 'none',
                        cursor: 'text',
                        userSelect: 'text',
                        WebkitUserSelect: 'text',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(216, 188, 122, 0.8)';
                        e.currentTarget.style.boxShadow = '0 0 0 2px rgba(198, 164, 92, 0.25)';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(198, 164, 92, 0.3)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                    <div
                      className="trans-char-counter"
                      style={{
                        position: 'absolute',
                        bottom: '10px',
                        right: '14px',
                        fontSize: '0.75rem',
                        color: 'var(--text-dust)',
                        pointerEvents: 'none',
                        userSelect: 'none',
                        zIndex: 2,
                      }}
                    >
                      {transInputText.length} / 10,000 characters
                    </div>
                  </div>

                  {/* Error Notification */}
                  {transError && (
                    <div
                      style={{
                        background: 'rgba(220, 38, 38, 0.1)',
                        border: '1px solid rgba(220, 38, 38, 0.32)',
                        color: 'var(--accent-red-title)',
                        padding: '0.85rem 1.25rem',
                        borderRadius: '8px',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>⚠️ {transError}</span>
                      <button
                        onClick={() => setTransError('')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--accent-red-title)',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Text Translation Output */}
                  {transResult && (
                    <div
                      className="trans-output-card"
                      style={{
                        background: 'var(--surface-glass-strong)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '10px',
                        padding: '1.5rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '1rem',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                        }}
                      >
                        <div className="trans-badges-row" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span
                            className="trans-badge"
                            style={{
                              background: 'rgba(229, 188, 100, 0.2)',
                              border: '1px solid var(--border-subtle)',
                              color: 'var(--gold-radiance)',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '12px',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                            }}
                          >
                            Source: {transResult.sourceLanguage.toUpperCase()}
                          </span>
                          <span style={{ color: 'var(--gold-sacred)' }}>➔</span>
                          <span
                            className="trans-badge"
                            style={{
                              background: 'rgba(16, 185, 129, 0.14)',
                              border: '1px solid rgba(16, 185, 129, 0.35)',
                              color: 'var(--accent-green-text)',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '12px',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                            }}
                          >
                            Target: {transResult.targetLanguage.toUpperCase()}
                          </span>
                          <span
                            className="trans-badge"
                            style={{
                              background: 'var(--surface-inset)',
                              border: '1px solid var(--border-soft)',
                              color: 'var(--text-dust)',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '12px',
                              fontSize: '0.78rem',
                            }}
                          >
                            Engine: {transResult.method.toUpperCase()}
                          </span>
                          <span
                            className="trans-badge"
                            style={{
                              background: 'var(--surface-inset)',
                              border: '1px solid var(--border-soft)',
                              color: 'var(--text-dust)',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '12px',
                              fontSize: '0.78rem',
                            }}
                          >
                            Confidence: {Math.round(transResult.confidence * 100)}%
                          </span>
                        </div>

                        {/* Copy Translated Text Button */}
                        <button
                          onClick={() => copyToClipboard(transResult.translatedText, 'text-translation')}
                          className="trans-copy-btn"
                          style={{
                            background:
                              copiedKey === 'text-translation'
                                ? 'rgba(16, 185, 129, 0.16)'
                                : 'rgba(229, 188, 100, 0.2)',
                            border: `1px solid ${
                              copiedKey === 'text-translation' ? '#059669' : 'var(--border-subtle)'
                            }`,
                            color: copiedKey === 'text-translation' ? 'var(--accent-green-text)' : 'var(--gold-radiance)',
                            padding: '0.3rem 0.8rem',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontWeight: 600,
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {copiedKey === 'text-translation' ? '✓ Copied!' : '📋 Copy Translation'}
                        </button>
                      </div>

                      {/* Main Translated Text */}
                      <div
                        className="trans-output-text"
                        style={{
                          fontSize: '1.25rem',
                          color: 'var(--text-vellum)',
                          lineHeight: 1.7,
                          marginBottom: '1rem',
                          whiteSpace: 'pre-line',
                        }}
                      >
                        {transResult.translatedText}
                      </div>

                      {/* Transliteration (IAST / Romanized) */}
                      {transResult.transliteration && (
                        <div
                          className="trans-translit-box"
                          style={{
                            background: 'var(--surface-inset)',
                            padding: '0.75rem 1rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-soft)',
                            marginBottom: '0.75rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div style={{ color: '#A78BFA', fontStyle: 'italic', fontSize: '0.92rem' }}>
                            <span style={{ color: 'var(--text-dust)', fontWeight: 600, fontStyle: 'normal' }}>IAST: </span>
                            {transResult.transliteration}
                          </div>
                          <button
                            onClick={() => copyToClipboard(transResult.transliteration!, 'text-translit')}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: copiedKey === 'text-translit' ? 'var(--accent-green-text)' : 'var(--text-dust)',
                              cursor: 'pointer',
                              fontSize: '0.8rem',
                              marginLeft: '0.5rem',
                            }}
                          >
                            {copiedKey === 'text-translit' ? '✓ Copied' : '📋'}
                          </button>
                        </div>
                      )}

                      {/* Philosophical / Etymological Notes */}
                      {transResult.etymologyNotes && (
                        <div
                          className="trans-commentary-box"
                          style={{
                            background: 'rgba(196, 107, 58, 0.1)',
                            borderLeft: '3px solid #B25222',
                            padding: '0.75rem 1rem',
                            borderRadius: '0 6px 6px 0',
                            color: 'var(--text-vellum)',
                            fontSize: '0.88rem',
                            lineHeight: 1.5,
                            marginBottom: '1rem',
                          }}
                        >
                          <span style={{ color: 'var(--gold-radiance)', fontWeight: 700 }}>💡 Philosophical Commentary: </span>
                          {transResult.etymologyNotes}
                        </div>
                      )}

                      {/* Word-by-Word Anatomical Breakdown (पदच्छेद) */}
                      {(() => {
                        const matchedM = CANONICAL_MANUSCRIPTS.find((m) => {
                          const c1 = transInputText.replace(/[\s।॥,\.\?!'"]/g, '').toLowerCase();
                          const c2 = m.originalText.replace(/[\s।॥,\.\?!'"]/g, '').toLowerCase();
                          return c1.length > 5 && (c2.includes(c1) || c1.includes(c2.slice(0, 12)));
                        });
                        const breakdownList = transResult.breakdown && transResult.breakdown.length > 0
                          ? transResult.breakdown
                          : (matchedM ? matchedM.wordBreakdown : null);

                        if (!breakdownList || breakdownList.length === 0) return null;

                        return (
                          <div
                            style={{
                              marginTop: '1.25rem',
                              borderTop: '1px solid var(--border-subtle)',
                              paddingTop: '1rem',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                              <h4
                                className="trans-breakdown-title"
                                style={{
                                  fontFamily: 'var(--font-serif)',
                                  color: 'var(--gold-radiance)',
                                  fontSize: '1.05rem',
                                  margin: 0,
                                }}
                              >
                                📜 Word-by-Word Grammatical &amp; Dhatu Breakdown (पदच्छेद):
                              </h4>
                              {matchedM && (
                                <span style={{ color: 'var(--text-dust)', fontSize: '0.8rem' }}>
                                  {matchedM.canonicalSource} • {matchedM.verseReference}
                                </span>
                              )}
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                              <table className="trans-breakdown-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead>
                                  <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', color: 'var(--text-dust)' }}>
                                    <th style={{ padding: '0.6rem' }}>Word (पद)</th>
                                    <th style={{ padding: '0.6rem' }}>Transliteration</th>
                                    <th style={{ padding: '0.6rem' }}>Grammar / Case</th>
                                    <th style={{ padding: '0.6rem' }}>Meaning</th>
                                    <th style={{ padding: '0.6rem' }}>Root (धातु)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {breakdownList.map((w, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                                      <td className="trans-table-word" style={{ padding: '0.6rem', color: 'var(--gold-radiance)', fontWeight: 700, fontSize: '0.95rem' }}>
                                        {w.word}
                                      </td>
                                      <td style={{ padding: '0.6rem', color: 'var(--text-vellum)' }}>{w.transliteration}</td>
                                      <td style={{ padding: '0.6rem', color: 'var(--text-dust)' }}>{w.grammar}</td>
                                      <td style={{ padding: '0.6rem', color: 'var(--text-vellum)' }}>{w.meaning}</td>
                                      <td style={{ padding: '0.6rem', color: 'var(--accent-teal-text)', fontWeight: 600 }}>
                                        {w.dhatuRoot || '—'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {/* =========================================================================
                  SUB-MODE B: IMAGE & MANUSCRIPT OCR TRANSLATION
              ========================================================================== */}
              {translateMode === 'image' && (
                <div>
                  {/* Target Language & Controls Row */}
                  <div
                    className="ocr-target-row"
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      alignItems: 'center',
                      marginBottom: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <label style={{ fontSize: '0.85rem', color: 'var(--text-dust)', fontWeight: 600 }}>
                        Source Script:
                      </label>
                      <select
                        value={ocrSourceLang}
                        onChange={(e) => setOcrSourceLang(e.target.value as TranslateSourceLanguage)}
                        className="trans-lang-dropdown"
                        style={{
                          background: 'var(--surface-input)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-vellum)',
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          fontSize: '0.85rem',
                          outline: 'none',
                        }}
                      >
                        <option value="auto">Auto Detect Script</option>
                        <option value="sa">Sanskrit (संस्कृतम् / Devanagari)</option>
                        <option value="hi">Hindi (हिन्दी)</option>
                        <option value="gu">Gujarati (ગુજરાતી)</option>
                        <option value="ta">Tamil (தமிழ்)</option>
                        <option value="pli">Pali (पाळિ)</option>
                        <option value="en">English (Romanized)</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <label style={{ fontSize: '0.85rem', color: 'var(--text-dust)', fontWeight: 600 }}>
                        Translate Inscription To:
                      </label>
                      <select
                        value={ocrTargetLang}
                        onChange={(e) => setOcrTargetLang(e.target.value as SupportedLanguage)}
                        className="trans-lang-dropdown"
                        style={{
                          background: 'var(--surface-input)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-vellum)',
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          fontSize: '0.85rem',
                          outline: 'none',
                        }}
                      >
                        <option value="en">English</option>
                        <option value="hi">Hindi (हिन्दी)</option>
                        <option value="gu">Gujarati (ગુજરાતી)</option>
                        <option value="sa">Sanskrit (संस्कृतम्)</option>
                        <option value="ta">Tamil (தமிழ்)</option>
                        <option value="pli">Pali (पाळિ)</option>
                      </select>
                    </div>

                    <div className="ocr-support-hint" style={{ color: 'var(--text-dust)', fontSize: '0.82rem' }}>
                      (Supports Devanagari, Grantha, Tamil, Gujarati, and Romanized Sanskrit)
                    </div>
                  </div>

                  {/* Sample Manuscript Inscription Presets */}
                  <div
                    style={{
                      marginBottom: '1.25rem',
                      padding: '0.75rem 1rem',
                      background: 'var(--surface-inset)',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ fontSize: '0.82rem', color: 'var(--gold-sacred)', fontWeight: 600, marginBottom: '0.5rem' }}>
                      📜 Test with Sample Sacred Manuscript Inscriptions:
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {OCR_SAMPLE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectSamplePreset(preset)}
                          style={{
                            background:
                              selectedOcrPreset === preset.id
                                ? 'rgba(229, 188, 100, 0.28)'
                                : 'var(--surface-glass)',
                            border: `1px solid ${
                              selectedOcrPreset === preset.id ? 'var(--gold-sacred)' : 'var(--border-subtle)'
                            }`,
                            color: selectedOcrPreset === preset.id ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                            padding: '0.35rem 0.75rem',
                            borderRadius: '16px',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            fontWeight: selectedOcrPreset === preset.id ? 700 : 500,
                          }}
                        >
                          ✨ {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dropzone & Upload Box */}
                  {!ocrImagePreview ? (
                    <label
                      className="ocr-dropzone"
                      style={{
                        display: 'block',
                        border: '2px dashed var(--border-strong)',
                        borderRadius: '12px',
                        padding: '3rem 2rem',
                        textAlign: 'center',
                        background: 'var(--surface-inset)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          const pseudoEvent = {
                            target: { files: [file] },
                          } as any;
                          handleImageSelect(pseudoEvent);
                        }
                      }}
                    >
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleImageSelect}
                        style={{ display: 'none' }}
                      />
                      <div className="ocr-dropzone-icon" style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📜</div>
                      <div className="ocr-dropzone-title" style={{ fontSize: '1.2rem', color: 'var(--gold-radiance)', fontWeight: 600, marginBottom: '0.5rem' }}>
                        Upload Ancient Manuscript, Palm Leaf, or Inscription Photo
                      </div>
                      <p className="ocr-dropzone-desc" style={{ color: 'var(--text-dust)', fontSize: '0.9rem', maxWidth: '520px', margin: '0 auto 1rem' }}>
                        Click to browse or drag and drop an image containing sacred verses or script. Max size 8MB (PNG, JPG, WebP).
                      </p>
                      <span
                        className="ocr-dropzone-btn"
                        style={{
                          display: 'inline-block',
                          background: 'rgba(229, 188, 100, 0.22)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--gold-radiance)',
                          padding: '0.5rem 1.4rem',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                        }}
                      >
                        Select Image From Device
                      </span>
                    </label>
                  ) : (
                    /* Image Preview Card */
                    <div
                      className="ocr-preview-card"
                      style={{
                        background: 'var(--surface-inset)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '10px',
                        padding: '1.25rem',
                        marginBottom: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '1rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ocrImagePreview}
                          alt="Manuscript Preview"
                          className="ocr-preview-img"
                          style={{
                            width: '90px',
                            height: '90px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            border: '1px solid var(--border-strong)',
                          }}
                        />
                        <div>
                          <div style={{ color: 'var(--gold-radiance)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                            {ocrImageFile?.name || 'Manuscript Image'}
                          </div>
                          <div style={{ color: 'var(--text-dust)', fontSize: '0.82rem' }}>
                            Size: {ocrImageFile ? (ocrImageFile.size / (1024 * 1024)).toFixed(2) + ' MB' : '—'} • Format:{' '}
                            {ocrImageMime.split('/')[1]?.toUpperCase()}
                          </div>
                          <div style={{ color: 'var(--accent-green-text)', fontSize: '0.78rem', marginTop: '0.3rem', fontWeight: 600 }}>
                            ✓ Validated for OCR scanning
                          </div>
                        </div>
                      </div>

                      <div className="ocr-preview-actions" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <button
                          onClick={handleRemoveImage}
                          disabled={ocrLoading}
                          style={{
                            background: 'transparent',
                            border: '1px solid rgba(220, 38, 38, 0.4)',
                            color: 'var(--accent-red-title)',
                            padding: '0.45rem 0.9rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                          }}
                        >
                          ✕ Remove Image
                        </button>
                        <button
                          onClick={handleExecuteImageOCR}
                          disabled={ocrLoading}
                          style={{
                            background: ocrLoading
                              ? 'rgba(229, 188, 100, 0.4)'
                              : 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                            color: '#2B1D0E',
                            border: '1px solid rgba(184, 144, 72, 0.45)',
                            padding: '0.5rem 1.4rem',
                            borderRadius: '6px',
                            fontWeight: 700,
                            cursor: ocrLoading ? 'wait' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            boxShadow: '0 4px 15px rgba(200, 150, 62, 0.25)',
                            fontSize: '0.82rem',
                          }}
                        >
                          {ocrLoading ? 'Scanning & Translating...' : '⚡ Scan & Translate Image'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* OCR Loading State Indicator */}
                  {ocrLoading && (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '2.5rem',
                        background: 'var(--surface-inset)',
                        borderRadius: '10px',
                        border: '1px solid var(--border-subtle)',
                        marginBottom: '1.5rem',
                      }}
                    >
                      <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔍</div>
                      <div style={{ color: 'var(--gold-radiance)', fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.3rem' }}>
                        Extracting Sacred Text &amp; Synthesizing Translation
                      </div>
                      <p style={{ color: 'var(--text-dust)', fontSize: '0.88rem', margin: 0 }}>
                        Analyzing script strokes, isolating characters, and applying cross-lingual philosophical grounding...
                      </p>
                    </div>
                  )}

                  {/* OCR Error Notification */}
                  {ocrError && (
                    <div
                      style={{
                        background: 'rgba(220, 38, 38, 0.1)',
                        border: '1px solid rgba(220, 38, 38, 0.32)',
                        color: 'var(--accent-red-title)',
                        padding: '1rem 1.25rem',
                        borderRadius: '8px',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>⚠️ {ocrError}</span>
                      <button
                        onClick={() => setOcrError('')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--accent-red-title)',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Dual Panel OCR Results */}
                  {ocrResult && (
                    <div
                      className="ocr-dual-panel"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                        gap: '1.5rem',
                        marginTop: '1.5rem',
                      }}
                    >
                      {/* Left Panel: Extracted Original Text */}
                      <div
                        className="ocr-panel ocr-panel-left"
                        style={{
                          background: 'var(--surface-glass-strong)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '10px',
                          padding: '1.5rem',
                          display: 'flex',
                          flexDirection: 'column',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '1rem',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ color: 'var(--gold-radiance)', fontWeight: 700, fontSize: '0.95rem' }}>
                              📜 Extracted Original Text (मूल पाठ)
                            </span>
                          </div>

                          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span
                              style={{
                                background: 'var(--surface-inset)',
                                border: '1px solid var(--border-soft)',
                                color: 'var(--text-dust)',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '10px',
                                fontSize: '0.75rem',
                              }}
                            >
                              {ocrResult.ocrProvider || 'Vision OCR'}
                            </span>
                            <span
                              style={{
                                background:
                                  ocrResult.confidence >= 0.75
                                    ? 'rgba(16, 185, 129, 0.14)'
                                    : 'rgba(229, 188, 100, 0.22)',
                                color: ocrResult.confidence >= 0.75 ? 'var(--accent-green-text)' : 'var(--gold-radiance)',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '10px',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                              }}
                            >
                              {Math.round(ocrResult.confidence * 100)}% Confidence
                            </span>
                            <button
                              onClick={() => copyToClipboard(ocrResult.extractedText, 'ocr-extracted')}
                              style={{
                                background:
                                  copiedKey === 'ocr-extracted'
                                    ? 'rgba(16, 185, 129, 0.16)'
                                    : 'rgba(229, 188, 100, 0.2)',
                                border: `1px solid ${
                                  copiedKey === 'ocr-extracted' ? '#059669' : 'var(--border-subtle)'
                                }`,
                                color: copiedKey === 'ocr-extracted' ? 'var(--accent-green-text)' : 'var(--gold-radiance)',
                                padding: '0.2rem 0.6rem',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                fontWeight: 600,
                              }}
                            >
                              {copiedKey === 'ocr-extracted' ? '✓ Copied' : '📋 Copy'}
                            </button>
                            <button
                              onClick={() => {
                                setTransInputText(ocrResult.extractedText);
                                setTranslateMode('text');
                              }}
                              style={{
                                background: 'rgba(229, 188, 100, 0.2)',
                                border: '1px solid var(--border-subtle)',
                                color: 'var(--gold-radiance)',
                                padding: '0.2rem 0.6rem',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                fontWeight: 600,
                              }}
                            >
                              ✎ Edit in Text Translator
                            </button>
                          </div>
                        </div>

                        {/* Low Confidence Warning Alert */}
                        {ocrResult.warning && (
                          <div
                            style={{
                              background: 'rgba(196, 107, 58, 0.14)',
                              border: '1px solid rgba(196, 107, 58, 0.38)',
                              color: '#FDBA74',
                              padding: '0.65rem 0.85rem',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              marginBottom: '0.85rem',
                              lineHeight: 1.4,
                            }}
                          >
                            ⚠️ {ocrResult.warning}
                          </div>
                        )}

                        {/* Extracted Text Body */}
                        <div
                          className="ocr-text-body"
                          style={{
                            flex: 1,
                            fontFamily: 'var(--font-serif)',
                            fontSize: '1.25rem',
                            color: 'var(--gold-radiance)',
                            lineHeight: 1.8,
                            whiteSpace: 'pre-line',
                            background: 'var(--surface-inset)',
                            padding: '1rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-soft)',
                          }}
                        >
                          {ocrResult.extractedText || '(No readable script detected)'}
                        </div>
                      </div>

                      {/* Right Panel: Translated Sacred Text */}
                      <div
                        className="ocr-panel ocr-panel-right"
                        style={{
                          background: 'var(--surface-glass-strong)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '10px',
                          padding: '1.5rem',
                          display: 'flex',
                          flexDirection: 'column',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '1rem',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ color: 'var(--gold-radiance)', fontWeight: 700, fontSize: '0.95rem' }}>
                              ✨ Translated Shastra (अनुवाद)
                            </span>
                            <span
                              style={{
                                background: 'rgba(16, 185, 129, 0.14)',
                                border: '1px solid rgba(16, 185, 129, 0.35)',
                                color: 'var(--accent-green-text)',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '10px',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                              }}
                            >
                              Target: {ocrTargetLang.toUpperCase()}
                            </span>
                          </div>

                          <button
                            onClick={() =>
                              copyToClipboard(
                                ocrResult.translatedText || ocrResult.translation?.translatedText || '',
                                'ocr-translated'
                              )
                            }
                            style={{
                              background:
                                copiedKey === 'ocr-translated'
                                  ? 'rgba(16, 185, 129, 0.16)'
                                  : 'rgba(229, 188, 100, 0.2)',
                              border: `1px solid ${
                                copiedKey === 'ocr-translated' ? '#059669' : 'var(--border-subtle)'
                              }`,
                              color: copiedKey === 'ocr-translated' ? 'var(--accent-green-text)' : 'var(--gold-radiance)',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            {copiedKey === 'ocr-translated' ? '✓ Copied' : '📋 Copy Translation'}
                          </button>
                        </div>

                        {/* Translated Text Body */}
                        <div
                          className="ocr-trans-body"
                          style={{
                            fontSize: '1.15rem',
                            color: 'var(--text-vellum)',
                            lineHeight: 1.7,
                            whiteSpace: 'pre-line',
                            marginBottom: '1rem',
                            background: 'var(--surface-inset)',
                            padding: '1rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-soft)',
                            flex: 1,
                          }}
                        >
                          {ocrResult.translatedText ||
                            ocrResult.translation?.translatedText ||
                            '(Translation will appear here)'}
                        </div>

                        {/* Transliteration if available */}
                        {(ocrResult.transliteration || ocrResult.translation?.transliteration) && (
                          <div
                            style={{
                              background: 'var(--surface-inset)',
                              padding: '0.65rem 0.85rem',
                              borderRadius: '6px',
                              border: '1px solid var(--border-soft)',
                              marginBottom: '0.75rem',
                              fontSize: '0.88rem',
                              color: '#A78BFA',
                              fontStyle: 'italic',
                            }}
                          >
                            <span style={{ color: 'var(--text-dust)', fontWeight: 600, fontStyle: 'normal' }}>IAST: </span>
                            {ocrResult.transliteration || ocrResult.translation?.transliteration}
                          </div>
                        )}

                        {/* Philosophical Commentary if available */}
                        {(ocrResult.etymologyNotes || ocrResult.translation?.etymologyNotes) && (
                          <div
                            style={{
                              background: 'rgba(196, 107, 58, 0.1)',
                              borderLeft: '3px solid #B25222',
                              padding: '0.65rem 0.85rem',
                              borderRadius: '0 6px 6px 0',
                              color: 'var(--text-vellum)',
                              fontSize: '0.85rem',
                              lineHeight: 1.45,
                              marginBottom: '0.75rem',
                            }}
                          >
                            <span style={{ color: 'var(--gold-radiance)', fontWeight: 700 }}>💡 Context &amp; Commentary: </span>
                            {ocrResult.etymologyNotes || ocrResult.translation?.etymologyNotes}
                          </div>
                        )}

                        {/* OCR Word-by-Word Anatomical Breakdown if matching verse */}
                        {(() => {
                          const matchedM = CANONICAL_MANUSCRIPTS.find((m) => {
                            const c1 = (ocrResult.extractedText || '').replace(/[\s।॥,\.\?!'"]/g, '').toLowerCase();
                            const c2 = m.originalText.replace(/[\s।॥,\.\?!'"]/g, '').toLowerCase();
                            return c1.length > 5 && (c2.includes(c1) || c1.includes(c2.slice(0, 12)));
                          });

                          const breakdownList =
                            ocrResult.translation?.breakdown && ocrResult.translation.breakdown.length > 0
                              ? ocrResult.translation.breakdown
                              : (matchedM ? matchedM.wordBreakdown : null);

                          if (!breakdownList || breakdownList.length === 0) return null;

                          return (
                            <div
                              style={{
                                marginTop: '1rem',
                                borderTop: '1px solid var(--border-subtle)',
                                paddingTop: '0.85rem',
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                                <h4
                                  className="trans-breakdown-title"
                                  style={{
                                    fontFamily: 'var(--font-serif)',
                                    color: 'var(--gold-radiance)',
                                    fontSize: '0.98rem',
                                    margin: 0,
                                  }}
                                >
                                  📜 Word-by-Word Breakdown (पदच्छेद):
                                </h4>
                                {matchedM && (
                                  <span style={{ color: 'var(--text-dust)', fontSize: '0.75rem' }}>
                                    {matchedM.canonicalSource} • {matchedM.verseReference}
                                  </span>
                                )}
                              </div>
                              <div style={{ overflowX: 'auto' }}>
                                <table className="trans-breakdown-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                                  <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', color: 'var(--text-dust)' }}>
                                      <th style={{ padding: '0.5rem' }}>Word (पद)</th>
                                      <th style={{ padding: '0.5rem' }}>Transliteration</th>
                                      <th style={{ padding: '0.5rem' }}>Grammar / Case</th>
                                      <th style={{ padding: '0.5rem' }}>Meaning</th>
                                      <th style={{ padding: '0.5rem' }}>Root (धातु)</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {breakdownList.map((w, idx) => (
                                      <tr key={idx} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                                        <td className="trans-table-word" style={{ padding: '0.5rem', color: 'var(--gold-radiance)', fontWeight: 700 }}>
                                          {w.word}
                                        </td>
                                        <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>{w.transliteration}</td>
                                        <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{w.grammar}</td>
                                        <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>{w.meaning}</td>
                                        <td style={{ padding: '0.5rem', color: 'var(--accent-teal-text)', fontWeight: 600 }}>
                                          {w.dhatuRoot || '—'}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
