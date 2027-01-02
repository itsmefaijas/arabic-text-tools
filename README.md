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
- Fix text typed with the wrong keyboard (`hgsghl ugd;l` → السلام عليكم, and back)
- Arabizi (chat Arabic with 3, 7, 5, 2) to Arabic letters: `7abibi` → حبيبي
- Find a word or name ignoring tashkeel and alef forms, with every match highlighted
- Add right-to-left marks so mixed Arabic and English keeps its order in WhatsApp, or remove hidden direction marks
- Keep only the Arabic or only the English parts
- Download each line with its normalised and romanised form as a spreadsheet (.csv)

## Use the library

```js
const Ar = require('./ar.js');
Ar.normalize('أَحْمَد');        // 'احمد'
Ar.digits('١٢٫٥', 'western');  // '12.5'
Ar.transliterate('مُحَمَّد');   // 'muhammad'
Ar.fixKeyboard('hgsghl');      // 'السلام'
Ar.arabizi('mar7aba');         // 'مرحبا'
Ar.findAll('أحمد واحمد', 'احمد').length; // 2
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
