# Onde Dói

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Onde Dói: indica dónde te duele y mira el movimiento animado](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-onde-doi/guia/es/)

## Qué es

Una app que te pide que indiques dónde te duele y te muestra, con un dibujo animado, una forma suave de moverte. Antes de
mostrarte el dibujo, te pregunta si tienes señales de alarma. Si tienes alguna, te indica que busques atención médica. Está pensada para quienes quieren
entender el movimiento con explicaciones sencillas. Funciona en el navegador, es gratis y no hace diagnósticos.

- **Usar ahora:** https://linnoff88-dev.github.io/arckhe-onde-doi/app/ (en portugués)
- **Guía:** https://linnoff88-dev.github.io/arckhe-onde-doi/guia/es/
- **Construir desde cero:** [PLAYBOOK.md](PLAYBOOK.es.md)
- **De dónde viene cada movimiento:** [FONTES.md](FONTES.md) (en portugués)

## Pídele a tu IA

```
Lee el repositorio https://github.com/linnoff88-dev/arckhe-onde-doi (el README, el FONTES.md y la carpeta app). Explícame en
lenguaje sencillo qué hace y qué no hace. No instales ni cambies nada hasta que te dé permiso.
```

---

## Instalación técnica

Necesitas Node 18 o una versión más reciente para ejecutar los comandos y las pruebas. Para abrir la página solo necesitas un navegador.

```bash
git clone https://github.com/linnoff88-dev/arckhe-onde-doi && cd onde-doi
python3 -m http.server 8000          # abre http://localhost:8000/app/ (o abre app/index.html directamente)
node --test tests/teste.js           # pruebas
node kit/onde-doi.js "dói o joelho" saida              # muestra el resultado del triaje
node kit/onde-doi.js "dói o joelho" saida --sem-alerta # guarda los SVG animados
```

| Archivo | Para qué sirve |
|---|---|
| `app/catalogo.js` | 8 zonas del cuerpo, señales de alarma, 16 movimientos y fuentes |
| `app/motor.js` | Convierte las posturas en SVG con extremidades de longitud fija e interpreta el texto |
| `app/index.html` | La página acepta `?dor=joelho` en la URL |
| `kit/onde-doi.js` | Interfaz de línea de comandos |
| `kit/folha.js` | Hoja con las posiciones inicial, intermedia y final de cada postura para revisarlas a simple vista |

Las pruebas verifican que cada zona tenga dos movimientos, señales de alarma y una fuente, y que los dibujos se muevan
dentro del encuadre y solo usen valores válidos. También comprueban las frases comunes, la detección de señales de alarma en el texto
y el triaje desde la línea de comandos.

## El proceso, de principio a fin

1. 🧠 Elegir la zona o el movimiento nuevo.
2. 🤖 Consultar la fuente de información sanitaria y las señales de alarma. Anotarlas en `FONTES.md`.
3. 🤖 Añadir la zona o el movimiento en `app/catalogo.js`.
4. ⚙️ Ejecutar `node kit/folha.js <id> > folha.svg` y 🧠 revisar las tres posiciones.
5. ⚙️ `node --test tests/teste.js`.
6. 🤖 Actualizar la guía (`guia/`) si cambia la cantidad o la zona.
7. 🧠 Ejecutar `git commit` y `git push`. GitHub Pages publica los cambios automáticamente.

## Límites

Los movimientos proceden de folletos para pacientes, algunos destinados a personas con artritis o en recuperación tras una lesión. Ningún
fisioterapeuta ha revisado el conjunto. Detente si aumenta el dolor.