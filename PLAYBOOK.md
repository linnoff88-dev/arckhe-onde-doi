# Playbook: do zero ao "diga onde dói e veja o movimento"

## O que você vai construir

Uma página que recebe "onde dói" e mostra um boneco fazendo o movimento, depois de perguntar pelos sinais de
alerta. Roda no navegador, sem servidor, sem IA na hora do uso e sem custo.

```
texto da pessoa → região do corpo → sinais de alerta → (nenhum) → boneco animado + passos + fonte
                                         └── (algum) → "procure atendimento"
```

## Antes de começar

- Node 18 ou mais novo (testado no Node 24, Linux, em 15/12/2026).
- Um navegador.
- Custo: zero. O Claude Code ou o Codex ajudam nos passos 6 e 7, pela sua assinatura, mas não são obrigatórios.

## Árvore final

```
onde-doi/
  app/index.html     a página
  app/catalogo.js    regiões, sinais de alerta, movimentos e fontes
  app/motor.js       transforma poses em desenho SVG e entende o texto
  kit/onde-doi.js    o mesmo, na linha de comando
  kit/folha.js       folha de conferência das poses
  tests/teste.js     testes automáticos
  FONTES.md          de onde vem cada movimento
```

Os passos 1 a 5 montam uma versão pequena e completa, numa pasta sua. O kit pronto está neste repositório.

## Passo 1. Criar as pastas

🧠 você

```bash
mkdir -p meu-onde-doi/app
cd meu-onde-doi
```

Conferência: `ls` → `app`

## Passo 2. O motor: duas poses viram movimento

Objetivo: desenhar um boneco a partir de pontos e passar de uma posição para a outra. 🧠 você

Arquivo `app/motor.js`:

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

## Passo 3. O catálogo: um movimento com fonte

Objetivo: separar o conteúdo do desenho. 🧠 você

Arquivo `app/catalogo.js`:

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

Conferência: `node -e "const M=require('./app/motor.js'),C=require('./app/catalogo.js');console.log(M.desenho(C.movimento,1).includes('x2=\"288\"'))"` → `true`

## Passo 4. A triagem vem antes do desenho

Objetivo: nunca mostrar exercício para quem tem sinal de alerta. 🧠 você

Arquivo `app/index.html`:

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

## Passo 5. Abrir e conferir

🧠 você

Abra `app/index.html` no navegador, escreva `joelho` e toque em **Mostrar**.

Conferência: aparece a lista de sinais → **Não tenho** mostra a perna subindo e descendo → **Tenho** manda procurar
atendimento e não mostra desenho.

## Passo 6. Acrescentar regiões e movimentos

🤖 Claude Code ou Codex. Pedido para copiar:

```
Neste projeto há um catálogo (app/catalogo.js) com uma região e um motor (app/motor.js). Acrescente a região
"ombro". Antes de escrever, abra uma página de saúde confiável (NHS, AAOS ou equivalente) sobre um movimento
suave para o ombro e outra com os sinais de alerta, e me mostre os links. Não escreva promessa de cura. Depois
desenhe as duas poses, gere o SVG no começo e no fim, abra as imagens e me mostre. Só salve com o meu sim.
```

Conferência: os links abrem, e você olhou o desenho nas duas posições. Teste automático não diz se a pose está certa.

## Passo 7. Membros que não esticam, linha de comando e testes

No kit completo o movimento é calculado por alvos (mão e pé) e os membros têm tamanho fixo, então o boneco não
deforma. Veja `ik()` em [`app/motor.js`](app/motor.js), o entendimento de texto em `entender()` e os testes em
[`tests/teste.js`](tests/teste.js).

```bash
git clone https://github.com/linnoff88-dev/arckhe-onde-doi && cd onde-doi
node --test tests/teste.js                      # 6 testes passando
node kit/onde-doi.js "joelho" /tmp/x            # pede a triagem
node kit/onde-doi.js "joelho" /tmp/x --sem-alerta   # grava 2 desenhos animados
node kit/folha.js > folha.svg                   # todas as poses numa folha
```

## Agendamento

Não há. É uma página parada: publique a pasta em qualquer hospedagem de arquivos (aqui, GitHub Pages).

## Quando der errado

| O que aconteceu | Correção |
|---|---|
| Cotovelo afundando no chão nos movimentos deitados | Pôr o alvo da mão na distância do braço esticado, ou trocar o lado da dobra |
| Pé que estica e encolhe no círculo do tornozelo | Desenhar o pé visto de frente |
| Cabeça cortada no fim de "levantar da cadeira" | Baixar o quadril final; o teste agora recusa ponto fora do quadro |
| "Dói entre os ombros" abria o ombro | Essa frase conta só como costas |

## Próximos passos

Trocar o catálogo serve para outros usos: aquecimento antes de correr, pausa ativa da empresa, material de uma
academia. Antes de usar em atendimento, peça a revisão de um fisioterapeuta.
