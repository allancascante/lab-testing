// Ejemplos exactos y propiedades del estudiante.
// Use `npm run mutation` para medir su avance.
import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { calcularTotal } from "../src/pedido.js";

// ---------- Parte B: ejemplos con valores exactos ----------
describe("Parte B: ejemplos exactos", () => {
  it.todo("sin descuentos: subtotal 50000 -> total exacto");
  it("justo en el umbral de 100000", () => {
    const total = calcularTotal({ subtotal: 100000, cliente: "normal" });
    expect(total).toBe(101700);
  });
  it.todo("cliente frecuente: total exacto");
  it("cupón PROMO10: total exacto", () => {
    const total = calcularTotal({ subtotal: 50000, cliente: "normal", cupon: "PROMO10" });
    expect(total).toBe(50850);
  });
  it("descuentos acumulados que activan el tope de 20%", () => {
    const total = calcularTotal({ subtotal: 200000, cliente: "frecuente", cupon: "PROMO10" });
    expect(total).toBe(180800);
  });
});

// ---------- Parte C: propiedades (fast-check) ----------
const subtotalArb = fc.oneof(
  fc.constantFrom(0, 99999, 100000, 100001),
  fc.integer({ min: 0, max: 5_000_000 })
);
const clienteArb = fc.constantFrom("normal", "frecuente");
const cuponArb = fc.constantFrom(undefined, "PROMO10", "INVALIDO");

describe("Parte C: propiedades", () => {
  it("el total es entero, nunca es negativo ni supera subtotal + IVA", () => {
    fc.assert(
      fc.property(subtotalArb, clienteArb, cuponArb, (subtotal, cliente, cupon) => {
        const total = calcularTotal({ subtotal, cliente, cupon });
        expect(Number.isInteger(total)).toBe(true);
        expect(total).toBeGreaterThanOrEqual(0);
        expect(total).toBeLessThanOrEqual(Math.round(subtotal * 1.13));
      }),
      { examples: [
        [0, "normal", undefined],
        [99999, "normal", undefined],
        [100000, "normal", undefined],
        [100001, "normal", undefined],
      ] }
    );
  });

  it("el descuento máximo es 20%", () => {
    fc.assert(
      fc.property(subtotalArb, clienteArb, cuponArb, (subtotal, cliente, cupon) => {
        const total = calcularTotal({ subtotal, cliente, cupon });
        expect(total).toBeGreaterThanOrEqual(Math.round(subtotal * 0.8 * 1.13));
      }),
      { examples: [[100000, "frecuente", "PROMO10"]] }
    );
  });

  it("el cupón nunca aumenta el total", () => {
    fc.assert(
      fc.property(subtotalArb, clienteArb, (subtotal, cliente) => {
        const sinCupon = calcularTotal({ subtotal, cliente });
        const conCupon = calcularTotal({ subtotal, cliente, cupon: "PROMO10" });
        expect(conCupon).toBeLessThanOrEqual(sinCupon);
      })
    );
  });

  it("el cliente frecuente paga ESTRICTAMENTE menos sin cupón desde 20 colones", () => {
    // Evita empates por redondeo en montos pequeños y por el tope con cupón.
    fc.assert(
      fc.property(fc.integer({ min: 20, max: 5_000_000 }), (subtotal) => {
        const normal = calcularTotal({ subtotal, cliente: "normal" });
        const frecuente = calcularTotal({ subtotal, cliente: "frecuente" });
        expect(frecuente).toBeLessThan(normal);
      }),
      { examples: [[20], [99999], [100000], [100001]] }
    );
  });

  it("un subtotal negativo siempre lanza RangeError", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5_000_000, max: -1 }),
        clienteArb,
        cuponArb,
        (subtotal, cliente, cupon) => {
          expect(() => calcularTotal({ subtotal, cliente, cupon })).toThrow(RangeError);
        }
      ),
      { examples: [[-1, "normal", undefined]] }
    );
  });
});
