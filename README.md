# NayeemPDF
Offline, lightweight document scanner PWA: camera/gallery -> auto-crop (drag corners to fine-tune) -> clean-up filter -> multi-page PDF saved on your phone. No libraries, no internet needed after first load.

## Publish with GitHub Pages (free)
1. github.com -> New repository -> name `NayeemPDF` -> Public -> Create.
2. "uploading an existing file" -> drag ALL files and the `icons` folder (keep structure) -> Commit.
3. Settings -> Pages -> Source: Deploy from a branch -> Branch: main, folder /(root) -> Save.
4. After ~1 minute open https://YOUR-USERNAME.github.io/NayeemPDF/ on your phone (with internet, once).
5. Chrome (Android): menu -> Install app / Add to Home screen. Safari (iPhone): Share -> Add to Home Screen.
6. Turn on airplane mode and test: it should still open and work.

## Updating
Edit a file on GitHub, commit, then change `V='nayeempdf-v1'` in sw.js to `v2` so phones refresh the cache.
