---
title: One Markdown file, three ways to read it
description: Building an article page, a blog index and an RSS entry from the same Astro collection.
date: 2026-12-21
category: Development
tags: [Astro, Markdown]
---
A blog post appears in several places here. Its title sits on the homepage, its summary appears in a feed reader and its full text lives at a permanent URL. Editing three copies would make it easy to leave an old title behind.

## Start with the collection

Each Markdown file holds a title, description, date, category and tags. Astro checks those fields during the build. A missing description becomes a build error while the article is still on my machine.

## Filter once

The homepage, blog index and RSS endpoint use the same list of published posts. The article route uses that list too. A draft therefore has no public page to discover through a guessed URL.

## Check the result

Open the [RSS feed](/rss.xml) and compare the latest title with the [blog index](/blog/). Both come from the same field. The reader can choose where to follow along.
