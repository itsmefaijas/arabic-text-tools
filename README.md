# Arabic Text Tools

A small toolbox for everyday Arabic text work in the Gulf: cleaning names for spreadsheets, matching search terms, switching digit styles on invoices and preparing Arabic for design tools.

**Live demo:** https://itsmefaijas.github.io/arabic-text-tools/

## Tools

- Remove tashkeel (harakat) and tatweel
- Normalise letters for search and data matching (أ إ آ → ا, ى → ي, ؤ → و, ئ → ي, Persian ک ی → ك ي)
- Convert digits between 0-9, Arabic-Indic ٠-٩ and Persian ۰-۹ (with ٫ decimal mark)
- Romanise Arabic (simple, or with ḥ ṣ ʿ ā marks); reads short vowels and shadda when present
- Word, letter, sentence and tashkeel counts, plus the most used words
- "Fix broken Arabic": joins letters into presentation forms and reverses them for tools that cannot shape Arabic

## Use the library

```js
const Ar = require('./ar.js');
Ar.normalize('أَحْمَد');        // 'احمد'
Ar.digits('١٢٫٥', 'western');  // '12.5'
Ar.transliterate('مُحَمَّد');   // 'muhammad'
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
