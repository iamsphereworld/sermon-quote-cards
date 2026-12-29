"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { wrapText, fitFontSize, buildCaption, hashtag, slugify, THEMES, SIZES } = require("../app.js");

// Simple deterministic measure: every character is 10 units wide.
const measure10 = (text) => text.length * 10;

test("wrapText keeps short text on one line", () => {
  assert.deepEqual(wrapText("God is faithful", 500, measure10), ["God is faithful"]);
});

test("wrapText wraps at word boundaries within maxWidth", () => {
  const lines = wrapText("Faith is trusting God while the rain is still falling", 200, measure10);
  assert.ok(lines.length > 1);
  for (const line of lines) assert.ok(measure10(line) <= 200, line);
  assert.equal(lines.join(" "), "Faith is trusting God while the rain is still falling");
});

test("wrapText hard-splits a word wider than a whole line", () => {
  const lines = wrapText("Supercalifragilisticexpialidocious", 100, measure10);
  assert.ok(lines.length > 1);
  for (const line of lines) assert.ok(measure10(line) <= 100, line);
  assert.equal(lines.join(""), "Supercalifragilisticexpialidocious");
});

test("wrapText handles empty and messy whitespace", () => {
  assert.deepEqual(wrapText("", 100, measure10), []);
  assert.deepEqual(wrapText("   ", 100, measure10), []);
  assert.deepEqual(wrapText("  God   is\n faithful ", 500, measure10), ["God is faithful"]);
});

test("fitFontSize shrinks long quotes until they fit the box", () => {
  const longQuote = "word ".repeat(60).trim();
  const fit = fitFontSize(longQuote, {
    maxWidth: 888,
    maxHeight: 400,
    maxSize: 84,
    minSize: 34,
    lineHeightRatio: 1.28,
    measureAt: (text, fontSize) => text.length * fontSize * 0.5
  });
  assert.ok(fit.fontSize < 84);
  assert.ok(fit.lines.length * fit.lineHeight <= 400);
});

test("fitFontSize keeps short quotes at the maximum size", () => {
  const fit = fitFontSize("God is faithful.", {
    maxWidth: 888,
    maxHeight: 400,
    maxSize: 84,
    minSize: 34,
    measureAt: (text, fontSize) => text.length * fontSize * 0.5
  });
  assert.equal(fit.fontSize, 84);
  assert.deepEqual(fit.lines, ["God is faithful."]);
});

test("buildCaption includes quote, speaker, sermon, scripture, church and tags", () => {
  const caption = buildCaption({
    quote: "Faith is trusting God in the storm.",
    speaker: "Pastor Example",
    sermon: "Trusting God in the Storm",
    church: "Example Church",
    scripture: "Psalm 46:1"
  });
  assert.match(caption, /"Faith is trusting God in the storm\."/);
  assert.match(caption, /Pastor Example — Trusting God in the Storm/);
  assert.match(caption, /Psalm 46:1/);
  assert.match(caption, /Join us this Sunday at Example Church\./);
  assert.match(caption, /#SermonQuote/);
  assert.match(caption, /#ExampleChurch/);
});

test("buildCaption omits empty fields cleanly", () => {
  const caption = buildCaption({ quote: "God is faithful.", speaker: "", sermon: "", church: "", scripture: "" });
  assert.equal(caption, '"God is faithful."\n\n#SermonQuote #ChurchMedia');
});

test("hashtag and slugify normalise text", () => {
  assert.equal(hashtag("The Afternoon Church!"), "#TheAfternoonChurch");
  assert.equal(hashtag(""), "");
  assert.equal(slugify("Trusting God in the Storm"), "trusting-god-in-the-storm");
  assert.equal(slugify("!!!"), "sermon-quote");
});

test("themes and sizes cover the promised options", () => {
  assert.deepEqual(Object.keys(THEMES).sort(), ["cream", "dark", "green", "light"]);
  assert.deepEqual(SIZES.square, { width: 1080, height: 1080 });
  assert.deepEqual(SIZES.portrait, { width: 1080, height: 1350 });
});
