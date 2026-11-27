# Laboratorio: Cobertura, mutación, PBT

Una IA generó pruebas con 100 % de cobertura. ¿Detectan errores de verdad? 

- **Mutation testing** (Stryker): inserta errores a propósito en el código y comprueba si las pruebas los detectan.
- **Property-based testing** (fast-check): en vez de ejemplos fijos, verifica reglas que deben cumplirse para cualquier entrada.

Stack: Node 22.12 o superior (LTS 22 o 24), Vitest, Stryker y fast-check.

## Preparación (antes de la sesión)

Compruebe su versión de Node:

```bash
node -v
```

Instale y verifique que todo funcione:

```bash
npm install
npm test               
npm run coverage       
npm run mutation       
```

Stryker tarda unos 10 segundos. El reporte HTML queda en `reports/mutation/mutation.html`. Para abrirlo en el navegador:

- Windows: `start reports\mutation\mutation.html`
- Mac: `open reports/mutation/mutation.html`

## Estructura

| Archivo o carpeta | Contenido |
|---|---|
| `src/pedido.js` | Módulo del ejercicio (`calcularTotal`) |
| `test/pedido.ia.test.js` | Suite "generada por IA" (100 % de cobertura, casi no verifica nada) |
| `test/estudiante.test.js` | Plantilla que usted completa |
| `demo/` | Guía de la profesora, con otra función: `costoEnvio` |

---

# Parte 1: Demostración (Explicación de la profesora)

Ejemplo corto con la función `costoEnvio` de `demo/envio.js`. 

**Paso 1. El problema de la cobertura**

```bash
npm run demo:coverage
```

Resultado: 100 % de cobertura. Parece que las pruebas son buenas.

**Paso 2. Mutation testing**

```bash
npm run demo:mutation:ia
```

Resultado: mutation score. Las mismas pruebas dejan sobrevivir la mayoría de los errores insertados.

**Paso 3. Propiedades**

```bash
npm run demo:test:pbt
npm run demo:mutation:pbt
```

Resultado: mutation score. Sobre el mismo código, pruebas que sí verifican.

---

# Parte 2: Ejercicio para el laboratorio (trabajo en grupo)

## Contexto

`src/pedido.js` calcula el total de un pedido en colones. Reglas:

- Cliente `"frecuente"`: 5 % de descuento.
- Subtotal de 100000 o más: 10 % de descuento.
- Cupón `"PROMO10"`: 10 % de descuento.
- Los descuentos se acumulan, con un máximo de 20 %.
- Se aplica IVA de 13 % y se redondea al colón.
- Subtotal negativo: `RangeError`.

Una IA generó `test/pedido.ia.test.js`. Las pruebas pasan con 100 % de cobertura.

## Fase A. Diagnóstico (10 min)

1. Ejecuten `npm run coverage` y anoten el resultado.
2. Ejecuten `npm run mutation` y anoten el mutation score. Es el porcentaje de mutantes (errores insertados a propósito) que sus pruebas detectan.
3. Abran `reports/mutation/mutation.html`. Elijan 3 mutantes sobrevivientes y expliquen en una frase qué error real representaría cada uno.

## Fase B. Matar mutantes con ejemplos (15 min)

En `test/estudiante.test.js` (Parte B) escriban pruebas con **valores exactos calculados a mano**. No usen la fórmula del código, porque eso repetiría la implementación.

Meta: llegar a 85 % o más.

Tres ejemplos exactos implementados en `test/estudiante.test.js` seleccionan estos mutantes sobrevivientes del reporte inicial:

| Mutante | Error que representa | Caso y total esperado |
|---|---|---|
| 16: `>=` cambia a `>` en el umbral | No aplica descuento al subtotal exacto de 100000 | Cliente normal, subtotal 100000: 101700 |
| 20: condición del cupón cambia a `false` | Ignora el cupón PROMO10 | Cliente normal, subtotal 50000 con cupón: 50850 |
| 24: condición del tope cambia a `false` | Permite acumular descuentos por encima de 20 % | Cliente frecuente, subtotal 200000 con cupón: 180800 |

Los resultados incluyen IVA y usan valores calculados a mano. Ejecute `npm run mutation` para comprobar su eliminación.

## Fase C. Propiedades (20 min)

En la Parte C escriban propiedades con fast-check. Requisitos:

- Al menos una propiedad de **cota** (por ejemplo, "nunca supera el precio sin descuento").
- Al menos una propiedad **estricta** (por ejemplo, "el cliente frecuente paga *estrictamente* menos").
- Un generador que incluya valores **alrededor del umbral de 100000**.

Meta: superar 93 %. Vuelvan a ejecutar `npm run mutation` después de cada propiedad.

La Parte C de `test/estudiante.test.js` implementa las cinco propiedades de la plantilla:

- Total entero entre cero y el precio sin descuento, redondeado con IVA.
- Total no inferior al precio con el descuento máximo de 20 %, redondeado con IVA.
- Agregar PROMO10 nunca aumenta el total.
- Sin cupón y desde 20 colones, el cliente frecuente paga estrictamente menos. Este rango evita empates por redondeo; omitir el cupón evita empates por el tope.
- Subtotales negativos siempre lanzan `RangeError`.

El generador incluye 0, 99999, 100000 y 100001, además de enteros hasta 5000000. Los casos de borde también se fijan con `examples` para no depender del azar.

## Fase D. Revisión en clase (10 min)

Cada equipo reporta:

- Mutation score final.
- Qué mutantes quedaron y por qué.
- Cuál propiedad fue la más valiosa.
