# Sonaro for Android

Download the latest Android preview from [GitHub Releases](https://github.com/vihangabhishek/Sonaro-Downloads/releases). The download website is hosted by GitHub Pages from `main /docs`. The Android source project is maintained in the separate private Sonaro repository.

## Manage releases

Sign in to GitHub as `vihangabhishek` (or an authorized maintainer). Use **Releases → Draft a new release**, create a stable tag such as `v0.1.2`, and attach exactly one `Sonaro*.apk`. The APK must be signed with the same certificate as the installed build and use a higher Android version code for an in-place update. The site and the Android updater use the latest public stable release automatically.

Edit `docs/` on `main` to change the website. The **Release admin on GitHub** link sends maintainers to GitHub, where account sign-in and repository permissions control access.
