# Onde Dói

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Onde Dói: say where it hurts and see the movement animated](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-onde-doi/guia/en/)

## What it is

Tell the app where you feel pain, and it shows you a gentle way to move using an animated drawing.
Before showing the movement, it asks about warning signs and advises you to seek medical care if any
are present. It’s for anyone who wants to understand the movement without wading through complicated
text. It runs in your browser, is free, and does not diagnose conditions.

- **Use it now:** https://linnoff88-dev.github.io/arckhe-onde-doi/app/ (in Portuguese)
- **Guide:** https://linnoff88-dev.github.io/arckhe-onde-doi/guia/en/
- **Build it from scratch:** [PLAYBOOK.md](PLAYBOOK.en.md)
- **Sources for each movement:** [FONTES.md](FONTES.md) (in Portuguese)

## Ask your AI

```
Read the repository at https://github.com/linnoff88-dev/arckhe-onde-doi (the README, FONTES.md, and the app folder).
Explain in plain language what it does and what it doesn’t do. Wait for my approval before installing
or changing anything.
```

---

## Technical setup

The commands and tests require Node.js 18 or later. The page itself only requires a browser.

```bash
git clone https://github.com/linnoff88-dev/arckhe-onde-doi && cd onde-doi
python3 -m http.server 8000          # open http://localhost:8000/app/ (or open app/index.html directly)
node --test tests/teste.js           # run the tests
node kit/onde-doi.js "dói o joelho" saida              # show the triage results
node kit/onde-doi.js "dói o joelho" saida --sem-alerta # save the animated SVGs
```

| File | Purpose |
|---|---|
| `app/catalogo.js` | 8 body regions, warning signs, 16 movements, and sources |
| `app/motor.js` | Converts poses to SVG with fixed limb lengths and interprets text input |
| `app/index.html` | The app page, which accepts `?dor=joelho` in the URL |
| `kit/onde-doi.js` | Command-line interface |
| `kit/folha.js` | Sheet showing the start, middle, and end of each pose for visual inspection |

The tests check that each region has two movements, warning signs, and a source. They also check
that the drawings use valid values, stay within the frame, and move. They cover common phrases,
warning signs in text input, and command-line triage.

## The process from start to finish

1. 🧠 Choose the new region or movement.
2. 🤖 Review the health reference and warning signs, then record them in `FONTES.md`.
3. 🤖 Add the entry to `app/catalogo.js`.
4. ⚙️ Run `node kit/folha.js <id> > folha.svg` and 🧠 inspect the three positions.
5. ⚙️ Run `node --test tests/teste.js`.
6. 🤖 Update the guide (`guia/`) if the count or region changes.
7. 🧠 Run `git commit` and `git push`. GitHub Pages publishes automatically.

## Limitations

The movements come from patient handouts, some written for people with arthritis or recovering
from injury. No physical therapist has reviewed the full set. Stop if your pain increases.