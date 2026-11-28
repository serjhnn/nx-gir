# Send a translation from a computer with ChatGPT

theme: tech

The same way as on a phone, now on a computer: you need no git and no command, ChatGPT opens a pull request for you, a proposal to add your file to the nxGir repository. The owner reads it and, if it is good, adds it to the site. The video shows every step.

![Sending a translation from a computer with ChatGPT](youtube:s__0FbfiIls pc-pr-video.jpg)

## What you need

- A free account on GitHub (github.com).
- ChatGPT in the browser, with the GitHub plugin added and signed in to your GitHub account.

The steps of the setup, with pictures, are in the post for the phone. On a computer they are the same.

[Send a translation from your phone with ChatGPT](#/blog/chatgpt-pull-request)

## The test

Start a new chat and write:

```
please make a test pull request with my name to the serjhnn/nx-gir project
```

Use the name you want to be credited with. ChatGPT asks before it does anything on GitHub: read it and press Allow. In a test only one file changes by two lines, and nothing is merged into the main branch.

## A real translation

When the test works, tell ChatGPT which part of which book you want to translate, and ask it to follow "TRANSLATION_GUIDE.md", put the file in "books/ashkharhabar/", add a line with the status "machine" to "books/TRANSLATIONS.tsv" and create a pull request.

Your translation appears on the site only after the author of the site has approved the pull request.

Translations are published under the CC BY-SA 4.0 license (details in "CONTRIBUTING.md"). By sending a translation you agree to the terms of this license.
