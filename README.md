# Hruthik Reddy Allam: portfolio

A plain website: HTML, CSS and JavaScript. Nothing to install and nothing to build.
Double-click `index.html` to open it.

## Where things are

| To change | Open |
| --- | --- |
| Any text, link or project | `index.html` (each section starts with a comment naming it) |
| Colours, fonts, spacing | `css/style.css` (colours are the first block, one set for dark and one for light) |
| LeetCode numbers and chart | run the command below |
| Résumé | replace `assets/Hruthik-Reddy-Allam-Resume.pdf`, keeping the same file name |
| Screenshots | `assets/img/` |
| The interactive case | `js/case-engine.js` is the logic, `js/case-demo.js` the drawing |

## Update the LeetCode numbers

    node tools/update-leetcode.mjs

This reads your public profile and rewrites `js/leetcode-data.js`. The chart, the table and the numbers in the text follow.

## Add your photo

Save a square picture as `assets/img/me.jpg`. In `index.html`, search for `me.jpg` and follow the note there.

## Add a project

1. In `index.html`, copy one whole `<article class="file">` block. Change its text, links and images, and give `id` and `data-case` a new short name, for example `id="file-chess"` and `data-case="chess"`. Use the same name in its `#/chess` links. `--stage` is the colour behind the screenshot.
2. Near the end of the file, copy one `<template>` block and name it to match: `id="case-chess"`.

The tabs, the Next project button and the Jump to box pick it up by themselves.

## Publish a change

The site is live at https://hruthik-reddy-allam.github.io, served by GitHub Pages from the `main` branch.
Commit and push to `main`, and the site updates by itself, usually within a few minutes.

If the address ever changes, update the `og:image` address near the top of `index.html`, so the picture still shows when you share the link.
