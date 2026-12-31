# Happy Together

Made with ❤️ by your Baka

## Song
Put your copy of the song in this folder, next to `index.html`, named exactly `song.mp3`:

```
happy-together-hny-2027/
├── index.html
├── song.mp3      <- here
├── letter.txt
├── jokes.txt
├── love.js
├── love.css
└── flower-src/
```

The **Music** button appears once the file is found. Music starts on the first tap.
A commercial song on a public site can be taken down for copyright.

## Test on your computer
```
cd ~/Desktop/project/happy-together-hny-2027
python3 -m http.server 8765
```
Open http://localhost:8765 (not the `index.html` file). Tap once to start the music. Ctrl+C stops the server.
If an edit doesn't show, hard refresh with Cmd+Shift+R.

## Make it yours
- **Letter:** `letter.txt`. Line breaks show as you type them.
- **Jokes:** `jokes.txt`, numbered, with a blank line between jokes:
  ```
  1. First joke

  2. Second joke
  ```
- **Days together counter:** set `TOGETHER_SINCE` near the top of `love.js`, e.g. `'2025-03-14'`.

Save, then refresh the page.

## Deploy (GitHub Pages, sighedquest/placeholder-website)
The repository is public: anyone can read the letter and jokes and download the song.

First time:
```
cd ~/Desktop/project
gh repo clone sighedquest/placeholder-website pw-deploy
cd pw-deploy
git checkout -b happy-together
rsync -a --exclude node_modules --exclude dist --exclude .DS_Store ../happy-together-hny-2027 .
git add happy-together-hny-2027
git commit -m "Add Happy Together"
git push -u origin happy-together
gh pr create --base main --title "Add Happy Together" --body "New page: /happy-together-hny-2027/"
gh pr merge --merge --delete-branch
gh api -X POST repos/sighedquest/placeholder-website/pages -f "source[branch]=main" -f "source[path]=/"
```
Live at https://www.sighedquest.in/happy-together-hny-2027/

Later updates:
```
cd ~/Desktop/project/pw-deploy
git checkout main && git pull
git checkout -b update
rsync -a --exclude node_modules --exclude dist --exclude .DS_Store ../happy-together-hny-2027 .
git add happy-together-hny-2027
git commit -m "Update Happy Together"
git push -u origin update
gh pr create --base main --fill
gh pr merge --merge --delete-branch
```
Names are case-sensitive online: `song.mp3`, not `Song.MP3`.

## Change the rose or the phrases
Phrases are in `flower-src/src/utils/languageData.json`. You need Node.js:

```
cd flower-src
npm ci
npm run ship
```

This rewrites `index.html`, so don't edit that file by hand.
If new letters look odd, the trimmed fonts need rebuilding with `flower-src/tools/build_fonts.py`.
