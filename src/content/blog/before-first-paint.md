---
title: Switching themes before the first paint
description: How a small script and a CSS media query keep a saved colour choice from flashing on reload.
date: 2026-12-22
category: Design
tags: [CSS, Accessibility]
---
Try setting a website to dark mode while your phone is in light mode. Now refresh. If the screen turns white for an instant, the page probably applied your preference after the browser had already painted the default colours.

## Start with the device

The simplest way to follow the device is to let CSS do it. A media query also responds if the system switches themes while the page is open.

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    color-scheme: dark;
    --bg: #000004;
    --ink: #fbfef9;
  }
}
```

The important part is the selector. Once the visitor picks a theme, the system preference steps aside.

## Read the saved choice early

On this site a short inline script in the document head reads the saved value before the body is visible. It accepts only light or dark. If storage is blocked, the browser falls back to the CSS rules.

## Check the second visit

Test both directions. Set the device to dark and the site to light, then reverse them. Reload each time with the browser cache disabled. That makes a late colour change much easier to spot.
