let italian = navigator.language.toLowerCase().startsWith('it')

export const isItalian = () => italian
export function toggleLanguage() { italian = !italian }
export const t = (it: string, en: string) => italian ? it : en
export const count = (n: number) => n.toLocaleString(italian ? 'it-IT' : 'en-US') + (italian ? ' byte' : n === 1 ? ' byte' : ' bytes')
