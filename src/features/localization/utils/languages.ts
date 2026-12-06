const LANGUAGES =
[
	{ reduction: "en" , name: "EN", nativeName: "English" },
	{ reduction: "pl" , name: "PL", nativeName: "Polski" },
	{ reduction: "de" , name: "DE", nativeName: "Deutsch" },
	{ reduction: "uk" , name: "UA", nativeName: "Українська" },
] as const;

type Language = (typeof LANGUAGES)[number]['reduction'];



const DEFAULT_LANGUAGE: Language = "en";
const LOCALES: Record<Language, string> =
{
	en: 'en-US',
	pl: 'pl-PL',
	de: 'de-DE',
	uk: 'uk-UA',
};



const isSupportedLanguage = (language: string): language is Language => LANGUAGES.some((lang) => lang.reduction === language);
const getLocaleForLanguage = (language: Language): string => LOCALES[language] ?? LOCALES[DEFAULT_LANGUAGE];



export type { Language };

export { LANGUAGES, DEFAULT_LANGUAGE, LOCALES };

export { isSupportedLanguage, getLocaleForLanguage }