import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import vi from './vi.json';

export const LanguageContext = createContext(null);
const reverse = Object.fromEntries(Object.entries(vi).map(([en, translation]) => [translation, en]));
export function translate(text, language = 'vi', values = {}) {
  if (typeof text !== 'string') return text;
  const key = text.trim();
  let result = language === 'vi' ? (vi[key] || text) : (reverse[key] || text);
  for (const [name, value] of Object.entries(values)) result = result.replaceAll(`{${name}}`, String(value));
  return result;
}
export function LanguageProvider({ children }) {
  const [language, changeLanguage] = useState(() => { let initial='vi'; try { initial=localStorage.getItem('leaxie-language') === 'en' ? 'en' : 'vi'; } catch {} document.documentElement.lang=initial; return initial; });
  const setLanguage = next => { if(!['vi','en'].includes(next))return;document.documentElement.lang=next;changeLanguage(next); };
  useEffect(() => { document.documentElement.lang = language; try { localStorage.setItem('leaxie-language',language); } catch {} }, [language]);
  const value=useMemo(()=>({language,setLanguage,locale:language==='vi'?'vi-VN':'en-GB',t:(text,values)=>translate(text,language,values)}),[language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useTranslation() { return useContext(LanguageContext); }
export function LanguageSwitcher() {
  const {language,setLanguage,t}=useTranslation();
  return <label className="cafe-language"><span className="assistant-sr">{t('Language')}</span><select aria-label={t('Language')} value={language} onChange={e=>setLanguage(e.target.value)}><option value="vi">VI</option><option value="en">EN</option></select></label>;
}
