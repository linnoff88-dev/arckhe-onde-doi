# Playbook: de cero a «di dónde te duele y mira el movimiento»

## Qué vas a construir

Una página que te pregunta dónde te duele y si tienes señales de alarma antes de mostrarte una figura que hace el movimiento. Funciona en el navegador, sin servidor, sin usar IA en el momento de la consulta y sin costo.

```
texto de la persona → zona del cuerpo → señales de alarma → (ninguna) → figura animada + pasos + fuente
                                          └── (alguna) → «busca atención médica»
```

## Antes de empezar

- Node 18 o posterior (probado con Node 24 en Linux el 15/12/2026).
- Un navegador.
- El costo es cero. Puedes usar Claude Code o Codex con tu suscripción para los pasos 6 y 7. Son opcionales.

## Estructura final de archivos

```
onde-doi/
  app/index.html     la página
  app/catalogo.js    zonas del cuerpo, señales de alarma, movimientos y fuentes
  app/motor.js       convierte las posturas en un dibujo SVG e interpreta el texto
  kit/onde-doi.js    lo mismo, desde la línea de comandos
  kit/folha.js       hoja para revisar las posturas
  tests/teste.js     pruebas automatizadas
  FONTES.md          origen de cada movimiento
```

En los pasos 1 a 5 crearás una versión pequeña y completa en una carpeta propia. El kit completo está en este repositorio.

## Paso 1. Crear las carpetas

🧠 tú

```bash
mkdir -p meu-onde-doi/app
cd meu-onde-doi
```

Al ejecutar `ls`, debe aparecer `app`.

## Paso 2. El motor convierte dos posturas en un movimiento

El objetivo es dibujar una figura a partir de puntos y hacerla pasar de una posición a otra. 🧠 tú

En `app/motor.js`:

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

## Paso 3. El catálogo incluye un movimiento y su fuente

El objetivo es separar el contenido del dibujo. 🧠 tú

En `app/catalogo.js`:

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

El comando `node -e "const M=require('./app/motor.js'),C=require('./app/catalogo.js');console.log(M.desenho(C.movimento,1).includes('x2=\"288\"'))"` debe mostrar `true`.

## Paso 4. Las señales de alarma se comprueban antes de mostrar el dibujo

El objetivo es mostrar el ejercicio solo si la persona indica que no tiene señales de alarma. 🧠 tú

En `app/index.html`:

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

## Paso 5. Abrir y comprobar

🧠 tú

Abre `app/index.html` en el navegador, escribe `joelho` y pulsa **Mostrar**.

Comprueba que aparece la lista de señales de alarma. Con **Não tenho**, la pierna sube y baja. Con **Tenho**, aparece la indicación de buscar atención médica y se oculta el dibujo.

## Paso 6. Añadir zonas del cuerpo y movimientos

🤖 Claude Code o Codex. Copia esta solicitud:

```
Este proyecto tiene un catálogo (app/catalogo.js) con una zona del cuerpo y un motor (app/motor.js). Añade la zona
del hombro. Antes de escribir, abre una página de salud fiable (NHS, AAOS o equivalente) sobre un movimiento
suave para el hombro y otra sobre las señales de alarma, y muéstrame los enlaces. Evita prometer una cura. Luego
dibuja las dos posturas, genera los SVG del inicio y del final, abre las imágenes y muéstramelas. Guarda los cambios
solo cuando te dé el visto bueno.
```

Comprueba que los enlaces funcionan y revisa el dibujo en las dos posiciones. Para saber si la postura es correcta, hace falta una revisión visual.

## Paso 7. Extremidades de longitud fija, línea de comandos y pruebas

En el kit completo, el movimiento se calcula a partir de las posiciones objetivo de la mano y el pie. Las extremidades mantienen su longitud para que la figura conserve sus proporciones. Consulta `ik()` en [`app/motor.js`](app/motor.js), la interpretación del texto en `entender()` y las pruebas en [`tests/teste.js`](tests/teste.js).

```bash
git clone https://github.com/linnoff88-dev/arckhe-onde-doi && cd onde-doi
node --test tests/teste.js                      # 6 pruebas superadas
node kit/onde-doi.js "joelho" /tmp/x            # pregunta por las señales de alarma
node kit/onde-doi.js "joelho" /tmp/x --sem-alerta   # guarda 2 dibujos animados
node kit/folha.js > folha.svg                   # todas las posturas en una hoja
```

## Programación

La página es estática y se puede publicar en cualquier servicio de alojamiento de archivos. Este proyecto usa GitHub Pages.

## Si algo sale mal

| Qué pasó | Corrección |
|---|---|
| El codo atraviesa el suelo en los movimientos que se hacen en el suelo | Coloca la mano a la distancia que alcanza el brazo extendido o dobla el codo hacia el otro lado |
| El pie se alarga y se acorta al girar el tobillo en círculos | Dibuja el pie visto de frente |
| La cabeza queda cortada al final de «levantarse de la silla» | Baja la cadera en la postura final. La prueba ahora rechaza cualquier punto fuera del encuadre |
| «Me duele entre los hombros» seleccionaba el hombro | Esa frase ahora selecciona únicamente la espalda |

## Próximos pasos

Puedes adaptar el catálogo para crear un calentamiento antes de correr, una pausa activa en el trabajo o material para un gimnasio. Antes de usarlo para atender a pacientes, pide a un fisioterapeuta que lo revise.