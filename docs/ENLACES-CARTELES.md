# Enlaces para los carteles con QR y NFC

La página de Pagos se quitó de la web el 30 de noviembre de 2026. Estos son los enlaces
que tenía, guardados para hacer los carteles del consultorio (QR impreso y etiqueta NFC).

## Cartel de pagos

| Medio | Enlace |
|---|---|
| Wompi (tarjetas, PSE, Nequi) | https://checkout.wompi.co/l/VPOS_vOjvu7 |
| PayPal | https://www.paypal.com/paypalme/CenClaudiaDiazOvalle |

Los mismos enlaces siguen en `src/sitio.mjs` (`enlaces.wompi` y `enlaces.paypal`).

## Cartel de reseñas

| Qué abre | Enlace |
|---|---|
| Ficha de CENPAIF en Google Maps (ahí está el botón "Escribir una reseña") | https://www.google.com/maps?cid=14521195418546587632 |

Para que el QR abra directo la ventana de escribir la reseña hace falta el enlace corto
de Google: en el Perfil de Empresa, "Pedir reseñas" (o "Obtener más reseñas"), copiar el
enlace que empieza por `https://g.page/r/...`. Lo da solo a quien administra la ficha.

## Notas para el cartel

- Un QR por enlace, cada uno con su nombre debajo (Wompi, PayPal, Reseñas).
- La etiqueta NFC guarda un solo enlace: una para pagos (Wompi) y otra para reseñas.
- Probar cada QR con iPhone y Android antes de imprimir.
