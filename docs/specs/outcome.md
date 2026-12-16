# Outcome: problema y resultado esperado

## ¿Qué resultado queremos conseguir para el usuario?

### Problema

Planificar las comidas de la semana con un presupuesto limitado en Panamá toma tiempo y casi siempre termina en gastos de más. Hoy una persona tiene que:

- **Decidir qué cocinar** sin una guía que tome en cuenta su dinero, sus gustos, sus restricciones alimenticias y los electrodomésticos que tiene en casa.
- **Comparar precios a mano** entre supermercados como Super 99, Riba Smith, El Rey o Xtra, visitando varias páginas o tiendas.
- **Calcular cantidades** para no comprar de más ni quedarse corta, y desperdiciar menos comida.
- **Llevar la cuenta** de cuánto lleva gastado frente a lo que tenía disponible.

El resultado es estrés, compras impulsivas, comidas repetitivas o poco balanceadas y un gasto que supera lo planeado.

### Usuario objetivo

- Estudiantes y personas que viven solas con un presupuesto ajustado.
- Familias que quieren organizar las comidas de la semana y controlar el gasto del súper.
- Personas con preferencias o restricciones alimenticias (vegetariano, sin gluten, sin lácteos, alergias) que necesitan opciones seguras.

### Outcome (resultado para el usuario)

> **En menos de un minuto, el usuario obtiene un plan de comidas completo, con recetas y una lista de compras optimizada por supermercado, cuyo costo total no supera el presupuesto que definió.**

Concretamente, MealMate le entrega:

1. **Un menú personalizado** por días y comidas (desayuno, almuerzo y cena) según su presupuesto, la cantidad de días, el número de personas, sus preferencias y restricciones.
2. **Recetas paso a paso** que puede preparar con los electrodomésticos que tiene (estufa, horno, microondas, freidora de aire, olla arrocera, etc.), con información nutricional estimada.
3. **Una lista de compras con cantidades exactas**, agrupada por el supermercado donde cada producto está más barato.
4. **Una comparación de precios** entre supermercados, con el costo total de la compra en cada tienda y la combinación más económica, a partir de precios obtenidos por web scraping.
5. **Control del presupuesto**: cuánto cuesta el plan, cuánto le queda y cuánto ahorra frente a comprar todo en una sola tienda.

### Cómo sabremos que lo logramos (métricas de éxito)

| Métrica | Meta inicial |
|---|---|
| Planes generados cuyo costo estimado no supera el presupuesto | 100 % |
| Tiempo para generar un plan completo | Menos de 60 segundos |
| Ahorro de la combinación recomendada frente a la tienda más cara | Visible en cada plan |
| Diferencia entre el precio estimado y el precio real en tienda | Menos de 10 % |
| Precios actualizados | Al menos una vez al día |
| Usuarios que generan un segundo plan en las siguientes 2 semanas | Más de 40 % |

### Alcance de la primera versión

- **Incluye:** registro e inicio de sesión, configuración del plan, generación del menú, recetas, lista de compras y comparador de supermercados en Panamá.
- **No incluye (por ahora):** compra o pago en línea, entrega a domicilio, ni integración directa con los sistemas de los supermercados.
