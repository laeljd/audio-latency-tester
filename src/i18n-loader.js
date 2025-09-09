// i18n-loader.js
const i18nFiles = {
    en: 'i18n.en.json',
    pt: 'i18n.pt.json'
};
let currentLang = 'pt';
async function loadI18n(lang) {
    const res = await fetch(i18nFiles[lang]);
    const dict = await res.json();
    // Troca todos os elementos com atributo i18n
    document.querySelectorAll('[i18n]').forEach(el => {
        const key = el.getAttribute('i18n');
        if (dict[key] !== undefined) {
            el.textContent = dict[key];
        }
    });
}
document.getElementById('lang-en').onclick = () => { currentLang = 'en'; loadI18n('en'); };
document.getElementById('lang-pt').onclick = () => { currentLang = 'pt'; loadI18n('pt'); };
loadI18n(currentLang);
