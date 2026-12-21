import { School, Award, BookOpen, CalendarCheck, CalendarDays, FileText, Home, Library, Megaphone, MessageSquare, Newspaper, UserPlus, Video } from 'lucide-react';

export const icons = { home: Home, attendance: CalendarCheck, homework: BookOpen, syllabus: Library, remarks: MessageSquare, achievements: Award, calendar: CalendarDays, documents: FileText, econnect: Video, circulars: Megaphone, news: Newspaper, people: UserPlus, schools: School };

export type View = keyof typeof icons;

export const groups: [string, View[]][] = [['academic', ['attendance', 'homework', 'syllabus', 'remarks', 'achievements', 'calendar']], ['digital', ['documents', 'econnect']], ['communication', ['circulars', 'news']], ['other', ['people', 'schools']]];
