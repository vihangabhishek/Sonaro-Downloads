'use strict';
// All download links use a verified stable release asset; markup supplies an offline fallback.
const repo = 'vihangabhishek/Sonaro-Downloads';
const links = document.querySelectorAll('[data-apk]');
const status = document.getElementById('release');
const tags = document.querySelectorAll('.release-tag');
const sourceLinks = document.querySelectorAll('[data-source]');
const prefix = 'https://github.com/' + repo + '/releases/download/';
fetch('https://api.github.com/repos/' + repo + '/releases/latest', {headers:{Accept:'application/vnd.github+json'}})
  .then(response => response.ok ? response.json() : null)
  .then(release => {
    if (!release || !/^v?\d+\.\d+\.\d+$/.test(release.tag_name) || !Array.isArray(release.assets)) return;
    const valid = asset => typeof asset.browser_download_url === 'string' && asset.browser_download_url.startsWith(prefix);
    const apk = release.assets.find(asset => /^Sonaro.*arm64.*\.apk$/i.test(asset.name) && valid(asset))
      || release.assets.find(asset => /^Sonaro.*\.apk$/i.test(asset.name) && valid(asset));
    if (!apk) return;
    links.forEach(link => { link.href = apk.browser_download_url; });
    tags.forEach(tag => { tag.textContent = release.tag_name; });
    if (status) status.textContent = release.tag_name + ' · ' + (apk.size / 1048576).toFixed(1) + ' MB · Android 8.0+';
    const source = release.assets.find(asset => /^Sonaro.*Source\.zip$/i.test(asset.name) && valid(asset));
    if (source) sourceLinks.forEach(link => { link.href = source.browser_download_url; link.textContent = 'Download source ↗'; });
  }).catch(() => { /* A static, tested download remains available. */ });

// Content is visible without JavaScript, including for reduced-motion users.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, {threshold:0.08});
  document.querySelectorAll('.reveal').forEach(node => observer.observe(node));
}
