# Playbook: from scratch to “say where it hurts and see the movement”

## What you’ll build

A page that asks where it hurts, checks for warning signs, and then shows an animated figure performing the movement. It runs in the browser, with no server, no AI at runtime, and no cost.

```
person’s text → body region → warning signs → (none) → animated figure + steps + source
                                   └── (any) → “seek medical care”
```

## Before you start

- Node 18 or later (tested with Node 24 on Linux on December 15, 2026).
- A browser.
- Cost: zero. You can use Claude Code or Codex through your subscription to help with steps 6 and 7. Both are optional.

## Final directory tree

```
onde-doi/
  app/index.html     the page
  app/catalogo.js    body regions, warning signs, movements, and sources
  app/motor.js       turns poses into SVG drawings and interprets text
  kit/onde-doi.js    the same tool on the command line
  kit/folha.js       a sheet for checking the poses
  tests/teste.js     automated tests
  FONTES.md          the source for each movement
```

In steps 1 through 5, you’ll build a small, complete version in your own folder. The finished kit is in this repository.

## Step 1. Create the folders

🧠 You

```bash
mkdir -p meu-onde-doi/app
cd meu-onde-doi
```

Check with `ls` → `app`

## Step 2. The engine animates two poses

Draw a figure from a set of points and move it from one pose to the other. 🧠 You

File `app/motor.js`

```js
(function (raiz) {
  const linha = (a, b) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#f4f4f5" stroke-width="12" stroke-linecap="round"/>`;
  const meio = (a, b, k) => a.map((v, i) => Math.round((v + (b[i] - v) * k) * 10) / 10);
  function desenho(mov, k) {
    const j = {};
    for (const n in mov.poses[0]) j[n] = meio(mov.poses[0][n], mov.poses[1][n], k);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#14141a"/>' +
      mov.ossos.map(([a, b]) => linha(j[a], j[b])).join('') +
      `<circle cx="${j.cabeca[0]}" cy="${j.cabeca[1]}" r="18" fill="#f4f4f5"/>` +
      `<circle cx="${j[mov.dor][0]}" cy="${j[mov.dor][1]}" r="10" fill="#ef4444"/></svg>`;
  }
  if (typeof module !== 'undefined') module.exports = { desenho }; else raiz.MOTOR = { desenho };
})(this);
```

## Step 3. Add a movement and its source to the catalog

Keep the content separate from the drawing logic. 🧠 You

File `app/catalogo.js`

```js
(function (raiz) {
  const C = {
    regiao: 'joelho', busca: ['joelho'],
    alerta: ['Não consegue apoiar o joelho', 'Muito inchado', 'Queda ou batida antes da dor'],
    movimento: {
      nome: 'Esticar a perna sentado', dose: 'conte até 10, 10 vezes por perna',
      fonte: 'https://www.arthritis-uk.org/media/23932/keep-moving-poster.pdf', dor: 'joelho',
      ossos: [['cabeca', 'ombro'], ['ombro', 'quadril'], ['quadril', 'joelho'], ['joelho', 'pe']],
      poses: [
        { cabeca: [160, 70], ombro: [160, 100], quadril: [160, 190], joelho: [226, 195], pe: [226, 260] },
        { cabeca: [160, 70], ombro: [160, 100], quadril: [160, 190], joelho: [226, 192], pe: [288, 188] }
      ]
    }
  };
  if (typeof module !== 'undefined') module.exports = C; else raiz.CATALOGO = C;
})(this);
```

Check with `node -e "const M=require('./app/motor.js'),C=require('./app/catalogo.js');console.log(M.desenho(C.movimento,1).includes('x2=\"288\"'))"` → `true`

## Step 4. Screen for warning signs before showing the animation

Show the exercise only to people who report no warning signs. 🧠 You

File `app/index.html`

```html
<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Onde dói?</title>
<style>body{background:#0c0c10;color:#f4f4f5;font:18px sans-serif;max-width:520px;margin:auto;padding:16px}svg{width:100%}button,input{font:inherit;padding:10px}</style>
<h1>Onde dói?</h1>
<form id="f"><input id="t" placeholder="ex.: joelho"><button>Mostrar</button></form>
<div id="r"></div>
<script src="catalogo.js"></script><script src="motor.js"></script>
<script>
const C = CATALOGO, r = document.getElementById('r');
let relogio;
document.getElementById('f').onsubmit = e => {
  e.preventDefault();
  clearInterval(relogio);
  const t = document.getElementById('t').value.toLowerCase();
  if (!C.busca.some(p => t.includes(p))) { r.textContent = 'Não reconheci. Procure avaliação.'; return; }
  r.innerHTML = '<p>Você tem algum destes?</p><ul>' + C.alerta.map(a => `<li>${a}</li>`).join('') +
    '</ul><button id="sim">Tenho</button> <button id="nao">Não tenho</button>';
  document.getElementById('sim').onclick = () => r.textContent = 'Não faça o movimento. Procure atendimento (SAMU 192 se for urgência).';
  document.getElementById('nao').onclick = () => {
    const m = C.movimento;
    r.innerHTML = `<h2>${m.nome}</h2><div id="d"></div><p>${m.dose}</p><p><a href="${m.fonte}">Fonte</a></p>`;
    const caixa = document.getElementById('d');
    relogio = setInterval(() => caixa.innerHTML = MOTOR.desenho(m, (Math.sin(Date.now() / 900) + 1) / 2), 50);
  };
};
</script>
</html>
```

## Step 5. Open the page and check that it works

🧠 You

Open `app/index.html` in your browser, type `joelho` (knee), and tap **Mostrar** (Show).

The list of warning signs should appear. **Não tenho** (No) shows the leg moving up and down. **Tenho** (Yes) tells you to seek medical care and hides the animation.

## Step 6. Add body regions and movements

🤖 Claude Code or Codex. Copy this prompt.

```
This project has a catalog (app/catalogo.js) with one body region and an engine (app/motor.js). Add the
shoulder region ("ombro"). Before writing anything, open one reliable health page (NHS, AAOS, or equivalent)
about a gentle shoulder movement and another about warning signs, and show me both links. Do not promise
a cure. Then draw the two poses, generate an SVG for the start and end positions, open the images, and
show them to me. Wait for my approval before saving.
```

Check that the links open and inspect the drawing in both positions. An automated test can’t tell you whether the pose looks right.

## Step 7. Fixed-length limbs, the command line, and tests

The full kit calculates each movement using hand and foot targets. The limbs stay the same length, so the figure keeps its proportions. See `ik()` in [`app/motor.js`](app/motor.js), text matching in `entender()`, and the tests in [`tests/teste.js`](tests/teste.js).

```bash
git clone https://github.com/linnoff88-dev/arckhe-onde-doi && cd onde-doi
node --test tests/teste.js                      # 6 tests pass
node kit/onde-doi.js "joelho" /tmp/x            # prompts for warning signs
node kit/onde-doi.js "joelho" /tmp/x --sem-alerta   # saves 2 animated drawings
node kit/folha.js > folha.svg                   # all poses on one sheet
```

## Scheduling

None. It’s a static page you can publish on any static hosting service. This project uses GitHub Pages.

## Troubleshooting

| What happened | Fix |
|---|---|
| The elbow sinks into the floor during movements done lying down | Place the hand target at full arm’s reach or bend the elbow in the opposite direction |
| The foot stretches and shrinks during ankle circles | Draw the foot from the front |
| The head gets cut off at the end of “stand up from a chair” | Lower the hips in the final pose. The test now rejects any point outside the frame |
| “It hurts between my shoulders” brought up the shoulder | Match this phrase only to the back |

## Next steps

Swap out the catalog to adapt the tool for other uses, such as a warm-up before running, a movement break at work, or exercise materials for a gym. Ask a physical therapist to review it before using it in patient care.