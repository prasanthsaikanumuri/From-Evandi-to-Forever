# From Evandi to Forever
Sai Prasanth and Ramya | New Year 2027

This is the standalone static version of the interactive love story. It includes the original site HTML, CSS and JavaScript, 28 selected photographs and all three original instrumental soundtrack segments. No server, build tools or API keys are required.

## Preview on your computer
1. Extract the ZIP into a folder.
2. Open index.html in a modern browser.
3. Enter the surprise password: Evandi.
4. Tap to begin so the soundtrack can play.
For an HTTP-based local preview, run `python3 -m http.server 8000` from the extracted folder, then visit http://localhost:8000.

## Publish on GitHub Pages
1. Sign in to GitHub and create a repository, for example from-evandi-to-forever.
2. Extract this ZIP. Upload the contents of the extracted folder (not the ZIP itself) to the repository's main branch. Keep index.html at the repository root, and keep the photos/ and music/ folders intact.
3. Open the repository's Settings > Pages.
4. Under Build and deployment, select Deploy from a branch. Choose main and /(root), and Save.
5. Wait until GitHub Pages displays your published URL. A project site generally uses https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/.
6. Open the URL, test the password and tap through the story on your phone before sharing.

Official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Important privacy information
This website is entirely client-side. The surprise gate is not real authentication: someone could inspect the source, bypass it, or access the photos directly. A public GitHub repository also exposes the source and assets. Only publish if you and Ramya are comfortable with that, and use a genuinely access-controlled host if the photos must remain private.

## Editing
- index.html: page structure
- style.css: theme, responsive layout and animations
- story.js: password, poem, story, interactions, 2027 IST countdown and finale
- photos/: original images
- music/: three soundtrack segments

The live countdown targets January 1, 2027, 00:00 IST. After that it changes to the permanent greeting. The interactive 10-second countdown remains available.
