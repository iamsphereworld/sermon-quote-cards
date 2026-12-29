"use strict";

/*
 * Sermon Quote Cards
 * A dependency-free tool that turns a sermon quote into a downloadable
 * social media card, plus a ready-to-post caption.
 *
 * The pure helpers (wrapText, fitFontSize, buildCaption, slugify) are
 * exported for Node tests. The browser wiring only runs in a browser.
 */

var THEMES = {
  green: { bg: "#123f31", text: "#f7f1e3", accent: "#c9a24b", muted: "#cfc4a4", rule: "#c9a24b" },
  cream: { bg: "#f7f1e3", text: "#123f31", accent: "#b98a2f", muted: "#6b6350", rule: "#b98a2f" },
  dark:  { bg: "#171a18", text: "#f2efe6", accent: "#c9a24b", muted: "#a9a294", rule: "#c9a24b" },
  light: { bg: "#ffffff", text: "#1d2421", accent: "#b98a2f", muted: "#5c665f", rule: "#b98a2f" }
};

var SIZES = {
  square:   { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 }
};

var SERIF = 'Georgia, "Times New Roman", Times, serif';
var SANS = '"Helvetica Neue", Arial, sans-serif';

/**
 * Split text into lines that fit maxWidth, using a measure function.
 * measure(text) must return the rendered width in the same units as maxWidth.
 * Words longer than a full line are hard-split so nothing ever overflows.
 */
function wrapText(text, maxWidth, measure) {
  var words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (words.length === 0) return [];
  var lines = [];
  var line = "";

  function pushWord(word) {
    // Hard-split a single word that is wider than a whole line.
    while (measure(word) > maxWidth && word.length > 1) {
      var cut = word.length - 1;
      while (cut > 1 && measure(word.slice(0, cut)) > maxWidth) cut -= 1;
      lines.push(word.slice(0, cut));
      word = word.slice(cut);
    }
    return word;
  }

  words.forEach(function (word) {
    var candidate = line ? line + " " + word : word;
    if (measure(candidate) <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = pushWord(word);
    }
  });
  if (line) lines.push(line);
  return lines;
}

/**
 * Find the largest font size (between minSize and maxSize) at which the
 * wrapped text fits inside maxWidth x maxHeight.
 * measureAt(text, fontSize) returns rendered width at that size.
 * Returns { fontSize, lines, lineHeight }.
 */
function fitFontSize(text, options) {
  var maxWidth = options.maxWidth;
  var maxHeight = options.maxHeight;
  var maxSize = options.maxSize;
  var minSize = options.minSize || 28;
  var lineHeightRatio = options.lineHeightRatio || 1.25;
  var measureAt = options.measureAt;

  for (var size = maxSize; size >= minSize; size -= 2) {
    var lines = wrapText(text, maxWidth, function (t) { return measureAt(t, size); });
    var lineHeight = size * lineHeightRatio;
    if (lines.length * lineHeight <= maxHeight) {
      return { fontSize: size, lines: lines, lineHeight: lineHeight };
    }
  }
  var fallbackLines = wrapText(text, maxWidth, function (t) { return measureAt(t, minSize); });
  return { fontSize: minSize, lines: fallbackLines, lineHeight: minSize * lineHeightRatio };
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function hashtag(text) {
  var words = clean(text).replace(/[^a-zA-Z0-9 ]/g, "").split(" ").filter(Boolean);
  if (words.length === 0) return "";
  return "#" + words.map(function (w) {
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join("");
}

/** Build a ready-to-post caption from the same inputs as the card. */
function buildCaption(input) {
  var quote = clean(input.quote);
  var speaker = clean(input.speaker);
  var sermon = clean(input.sermon);
  var church = clean(input.church);
  var scripture = clean(input.scripture);

  var parts = [];
  if (quote) parts.push('"' + quote + '"');
  var attribution = [speaker, sermon ? "— " + sermon : ""].filter(Boolean).join(" ");
  if (attribution) parts.push(attribution);
  if (scripture) parts.push(scripture);
  if (church) parts.push("Join us this Sunday at " + church + ". You are welcome here.");

  var tags = ["#SermonQuote", "#ChurchMedia", hashtag(church), hashtag(sermon)]
    .filter(function (tag, index, all) { return tag && all.indexOf(tag) === index; });
  if (tags.length) parts.push(tags.join(" "));

  return parts.join("\n\n");
}

function slugify(text) {
  var slug = clean(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug.slice(0, 60) || "sermon-quote";
}

/* ---------------- Browser wiring (skipped in Node) ---------------- */

function drawCard(canvas, input) {
  var size = SIZES[input.size] || SIZES.square;
  var theme = THEMES[input.theme] || THEMES.green;
  canvas.width = size.width;
  canvas.height = size.height;

  var ctx = canvas.getContext("2d");
  var W = size.width;
  var H = size.height;
  var margin = 96;
  var contentWidth = W - margin * 2;

  // Background: one plain colour, no gradients.
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Thin inner frame.
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Eyebrow: sermon title.
  var sermon = clean(input.sermon).toUpperCase();
  if (sermon) {
    ctx.fillStyle = theme.accent;
    ctx.font = "600 34px " + SANS;
    var eyebrow = sermon;
    while (ctx.measureText(eyebrow).width > contentWidth && eyebrow.length > 4) {
      eyebrow = eyebrow.slice(0, -2).trim() + "…";
    }
    drawSpacedText(ctx, eyebrow, W / 2, margin + 56, 6);
  }

  // Decorative quote mark.
  ctx.fillStyle = theme.accent;
  ctx.font = "160px " + SERIF;
  ctx.fillText("“", W / 2, margin + 190);

  // Quote, auto-fitted so it never overflows.
  var quoteTop = margin + 250;
  var footerReserve = 300;
  var quoteAreaHeight = H - quoteTop - footerReserve;
  var fit = fitFontSize(clean(input.quote) || "Your quote here", {
    maxWidth: contentWidth,
    maxHeight: quoteAreaHeight,
    maxSize: 84,
    minSize: 34,
    lineHeightRatio: 1.28,
    measureAt: function (t, fontSize) {
      ctx.font = fontSize + "px " + SERIF;
      return ctx.measureText(t).width;
    }
  });

  ctx.fillStyle = theme.text;
  ctx.font = fit.fontSize + "px " + SERIF;
  var blockHeight = fit.lines.length * fit.lineHeight;
  var y = quoteTop + (quoteAreaHeight - blockHeight) / 2 + fit.fontSize;
  fit.lines.forEach(function (line) {
    ctx.fillText(line, W / 2, y);
    y += fit.lineHeight;
  });

  // Gold rule above the footer.
  var ruleY = H - margin - 168;
  ctx.fillStyle = theme.rule;
  ctx.fillRect(W / 2 - 60, ruleY, 120, 4);

  // Speaker.
  var speaker = clean(input.speaker);
  if (speaker) {
    ctx.fillStyle = theme.text;
    ctx.font = "bold 44px " + SERIF;
    ctx.fillText(truncateToWidth(ctx, speaker, contentWidth), W / 2, ruleY + 72);
  }

  // Church + scripture line.
  var footerBits = [clean(input.church), clean(input.scripture)].filter(Boolean);
  if (footerBits.length) {
    ctx.fillStyle = theme.muted;
    ctx.font = "32px " + SANS;
    ctx.fillText(truncateToWidth(ctx, footerBits.join("  ·  "), contentWidth), W / 2, ruleY + 128);
  }
}

function truncateToWidth(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  var trimmed = text;
  while (trimmed.length > 4 && ctx.measureText(trimmed + "…").width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed.trim() + "…";
}

/** Draw letter-spaced text centred on x (canvas has no letter-spacing everywhere). */
function drawSpacedText(ctx, text, centreX, y, spacing) {
  var widths = text.split("").map(function (ch) { return ctx.measureText(ch).width; });
  var total = widths.reduce(function (a, b) { return a + b; }, 0) + spacing * (text.length - 1);
  var x = centreX - total / 2;
  var previousAlign = ctx.textAlign;
  ctx.textAlign = "left";
  text.split("").forEach(function (ch, i) {
    ctx.fillText(ch, x, y);
    x += widths[i] + spacing;
  });
  ctx.textAlign = previousAlign;
}

function readInput(form) {
  return {
    quote: form.quote.value,
    speaker: form.speaker.value,
    sermon: form.sermon.value,
    church: form.church.value,
    scripture: form.scripture.value,
    theme: form.theme.value,
    size: form.size.value
  };
}

function init() {
  var form = document.getElementById("editor");
  var canvas = document.getElementById("card");
  var captionBox = document.getElementById("caption");
  var quoteCount = document.getElementById("quote-count");
  var downloadStatus = document.getElementById("download-status");
  var copyStatus = document.getElementById("copy-status");
  var defaults = readInput(form);

  function render() {
    var input = readInput(form);
    drawCard(canvas, input);
    captionBox.value = buildCaption(input);
    quoteCount.textContent = String(form.quote.value.length);
    canvas.setAttribute(
      "aria-label",
      "Preview of sermon quote card: " + (clean(input.quote) || "empty quote")
    );
  }

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", function (event) { event.preventDefault(); });

  document.getElementById("download").addEventListener("click", function () {
    var input = readInput(form);
    var filename = slugify(input.sermon || input.quote) + "-quote-card.png";
    var link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
    downloadStatus.textContent = "Downloaded " + filename;
  });

  document.getElementById("reset").addEventListener("click", function () {
    form.quote.value = defaults.quote;
    form.speaker.value = defaults.speaker;
    form.sermon.value = defaults.sermon;
    form.church.value = defaults.church;
    form.scripture.value = defaults.scripture;
    form.theme.value = defaults.theme;
    form.size.value = defaults.size;
    downloadStatus.textContent = "";
    copyStatus.textContent = "";
    render();
  });

  document.getElementById("copy-caption").addEventListener("click", function () {
    function done() { copyStatus.textContent = "Caption copied. Paste it into your post."; }
    function fallback() {
      captionBox.focus();
      captionBox.select();
      try {
        document.execCommand("copy");
        done();
      } catch (err) {
        copyStatus.textContent = "Copy did not work here — select the caption text and copy it manually.";
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(captionBox.value).then(done, fallback);
    } else {
      fallback();
    }
  });

  render();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    THEMES: THEMES,
    SIZES: SIZES,
    wrapText: wrapText,
    fitFontSize: fitFontSize,
    buildCaption: buildCaption,
    hashtag: hashtag,
    slugify: slugify,
    clean: clean
  };
}
