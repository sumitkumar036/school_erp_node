import { useDispatch } from 'react-redux';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../store';
import { toggleDark, toggleLang } from '../store/uiSlice';

export default function Toggles() {
  const { dark, lang } = useApp(s => s.ui), dispatch = useDispatch();
  return <div className="flex items-center gap-4">
    <button aria-label="Theme" onClick={() => dispatch(toggleDark())}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
    <button className="font-semibold" onClick={() => dispatch(toggleLang())}>{lang === 'en' ? 'हिन्दी' : 'English'}</button>
  </div>;
}
