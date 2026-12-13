# Reglas de negocio

Cada regla tiene un identificador para citarla en issues, pruebas y PRs.

## Presupuesto y plan

| ID | Regla |
|---|---|
| **BR-01** | El costo total estimado de un plan **nunca** puede superar el presupuesto ingresado por el usuario. |
| **BR-02** | El presupuesto mínimo aceptado es $10.00. La duración permitida es de 1 a 30 días y las personas de 1 a 10. |
| **BR-03** | Si el presupuesto por persona por día es menor a $3.00, el sistema avisa que el plan será limitado y prioriza alimentos básicos de bajo costo (granos, huevos, vegetales de temporada). |
| **BR-04** | Un plan incluye 3 comidas por día (desayuno, almuerzo y cena). |
| **BR-05** | Una misma receta no puede repetirse más de 2 veces por semana dentro del mismo tipo de comida. |

## Preferencias, restricciones y cocina

| ID | Regla |
|---|---|
| **BR-06** | Las **restricciones** (alergias, sin gluten, sin lácteos, etc.) son obligatorias: ninguna receta del plan puede contener un ingrediente restringido. Las **preferencias** solo dan prioridad. |
| **BR-07** | Solo se sugieren recetas que se puedan preparar con los electrodomésticos marcados por el usuario. |

## Precios y compras

| ID | Regla |
|---|---|
| **BR-08** | El scraping respeta `robots.txt` y los términos de cada tienda, espera al menos 2 segundos entre peticiones a una misma tienda y se identifica con un User-Agent propio. |
| **BR-09** | Un precio con más de 48 horas de antigüedad se marca como **desactualizado** y se muestra así al usuario. |
| **BR-10** | Un cambio de precio mayor a 40 % respecto al último precio válido se pone en cuarentena y no se usa hasta revisarlo. |
| **BR-11** | Las cantidades de la lista de compras se redondean hacia arriba a la presentación que se vende en la tienda (por ejemplo, 1.3 lb de arroz se convierte en el paquete de 2 lb). |
| **BR-12** | Para cada ingrediente se recomienda el producto con **menor precio por unidad base** entre las tiendas disponibles, considerando solo productos en stock. Al aplicar el redondeo de BR-11 se elige la presentación que da el **menor costo total** para la cantidad necesaria (por ejemplo, para 1 kg de arroz conviene la bolsa de 5 lb aunque la de 10 lb tenga mejor precio por libra). |
| **BR-13** | El ahorro mostrado es la diferencia entre el total de la combinación recomendada y el total de comprar todo en la tienda más cara que tenga todos los productos. |
| **BR-14** | El costo por porción es el costo de los ingredientes usados en la receta dividido entre el número de porciones. |

## Nutrición e IA

| ID | Regla |
|---|---|
| **BR-15** | Toda información nutricional se muestra como **estimada**. |
| **BR-16** | El modelo de IA no puede inventar precios: todo precio mostrado sale de la base de datos de precios. |
