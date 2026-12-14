/**
 * Recetas semilla de cocina panameña y casera (issue #5).
 * Cantidades en unidades base (g, ml o unidades) para `base_servings` porciones.
 * La nutrición es estimada (BR-15).
 */

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface RecipeSeed {
  id: string;
  name: string;
  meal: MealType[];
  prep_minutes: number;
  base_servings: number;
  appliances: string[];
  tags: string[];
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  ingredients: [key: string, amount: number][];
  steps: string[];
}

export const RECIPES: RecipeSeed[] = [
  // ---------- Desayunos ----------
  {
    id: 'avena-guineo', name: 'Avena con guineo y canela', meal: ['breakfast'], prep_minutes: 10, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'rapido-entre-semana', 'para-ninos'], kcal: 380, protein_g: 12, carbs_g: 64, fat_g: 8,
    ingredients: [['avena', 240], ['leche', 1000], ['guineo', 450], ['azucar', 40]],
    steps: ['Calienta la leche a fuego medio.', 'Agrega la avena y cocina 5 minutos sin dejar de mover.', 'Endulza y sirve con guineo en rodajas.'],
  },
  {
    id: 'tortilla-maiz-huevo', name: 'Tortilla de maíz con huevo', meal: ['breakfast'], prep_minutes: 15, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'vegetariano', 'sin-gluten'], kcal: 420, protein_g: 18, carbs_g: 42, fat_g: 19,
    ingredients: [['harina_maiz', 400], ['huevos', 8], ['aceite', 60], ['sal', 5]],
    steps: ['Mezcla la harina de maíz con agua tibia y sal hasta formar una masa.', 'Forma tortillas gruesas y fríelas 3 minutos por lado.', 'Sirve con huevos fritos o revueltos encima.'],
  },
  {
    id: 'huevos-tostadas', name: 'Huevos revueltos con tostadas', meal: ['breakfast'], prep_minutes: 10, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'rapido-entre-semana', 'para-ninos'], kcal: 350, protein_g: 17, carbs_g: 30, fat_g: 16,
    ingredients: [['huevos', 8], ['pan', 320], ['tomate', 250], ['mantequilla', 30], ['sal', 3]],
    steps: ['Tuesta el pan en la sartén con un poco de mantequilla.', 'Revuelve los huevos a fuego bajo hasta que estén cremosos.', 'Sirve con tomate en rodajas.'],
  },
  {
    id: 'carimanolas-horno', name: 'Carimañolas de yuca al horno', meal: ['breakfast'], prep_minutes: 45, base_servings: 4,
    appliances: ['horno'], tags: ['cocina-panamena', 'sin-gluten', 'sin-lacteos'], kcal: 430, protein_g: 18, carbs_g: 58, fat_g: 13,
    ingredients: [['yuca', 900], ['carne_molida', 300], ['cebolla', 100], ['ajo', 10], ['aceite', 30], ['sal', 5]],
    steps: ['Cocina la yuca hasta que esté suave y hazla puré.', 'Sofríe la carne con cebolla y ajo.', 'Rellena porciones de masa con la carne, cierra y hornea 20 minutos a 200 °C.'],
  },
  {
    id: 'huevos-rancheros', name: 'Huevos con tomate y cebolla', meal: ['breakfast', 'dinner'], prep_minutes: 15, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'sin-gluten', 'sin-lacteos', 'bajo-en-carbohidratos', 'rapido-entre-semana'], kcal: 310, protein_g: 16, carbs_g: 12, fat_g: 20,
    ingredients: [['huevos', 8], ['tomate', 400], ['cebolla', 150], ['pimenton', 100], ['aceite', 30], ['sal', 4]],
    steps: ['Sofríe cebolla y pimentón en tiras.', 'Agrega el tomate picado y cocina 5 minutos.', 'Abre los huevos encima, tapa y cocina hasta que cuajen.'],
  },
  {
    id: 'platano-huevo-queso', name: 'Plátano maduro con huevo y queso', meal: ['breakfast'], prep_minutes: 20, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'vegetariano', 'sin-gluten', 'para-ninos'], kcal: 450, protein_g: 19, carbs_g: 52, fat_g: 18,
    ingredients: [['platano', 1000], ['huevos', 4], ['queso', 200], ['aceite', 40]],
    steps: ['Corta el plátano maduro en tajadas y dóralo.', 'Fríe los huevos.', 'Sirve con queso blanco en lonjas.'],
  },
  {
    id: 'avena-agua-canela', name: 'Avena en agua con guineo', meal: ['breakfast'], prep_minutes: 10, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'sin-lacteos', 'rapido-entre-semana', 'bajo-en-sodio'], kcal: 300, protein_g: 9, carbs_g: 58, fat_g: 5,
    ingredients: [['avena', 240], ['guineo', 450], ['azucar', 40]],
    steps: ['Hierve 4 tazas de agua con una raja de canela.', 'Agrega la avena y cocina 5 minutos.', 'Endulza y sirve con guineo picado.'],
  },
  {
    id: 'yuca-frita-huevo', name: 'Yuca frita con huevo', meal: ['breakfast'], prep_minutes: 30, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'vegetariano', 'sin-gluten', 'sin-lacteos'], kcal: 460, protein_g: 14, carbs_g: 62, fat_g: 18,
    ingredients: [['yuca', 800], ['huevos', 6], ['aceite', 80], ['sal', 5]],
    steps: ['Sancocha la yuca con sal hasta que esté suave y córtala en bastones.', 'Fríela hasta que dore.', 'Sirve con huevos fritos.'],
  },
  {
    id: 'emparedado-huevo', name: 'Emparedado de huevo y tomate', meal: ['breakfast'], prep_minutes: 10, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'sin-lacteos', 'rapido-entre-semana', 'para-ninos'], kcal: 380, protein_g: 18, carbs_g: 40, fat_g: 15,
    ingredients: [['pan', 400], ['huevos', 6], ['tomate', 250], ['aceite', 20], ['sal', 3]],
    steps: ['Fríe o revuelve los huevos.', 'Arma los emparedados con tomate en rodajas.', 'Tuesta en la sartén si quieres.'],
  },
  {
    id: 'frijoles-tortilla', name: 'Frijoles con tortilla de maíz', meal: ['breakfast', 'dinner'], prep_minutes: 25, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'vegetariano', 'sin-gluten', 'sin-lacteos'], kcal: 440, protein_g: 17, carbs_g: 70, fat_g: 10,
    ingredients: [['frijoles', 300], ['harina_maiz', 300], ['cebolla', 80], ['aceite', 30], ['sal', 5]],
    steps: ['Cocina los frijoles con cebolla hasta que espesen.', 'Haz tortillas con la harina de maíz, agua y sal.', 'Sírvelas juntas.'],
  },
  // ---------- Almuerzos ----------
  {
    id: 'arroz-con-pollo', name: 'Arroz con pollo', meal: ['lunch'], prep_minutes: 45, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'sin-gluten', 'sin-lacteos', 'alto-en-proteina', 'para-ninos'], kcal: 612, protein_g: 34, carbs_g: 78, fat_g: 17,
    ingredients: [['pollo', 900], ['arroz', 400], ['cebolla', 150], ['pimenton', 100], ['zanahoria', 150], ['guisantes', 150], ['culantro', 15], ['aceite', 30], ['sal', 8]],
    steps: ['Dora el pollo sazonado y reserva.', 'Sofríe cebolla, pimentón y culantro; agrega arroz, zanahoria, guisantes y 4 tazas de agua.', 'Incorpora el pollo y cocina tapado 25 minutos a fuego bajo.'],
  },
  {
    id: 'lentejas-arroz-maduro', name: 'Lentejas con arroz y maduro', meal: ['lunch'], prep_minutes: 40, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'vegetariano', 'sin-gluten', 'sin-lacteos'], kcal: 560, protein_g: 22, carbs_g: 92, fat_g: 9,
    ingredients: [['lentejas', 400], ['arroz', 300], ['platano', 500], ['cebolla', 100], ['ajo', 10], ['tomate', 150], ['aceite', 30], ['sal', 6]],
    steps: ['Cocina las lentejas con sofrito de cebolla, ajo y tomate durante 30 minutos.', 'Prepara el arroz blanco.', 'Fríe el maduro en tajadas y sirve todo junto.'],
  },
  {
    id: 'sancocho', name: 'Sancocho panameño', meal: ['lunch'], prep_minutes: 60, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'sin-gluten', 'sin-lacteos', 'alto-en-proteina'], kcal: 520, protein_g: 31, carbs_g: 58, fat_g: 15,
    ingredients: [['pollo', 1000], ['name', 700], ['culantro', 30], ['maiz_grano', 300], ['cebolla', 150], ['ajo', 15], ['arroz', 250], ['sal', 10]],
    steps: ['Hierve el pollo con cebolla y ajo 30 minutos.', 'Agrega el ñame y el maíz; cocina hasta que el ñame espese el caldo.', 'Termina con culantro picado y sirve con arroz blanco.'],
  },
  {
    id: 'carne-guisada', name: 'Carne molida guisada con arroz', meal: ['lunch', 'dinner'], prep_minutes: 35, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'sin-gluten', 'sin-lacteos', 'alto-en-proteina', 'para-ninos'], kcal: 640, protein_g: 33, carbs_g: 70, fat_g: 22,
    ingredients: [['carne_molida', 700], ['arroz', 400], ['papa', 400], ['tomate', 250], ['cebolla', 150], ['pimenton', 100], ['salsa_tomate', 170], ['aceite', 20], ['sal', 6]],
    steps: ['Sofríe cebolla y pimentón; agrega la carne y dórala.', 'Añade tomate, pasta de tomate y papa en cubos; cocina 20 minutos.', 'Sirve con arroz blanco.'],
  },
  {
    id: 'frijoles-arroz-pollo', name: 'Frijoles con arroz y pollo guisado', meal: ['lunch'], prep_minutes: 50, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'sin-gluten', 'sin-lacteos', 'alto-en-proteina'], kcal: 650, protein_g: 38, carbs_g: 84, fat_g: 15,
    ingredients: [['frijoles', 400], ['arroz', 350], ['pollo', 700], ['cebolla', 150], ['ajo', 10], ['salsa_tomate', 170], ['aceite', 30], ['sal', 8]],
    steps: ['Cocina los frijoles remojados hasta que estén suaves.', 'Guisa el pollo con cebolla, ajo y pasta de tomate.', 'Sirve con arroz blanco.'],
  },
  {
    id: 'pasta-carne', name: 'Pasta con salsa de carne', meal: ['lunch', 'dinner'], prep_minutes: 30, base_servings: 4,
    appliances: ['estufa'], tags: ['para-ninos', 'rapido-entre-semana', 'sin-lacteos'], kcal: 620, protein_g: 30, carbs_g: 80, fat_g: 18,
    ingredients: [['pasta', 500], ['carne_molida', 450], ['tomate', 300], ['salsa_tomate', 170], ['cebolla', 100], ['ajo', 10], ['aceite', 20], ['sal', 6]],
    steps: ['Hierve la pasta en agua con sal.', 'Dora la carne con cebolla y ajo; agrega tomate y pasta de tomate.', 'Mezcla con la pasta y sirve.'],
  },
  {
    id: 'pollo-guisado-papas', name: 'Pollo guisado con papas', meal: ['lunch', 'dinner'], prep_minutes: 45, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'sin-gluten', 'sin-lacteos', 'alto-en-proteina'], kcal: 540, protein_g: 36, carbs_g: 40, fat_g: 20,
    ingredients: [['pollo', 1000], ['papa', 600], ['zanahoria', 200], ['tomate', 250], ['cebolla', 150], ['ajo', 10], ['culantro', 10], ['aceite', 30], ['sal', 8]],
    steps: ['Sofríe cebolla, ajo y tomate.', 'Agrega el pollo, papa y zanahoria con una taza de agua.', 'Cocina tapado 35 minutos y termina con culantro.'],
  },
  // ---------- Cenas ----------
  {
    id: 'tortilla-vegetales', name: 'Tortilla de papa y espinaca', meal: ['dinner'], prep_minutes: 25, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'sin-gluten', 'sin-lacteos'], kcal: 410, protein_g: 21, carbs_g: 26, fat_g: 23,
    ingredients: [['huevos', 8], ['papa', 500], ['espinaca', 200], ['cebolla', 100], ['aceite', 40], ['sal', 4]],
    steps: ['Sofríe papa en cubos y cebolla hasta dorar.', 'Agrega espinaca y los huevos batidos.', 'Cocina tapado a fuego bajo 8 minutos.'],
  },
  {
    id: 'ensalada-garbanzos', name: 'Ensalada de garbanzos y atún', meal: ['dinner', 'lunch'], prep_minutes: 15, base_servings: 4,
    appliances: [], tags: ['rapido-entre-semana', 'sin-gluten', 'sin-lacteos', 'alto-en-proteina', 'mediterraneo'], kcal: 450, protein_g: 29, carbs_g: 40, fat_g: 18,
    ingredients: [['garbanzos', 850], ['atun', 280], ['pepino', 300], ['tomate', 300], ['cebolla', 80], ['limon', 120], ['aceite', 30], ['sal', 4]],
    steps: ['Escurre garbanzos y atún.', 'Pica pepino, tomate y cebolla.', 'Mezcla y adereza con limón, aceite y sal.'],
  },
  {
    id: 'sopa-lentejas', name: 'Sopa de lentejas con papa', meal: ['dinner'], prep_minutes: 40, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'sin-gluten', 'sin-lacteos', 'bajo-en-sodio'], kcal: 380, protein_g: 20, carbs_g: 60, fat_g: 6,
    ingredients: [['lentejas', 350], ['papa', 400], ['zanahoria', 200], ['cebolla', 100], ['ajo', 10], ['culantro', 10], ['sal', 5]],
    steps: ['Sofríe cebolla y ajo.', 'Agrega lentejas, papa, zanahoria y 6 tazas de agua.', 'Cocina 30 minutos y termina con culantro.'],
  },
  {
    id: 'arroz-huevo-vegetales', name: 'Arroz frito con huevo y vegetales', meal: ['dinner'], prep_minutes: 20, base_servings: 4,
    appliances: ['estufa'], tags: ['vegetariano', 'rapido-entre-semana', 'sin-lacteos', 'para-ninos'], kcal: 480, protein_g: 16, carbs_g: 72, fat_g: 14,
    ingredients: [['arroz', 350], ['huevos', 4], ['zanahoria', 150], ['guisantes', 150], ['cebolla', 100], ['repollo', 200], ['aceite', 40], ['sal', 5]],
    steps: ['Cocina el arroz y déjalo enfriar.', 'Saltea los vegetales en aceite caliente.', 'Agrega el arroz y los huevos revueltos; mezcla bien.'],
  },
  {
    id: 'emparedado-atun', name: 'Emparedado de atún con ensalada', meal: ['dinner'], prep_minutes: 10, base_servings: 4,
    appliances: [], tags: ['rapido-entre-semana', 'alto-en-proteina', 'sin-lacteos', 'alto-en-sodio'], kcal: 420, protein_g: 26, carbs_g: 44, fat_g: 14,
    ingredients: [['pan', 400], ['atun', 280], ['tomate', 200], ['repollo', 200], ['limon', 60], ['sal', 2]],
    steps: ['Mezcla el atún con limón y sal.', 'Arma los emparedados con tomate.', 'Sirve con ensalada de repollo.'],
  },
  {
    id: 'yuca-huevo-ensalada', name: 'Yuca sancochada con huevo y ensalada', meal: ['dinner'], prep_minutes: 30, base_servings: 4,
    appliances: ['estufa'], tags: ['cocina-panamena', 'vegetariano', 'sin-gluten', 'sin-lacteos'], kcal: 430, protein_g: 15, carbs_g: 66, fat_g: 12,
    ingredients: [['yuca', 900], ['huevos', 6], ['repollo', 250], ['tomate', 200], ['limon', 120], ['aceite', 20], ['sal', 6]],
    steps: ['Hierve la yuca con sal hasta que esté suave.', 'Prepara huevos duros o fritos.', 'Sirve con ensalada de repollo y tomate con limón.'],
  },
];
