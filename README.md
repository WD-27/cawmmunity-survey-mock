# Manifesto survey: layout mock for cawmmunity.tech

A local-only mock of how the 14 open questions could be asked on the Journal page.
It does not change the site's own files. A small proxy adds three files to every page of a locally running preview.
Nothing is sent anywhere: answers are kept in the browser's localStorage, so the numbers are not real.

## Try it

1. Run your usual local preview of the site (for example on port 34811).
2. In this folder: `UP=34811 PORT=34812 node proxy.mjs` (Node 18 or later, no packages needed).
3. Open http://127.0.0.1:34812/#journal

To start over, clear the site's localStorage keys that begin with `mock-survey-`.

## Files

| File | What it holds |
| --- | --- |
| `questions.js` | All wording, in Japanese and English: the 14 questions, options, examples, manifesto quotes and notes. Edit this file to change any text. |
| `card.js` | Behaviour only: the card, question windows, thank-you and results screens, the tally box, back navigation. |
| `card.css` | Styles for the above. |
| `proxy.mjs` | The local proxy that adds the files above to each page. |
| `check-quotes.mjs` | Checks every manifesto quote in `questions.js` against the pinned manifesto: `node check-quotes.mjs questions.js manifesto-pinned.md` |

## Notes

- Question 05 shows sample numbers and sample reasons so the layout can be seen with data. The other questions start empty.
- "Post without signing in" only adds to the local tally: one answer per question per browser, and a new answer replaces the old one.
- "Sign in and post" opens the site's own post box with the answer filled in. It is counted only when the post is published.
- A real version needs storage and a server-side tally on the site. That part is not in this mock.
- The mock also shows the Hold'em tab as "Games" (`renameGames()` in `card.js`). Remove it if not wanted.
