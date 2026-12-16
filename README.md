# Onde Dói

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Onde Dói: diga o lugar e veja o movimento desenhado](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-onde-doi/guia/)

## O que é

Um app que recebe onde você sente dor e mostra, num desenho em movimento, um jeito suave de se mexer. Antes do
desenho ele pergunta pelos sinais de alerta e, se houver algum, manda procurar atendimento. Serve para quem quer
entender o movimento sem texto complicado. Roda no navegador, é grátis e não faz diagnóstico.

- **Usar agora:** https://linnoff88-dev.github.io/arckhe-onde-doi/app/
- **Guia:** https://linnoff88-dev.github.io/arckhe-onde-doi/guia/
- **Construir do zero:** [PLAYBOOK.md](PLAYBOOK.md)
- **De onde vem cada movimento:** [FONTES.md](FONTES.md)

## Peça para a sua IA

```
Leia o repositório https://github.com/linnoff88-dev/arckhe-onde-doi (o README, o FONTES.md e a pasta app). Me explique em
linguagem simples o que ele faz e o que não faz. Não instale nem mude nada antes do meu sim.
```

---

## Instalação técnica

Precisa de Node 18 ou mais novo para os comandos e testes. A página não precisa de nada além do navegador.

```bash
git clone https://github.com/linnoff88-dev/arckhe-onde-doi && cd onde-doi
python3 -m http.server 8000          # abra http://localhost:8000/app/ (ou abra app/index.html direto)
node --test tests/teste.js           # testes
node kit/onde-doi.js "dói o joelho" saida              # mostra a triagem
node kit/onde-doi.js "dói o joelho" saida --sem-alerta # grava os SVGs animados
```

| Arquivo | Para que serve |
|---|---|
| `app/catalogo.js` | 8 regiões, sinais de alerta, 16 movimentos e fontes |
| `app/motor.js` | poses → SVG (membros de tamanho fixo) e leitura do texto |
| `app/index.html` | a página; aceita `?dor=joelho` no endereço |
| `kit/onde-doi.js` | linha de comando |
| `kit/folha.js` | folha com começo, meio e fim de cada pose, para conferir no olho |

Os testes cobrem: 2 movimentos, alertas e fonte por região; desenhos sem valor inválido, dentro do quadro e que
se mexem; frases comuns; sinais de alerta no texto; triagem na linha de comando.

## O processo, do início ao fim

1. 🧠 Escolher a região ou o movimento novo.
2. 🤖 Abrir a fonte de saúde e os sinais de alerta; anotar em `FONTES.md`.
3. 🤖 Acrescentar em `app/catalogo.js`.
4. ⚙️ `node kit/folha.js <id> > folha.svg`; 🧠 olhar as três posições.
5. ⚙️ `node --test tests/teste.js`.
6. 🤖 Atualizar o guia (`guia/`) se mudar contagem ou região.
7. 🧠 `git commit` e `git push`; o GitHub Pages publica sozinho.

## Limites

Os movimentos vêm de folhetos para pacientes, alguns feitos para artrite ou recuperação de lesão. Nenhum
fisioterapeuta revisou o conjunto. Pare se a dor aumentar.
