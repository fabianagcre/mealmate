# Criterios de aceptación

Escritos en Gherkin. Cada historia de usuario en GitHub Issues enlaza su sección. Los escenarios se convierten en pruebas automatizadas.

## HU-01 Registro e inicio de sesión

```gherkin
Escenario: Crear cuenta con correo
  Dado que estoy en la pantalla de acceso
  Cuando elijo "Crear cuenta" e ingreso nombre, correo y una contraseña de 8 caracteres o más
  Entonces se crea mi cuenta y entro al dashboard

Escenario: Contraseña muy corta
  Dado que estoy creando una cuenta
  Cuando ingreso una contraseña de menos de 8 caracteres
  Entonces veo un mensaje de error y no se crea la cuenta

Escenario: Proteger rutas privadas
  Dado que no he iniciado sesión
  Cuando intento abrir el dashboard
  Entonces soy redirigido a la pantalla de acceso
```

## HU-02 Configurar un plan

```gherkin
Escenario: Ver el costo por persona por día al instante
  Dado que estoy en "Nuevo plan"
  Cuando ingreso $150, 7 días y 3 personas
  Entonces el resumen muestra "$7.14" por persona por día

Escenario: Presupuesto por debajo del mínimo
  Cuando ingreso un presupuesto menor a $10
  Entonces el botón "Generar mi menú" está deshabilitado y veo el motivo   # BR-02

Escenario: Presupuesto ajustado
  Cuando el presupuesto por persona por día es menor a $3.00
  Entonces veo el aviso de plan limitado   # BR-03
```

## HU-03 Generar el menú

```gherkin
Escenario: Plan dentro del presupuesto
  Dado una configuración válida con presupuesto de $150
  Cuando genero el plan
  Entonces el costo total estimado es menor o igual a $150   # BR-01
  Y el plan tiene 3 comidas por cada día   # BR-04

Escenario: Respetar restricciones
  Dado que marqué "Sin lácteos"
  Cuando genero el plan
  Entonces ninguna receta del plan contiene ingredientes con lácteos   # BR-06

Escenario: Respetar electrodomésticos
  Dado que no marqué "Horno"
  Cuando genero el plan
  Entonces ninguna receta del plan requiere horno   # BR-07

Escenario: Pantalla de carga
  Cuando el plan está en estado "generating"
  Entonces veo el progreso y al terminar se muestra el menú
```

## HU-04 Ver el menú y las recetas

```gherkin
Escenario: Navegar por días
  Dado un plan listo de 7 días
  Cuando selecciono el miércoles
  Entonces veo desayuno, almuerzo y cena de ese día con su costo por porción

Escenario: Ver receta
  Cuando selecciono una comida
  Entonces veo ingredientes, pasos y nutrición marcada como estimada   # BR-15
```

## HU-05 Lista de compras

```gherkin
Escenario: Lista agrupada por supermercado
  Dado un plan listo
  Cuando abro la lista de compras
  Entonces veo los productos agrupados por la tienda donde son más baratos   # BR-12
  Y cada cantidad corresponde a una presentación que se vende   # BR-11

Escenario: Marcar producto comprado
  Cuando marco un producto
  Entonces aparece tachado y el progreso de compra aumenta
  Y el cambio se mantiene al recargar la página
```

## HU-06 Comparador de supermercados

```gherkin
Escenario: Comparar totales
  Dado un plan listo
  Cuando abro el comparador
  Entonces veo el total de la compra en cada tienda y el de la combinación recomendada
  Y el ahorro se calcula según BR-13

Escenario: Precio desactualizado
  Dado un precio capturado hace más de 48 horas
  Entonces se muestra con la marca "desactualizado"   # BR-09
```

## HU-07 Actualización de precios (scraping)

```gherkin
Escenario: Corrida diaria
  Dado que son las 5:00 a. m.
  Entonces se encola una corrida por cada tienda activa
  Y al terminar cada corrida queda registrada con su estado y número de productos

Escenario: Precio anómalo
  Dado que un producto costaba $2.00
  Cuando el scraper obtiene $3.50
  Entonces el precio queda en cuarentena y no se usa en planes   # BR-10

Escenario: Frecuencia de peticiones
  Entonces el scraper espera al menos 2 segundos entre peticiones a la misma tienda   # BR-08
```
