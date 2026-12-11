'use strict';
const repo = 'vihangabhishek/Sonaro-Downloads';
const download = document.getElementById('download');
const detail = document.getElementById('release');
fetch('https://api.github.com/repos/' + repo + '/releases/latest', {
  headers: { Accept: 'application/vnd.github+json' }
}).then(response => response.ok ? response.json() : null).then(release => {
  if (!release || !/^v?\d+\.\d+\.\d+$/.test(release.tag_name) || !Array.isArray(release.assets)) return;
  const apk = release.assets.find(asset =>
    /^Sonaro.*\.apk$/i.test(asset.name) &&
    typeof asset.browser_download_url === 'string' &&
    asset.browser_download_url.startsWith('https://github.com/' + repo + '/releases/download/'));
  if (!apk) return;
  download.href = apk.browser_download_url;
  download.textContent = 'Download APK ↓';
  detail.textContent = release.tag_name + ' · ' + (apk.size / 1048576).toFixed(1) + ' MB · Android 8.0 or later';
}).catch(() => {});
