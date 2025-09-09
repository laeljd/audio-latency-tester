// i18n-loader.js
const i18nFiles = {
    en: 'i18n.en.json',
    pt: 'i18n.pt.json'
};
let currentLang = 'pt';
async function loadI18n(lang) {
    const res = await fetch(i18nFiles[lang]);
    const dict = await res.json();
    document.getElementById('label-title').textContent = dict.title;
    document.getElementById('label-description').textContent = dict.description;
    document.getElementById('label-bpm').textContent = dict.bpm;
    document.getElementById('label-beatCount').textContent = dict.beatCount;
    document.getElementById('label-selectSound').textContent = dict.selectSound;
    document.getElementById('label-sound0').textContent = dict.sound0;
    document.getElementById('label-sound1').textContent = dict.sound1;
    document.getElementById('label-sound2').textContent = dict.sound2;
    document.getElementById('label-sound3').textContent = dict.sound3;
    document.getElementById('label-latency').textContent = dict.latency;
    document.getElementById('label-latencyAvg').textContent = dict.latencyAvg;
    document.getElementById('label-tap').textContent = dict.tap;
    document.getElementById('label-stop').textContent = dict.stop;
}
document.getElementById('lang-en').onclick = () => { currentLang = 'en'; loadI18n('en'); };
document.getElementById('lang-pt').onclick = () => { currentLang = 'pt'; loadI18n('pt'); };
loadI18n(currentLang);
