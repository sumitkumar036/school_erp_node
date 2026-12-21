import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { store } from '../store';

const keys = 'schoolCode proceed username password signIn changeSchool logout back ward loading comment save academic digital communication other attendance homework timetable results documents econnect circulars messages fees transport library home news remarks calendar achievements syllabus people schools'.split(' ');
const make = (v: string) => ({ translation: Object.fromEntries(v.split('|').map((x, i) => [keys[i], x])) });
i18n.use(initReactI18next).init({ lng: store.getState().ui.lang, fallbackLng: 'en', resources: {
  en: make('School code|Proceed|Username|Password|Sign in|Change school|Log out|Back|Ward|Loading…|Comment|Save|Academic|Digital Learning|Communication|Other|Attendance|Homework|Timetable|Results|Documents|E-Connect|Circulars|Messages|Fees|Transport|Library|Home|News|Remarks|Calendar|Achievements|Syllabus|Add students|Schools'),
  hi: make('स्कूल कोड|आगे बढ़ें|उपयोगकर्ता नाम|पासवर्ड|साइन इन|स्कूल बदलें|लॉग आउट|वापस|बच्चा|लोड हो रहा है…|टिप्पणी|सहेजें|शैक्षणिक|डिजिटल शिक्षा|संचार|अन्य|उपस्थिति|गृहकार्य|समय सारणी|परिणाम|दस्तावेज़|ई-कनेक्ट|परिपत्र|संदेश|शुल्क|परिवहन|पुस्तकालय|होम|समाचार|टिप्पणियाँ|कैलेंडर|उपलब्धियाँ|पाठ्यक्रम|छात्र जोड़ें|स्कूल')
} });
export default i18n;
