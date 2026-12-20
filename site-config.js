// Looma release identifiers. Update these values when publishing a new series.
const LOOMA_VERSION=Object.freeze({site:'1.26.1',pc:'1.77',mobile:'1.77m',mobileEdition:'Looma mobile edition'});
window.LOOMAVERSION=LOOMA_VERSION;
document.querySelectorAll('[data-current-version]').forEach(el=>{const key=el.dataset.currentVersion;if(Object.hasOwn(LOOMA_VERSION,key))el.textContent=LOOMA_VERSION[key]});
document.querySelectorAll('[data-mobile-edition]').forEach(el=>el.textContent=LOOMA_VERSION.mobileEdition);
document.querySelectorAll('[data-mobile-series]').forEach(el=>el.textContent=LOOMA_VERSION.mobileEdition+'｜'+LOOMA_VERSION.mobile.replace(/m$/,'')+'シリーズ');
document.querySelectorAll('[data-download-pc]').forEach(el=>{el.href='looma-v1_'+LOOMA_VERSION.pc.slice(2).replace('.','_')+'.html';if(el.hasAttribute('download'))el.download='Looma-v1_'+LOOMA_VERSION.pc.slice(2).replace('.','_')+'.html'});
document.querySelectorAll('[data-mobile-link]').forEach(el=>el.href='looma-mobile-edition/');
document.querySelectorAll('[data-mobile-zip]').forEach(el=>el.href='looma-mobile-edition.zip');
