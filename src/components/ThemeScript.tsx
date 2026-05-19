import { DAISY_THEMES, DEFAULT_THEME, THEME_STORAGE_KEY } from "@/lib/constants";

const themeList = JSON.stringify(DAISY_THEMES);
const storageKey = JSON.stringify(THEME_STORAGE_KEY);
const defaultTheme = JSON.stringify(DEFAULT_THEME);

export function ThemeScript() {
  const script = `
(function() {
  try {
    var themes = ${themeList};
    var stored = localStorage.getItem(${storageKey});
    var theme = themes.indexOf(stored) >= 0 ? stored : ${defaultTheme};
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
