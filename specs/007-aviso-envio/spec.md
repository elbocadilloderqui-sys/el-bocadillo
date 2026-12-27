# 007 — Aviso de costo de envío en delivery

- **Estado:** implementada
- **Rama/PR:** `feat/006-backoffice-ventas` (PR #2)

## Contexto
En delivery el total de la página no incluye el envío: el local lo calcula según la zona y lo confirma por WhatsApp. Hasta ahora solo había una línea gris al pie de la dirección y la comanda decía "Envío: a confirmar". El cliente puede creer que paga exactamente el total que ve y molestarse cuando le suman el envío.

## Referentes
- **PedidosYa / Rappi**: el costo de envío aparece explícito antes de confirmar, nunca escondido en el total.
- **Mercado Libre**: "+ envío" al lado del precio cuando el envío se calcula aparte.

## Requisitos
- R1: Al elegir Delivery, arriba de la dirección aparece un aviso destacado: el total no incluye el envío; el costo depende de la zona y se confirma por WhatsApp antes de preparar el pedido.
- R2: Con Delivery, justo arriba del botón "Enviar pedido" (en la barra fija) aparece "+ envío según tu zona, a confirmar" en una línea. El botón no cambia: con "+ envío" adentro no entraba en 360px.
- R3: En "¿Cómo lo querés?", la opción Delivery avisa "Envío según tu zona".
- R4: En efectivo + delivery, la ayuda de "¿Con cuánto abonás?" recuerda sumar el envío.
- R5: El mensaje de WhatsApp no cambia (ya dice "Envío: a confirmar" y "Total: $X + envío").

## Criterios de aceptación
- [ ] CA1: Con Delivery, el aviso se ve sin scrollear al llegar a los datos, en 360px.
- [ ] CA2: Con Retiro o Comer acá, no aparece ningún aviso de envío ni "+ envío".
- [ ] CA3: El botón de enviar entra en una línea en 360px y el "+ envío" se lee arriba.

## Decisiones
| Decisión | Alternativas | Motivo |
|----------|--------------|--------|
| Aviso tonal (raised) con ícono y título | Banner de color de alerta | El envío no es un error: es información. DESIGN.md reserva el coral para errores. |
| No calcular el envío | Zonas con precio fijo | Fuera de alcance; queda en roadmap ("Zonas de delivery"). |
