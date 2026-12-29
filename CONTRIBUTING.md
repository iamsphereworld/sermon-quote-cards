# Contributing to Sermon Quote Cards

Thank you for helping church media teams. This project is intentionally small: plain HTML, CSS, and JavaScript, with no dependencies and no build step. Please keep it that way.

## Getting started

1. Fork the repository and clone your fork.
2. Open `index.html` in a browser. That is the whole setup.
3. Make your change, then refresh the page to see it.
4. Run the tests before opening a pull request:

   ```bash
   node --test
   ```

## Ground rules

- **Offline first.** No external fonts, scripts, trackers, or network requests. The tool must work from a downloaded folder with no internet.
- **No dependencies.** If a change needs a library, it probably does not belong here.
- **Plain colours.** Themes are flat colours with strong contrast. No gradients.
- **Accessible.** Every input keeps a label, controls stay keyboard-friendly, and text on cards must remain readable at thumbnail size.
- **Respect the words.** Never alter a user's quote text. Wrapping and sizing may change; the words may not.
- **Tests for logic.** Changes to wrapping, fitting, or caption generation need a test in `test/`.

## Suggesting a theme

Open an issue with the background, text, and accent colours, and a screenshot of a card in that theme. Check that the quote text has strong contrast against the background.

## Reporting a bug

Tell us your browser, the size and theme you picked, and the quote length. A screenshot of the card helps a lot. Please do not include anyone's private information in a report.

## Pull requests

Keep each pull request to one change, describe what it does and why, and note how you tested it. Small, clear changes get merged fastest.
