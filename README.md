# Sermon Quote Cards

A free, open-source tool that turns one strong line from a sermon into a clean, downloadable social media card — plus a ready-to-post caption.

It is built for church media teams, especially small and volunteer teams who design, post, and do everything else on a Sunday. No design software, no sign-up, no internet needed after the page loads.

## Who it helps

- Church media volunteers who need a quote card fast, between services
- Pastors and ministry teams sharing one line from the week's message
- Anyone posting sermon quotes who wants consistent, readable cards

## How to use

**Option 1 — just open the file.** Download this project and open `index.html` in any modern browser. It works offline, straight from your computer or phone.

**Option 2 — GitHub Pages.** If this repository has GitHub Pages enabled, open the Pages link for this repo and use the tool in your browser. Nothing you type is sent anywhere — the card is drawn on your own device.

Then:

1. Type or paste the quote. Shorter quotes read better on a card.
2. Add the speaker, sermon title, church name, and an optional scripture reference.
3. Pick a theme (deep green, warm cream, dark, or light) and a size — square 1080 × 1080 for most feeds, or portrait 1080 × 1350 to take up more of the screen.
4. Click **Download PNG**.
5. Click **Copy caption** and paste the ready-made caption into your post.

The example text is only a starting point — replace every field with your own.

## Features

- Live preview as you type
- Automatic text wrapping and font-size fitting, so long quotes never overflow the card
- Four plain-colour themes in a deep green, warm cream, and gold family, plus dark and light
- Square (1:1) and portrait (4:5) sizes at full social-media resolution
- One-click PNG download
- Caption generator with hashtags, built from the same inputs
- No dependencies, no build step, no external fonts or requests — plain HTML, CSS, and JavaScript
- Accessible labels, keyboard-friendly controls, and a layout that works on phones

## Development

There is nothing to install. Edit `index.html`, `styles.css`, or `app.js` and refresh the page.

Run the tests for the text-fitting and caption logic with Node.js:

```bash
node --test
```

## Roadmap

Ideas, in rough order. Contributions toward any of these are welcome:

- [ ] Landscape 1920 × 1080 size for screens and YouTube community posts
- [ ] Optional speaker photo on the card, handled entirely on the device
- [ ] More themes, including a high-contrast option
- [ ] Save your church name and theme between visits (local storage only)
- [ ] A small set of starter quote prompts for teams mining a sermon transcript
- [ ] Translations of the interface

## Contributing

Bug reports, theme ideas, and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get started. Please keep the tool dependency-free and offline-capable — that is the point of it.

## Licence

MIT — see [LICENSE](LICENSE). Use it in your church, share it with another media team, or build on it. A credit is appreciated but not required.
