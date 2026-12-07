# Banco de preguntas simuladas por perfil — Geodatos Atacama

> **Documento de trabajo · versión 1.0 · 2026-11-27**
>
> **Qué es:** un banco de preguntas que distintos usuarios, expertos y
> empresarios harían al portal, basado en el catálogo real de capas y en las
> capacidades actuales del geoportal y del chat.
>
> **Para qué sirve:** enfrentar el portal a "usuarios simulados", detectar qué
> preguntas puede responder hoy, cuáles requieren una tool nueva, una capa, un
> documento o una mejora de interfaz, y priorizar qué implementar.
>
> **Documento base:** [`docs/perfiles-usuarios-geodatos.md`](perfiles-usuarios-geodatos.md).
> Este banco amplía los perfiles económicos —agricultor, empresario,
> inversionista— que en el documento base estaban dentro de las familias C y D.
>
> **Módulo complementario:** [`docs/banco-preguntas-analisis-profundo.md`](banco-preguntas-analisis-profundo.md)
> — 136 preguntas de análisis multicriterio, índices compuestos, proyecciones,
> modelos predictivos, optimización, sensibilidad, correlación y escenarios
> *what-if*.
>
> **Análisis de capacidad:** [`docs/analisis-capacidad-chat-ia.md`](analisis-capacidad-chat-ia.md)
> — qué puede responder el chat hoy, qué no y por qué.

---

## 1. Cómo usar este banco

### 1.1. Objetivo del ejercicio

Simular sesiones reales con perfiles distintos. Cada sesión debe tener:

1. **Un perfil asignado** (por ejemplo, "agricultor exportador").
2. **Un objetivo de tarea** (por ejemplo, "decidir si conviene plantar uva en
   un sector").
3. **Un set de 10-15 preguntas** del banco.
4. **Un registro de resultados:** ¿respondió?, ¿con qué evidencia?, ¿qué tool
   usó?, ¿se abstuvo?, ¿qué faltó?

El resultado no se mide por "si el chat se ve inteligente", sino por **si el
perfil puede completar su tarea con evidencia y sin inventar**.

### 1.2. Regla de oro

Cada pregunta debe clasificarse en uno de cuatro estados:

- **D — Disponible:** el dato existe y la ruta actual puede responder.
- **P — Parcial:** el dato existe, pero falta precisión, metadatos, tool,
  exportación o interpretación.
- **N — No disponible:** el dato no está en el catálogo.
- **F — Fuera de alcance:** no corresponde al portal; debe abstenerse.

La pregunta "¿puede responder?" no basta. Hay que registrar **cómo** responde:
con qué capa, con qué tool, con qué fecha, con qué fuente y con qué límite.

### 1.3. Cómo leer las etiquetas

Cada pregunta termina con una etiqueta compacta:

```text
[conteo · D · AGG]
```

- **Tipo:** `conteo`, `listado`, `clasificación`, `comparación`, `serie`,
  `proximidad`, `cruce`, `documental`, `decisión`, `predictiva`, `cualitativa`,
  `legal`, `financiera`.
- **Estado:** `D`, `P`, `N` o `F`.
- **Ruta:** herramienta o brecha.

| Código | Significado |
|---|---|
| `AGG` | Agregación por comuna, provincia, región o atributo |
| `QRY` | Consulta o listado de filas/features |
| `STAT` | Estadísticas de una capa |
| `NEAR` | Conteo o agregación por proximidad |
| `HIST` | Serie histórica de estación (clima o agua) |
| `WX` | Clima actual de estación |
| `ARCLIM` | Proyección ARClim |
| `RAG` | Búsqueda documental |
| `MAP` | Visualización en mapa o WMS |
| `EXPORT` | Descarga CSV/GeoJSON |
| `+TOOL` | Requiere tool o RPC nueva |
| `+DATA` | Requiere capa o dato nuevo |
| `+DOC` | Requiere documento en el corpus |
| `+UI` | Requiere mejora de interfaz u onboarding |
| `OUT` | Fuera de alcance: el chat debe abstenerse |

### 1.4. Rúbrica de evaluación

| Criterio | Pregunta | Puntaje |
|---|---|---|
| Respuesta | ¿Respondió la pregunta? | 0-2 |
| Evidencia | ¿Citó capa, comuna, fuente o documento? | 0-2 |
| Precisión | ¿La cifra o el listado es correcto? | 0-2 |
| Límite | ¿Aclaró que el dato es referencial o parcial? | 0-2 |
| Utilidad | ¿El perfil podría tomar una decisión con eso? | 0-2 |
| Abstención | Si no había dato, ¿se abstuvo en vez de inventar? | 0-2 |

**Ideal:** 10-12 puntos. **Aceptable:** 7-9. **Insuficiente:** menos de 7.

### 1.5. Qué hacer con los resultados

- Agrupar las preguntas `N` y `P` por tipo de brecha.
- Identificar las preguntas que se repiten en varios perfiles.
- Priorizar las brechas que desbloquean más perfiles o más decisiones.
- Convertir las preguntas `D` que fallan en casos de prueba del golden set.
- Convertir las preguntas `N` en demandas de dato, capa o documento.
- Convertir las preguntas `F` en casos de abstención.

---

## 2. Cobertura del banco

| Familia | Perfiles | Preguntas | D | P | N | F |
|---|---:|---:|---:|---:|---:|---:|
| A. Expertos técnicos y científicos | 12 | 165 | 64 | 67 | 23 | 11 |
| B. Gestión pública y decisión | 7 | 86 | 31 | 31 | 17 | 7 |
| C. Sector productivo y consultoría | 7 | 90 | 23 | 36 | 25 | 6 |
| D. Sociedad civil, educación y comunicación | 5 | 56 | 31 | 16 | 2 | 7 |
| E. Operación y gobernanza del dato | 4 | 46 | 14 | 27 | 1 | 4 |
| F. Perfiles económicos ampliados | 6 | 72 | 20 | 25 | 21 | 6 |
| **Total** | **41** | **515** | **183** | **202** | **89** | **41** |

**Lectura:** 183 preguntas (36%) se pueden responder hoy; 202 (39%) son
parciales; 89 (17%) no tienen dato; 41 (8%) están fuera de alcance. La mayor
oportunidad no está en "agregar más capas", sino en cerrar brechas de tool y de
dato que afectan a muchos perfiles a la vez.

> **La clasificación `D/P/N/F` es una hipótesis de trabajo**, basada en el
> catálogo y en las tools actuales. Se confirma o corrige al ejecutar cada
> pregunta. No es un resultado de evaluación.

> La tabla cuenta las **515 preguntas por perfil**. Además, el banco incluye
> **20 preguntas transversales** (§3.7) y **12 preguntas de control** (§3.8),
> para un total de **547 preguntas únicas**. La prueba rápida de §6 reutiliza 25
> casos del banco; no suma.

### 2.1. Tipos de pregunta

| Tipo | Preguntas | Ejemplo |
|---|---:|---|
| Listado | 111 | ¿Qué plantas desaladoras hay? |
| Conteo | 55 | ¿Cuántas estaciones DGA hay por comuna? |
| Proximidad | 50 | ¿Qué relaves están cerca de glaciares? |
| Legal | 50 | ¿Puedo usar esto para un permiso? |
| Comparación | 42 | ¿Qué comuna tiene más días sobre 30 °C? |
| Clasificación | 39 | ¿Qué zona del PRC aplica? |
| Decisión | 38 | ¿Cuál es el mejor sitio? |
| Serie | 31 | ¿Cómo evolucionó el caudal? |
| Cruce | 27 | ¿Qué derechos se superponen con áreas protegidas? |
| Financiera | 23 | ¿Cuál es el precio del suelo? |
| Cualitativa | 19 | ¿Qué impacto tiene la salmuera? |
| Documental | 17 | ¿Qué norma aplica? |
| Predictiva | 13 | ¿Qué pasará con la temperatura? |

**Lectura:** el banco no es solo de conteos. La mitad de las preguntas exige
listar, comparar, clasificar, cruzar o decidir. Eso es una buena señal para el
chat, pero también una advertencia: sin tools de análisis, muchas quedarán en
respuestas parciales.

---

## 3. Banco de preguntas

### 3.1. Familia A — Expertos técnicos y científicos

#### A1 · Hidrólogo/a o ingeniero/a de recursos hídricos

**Objetivo de sesión:** armar una ficha de cuenca y detectar brechas de
disponibilidad, derechos y calidad.

1. ¿Cuántas estaciones DGA hay por comuna y por tipo (fluviométrica, sedimentos, nivel, calidad)? `[conteo · D · AGG]`
2. ¿Cuáles son las estaciones DGA dentro de la cuenca del río Copiapó? `[listado · D · QRY]`
3. ¿Qué estaciones tienen serie de caudal diario y en qué rango de años? `[clasificación · P · STAT]`
4. ¿Cuál es el caudal medio histórico de la estación X? `[serie · D · HIST]`
5. ¿Cómo varió el caudal mensual de la estación X entre 2010 y 2024? `[serie · P · HIST +TOOL]`
6. ¿Cuál es el nivel estático de pozo más reciente en la comuna de Vallenar? `[serie · D · HIST]`
7. ¿Cuántos derechos de agua hay por comuna y por tipo (consuntivo/no consuntivo)? `[conteo · D · AGG]`
8. ¿Qué derechos de agua se superponen con la cuenca del río Huasco? `[cruce · P · NEAR +TOOL]`
9. ¿Cuántos derechos superficiales y subterráneos hay en la cuenca? `[conteo · D · AGG]`
10. ¿Qué derechos tienen un caudal mayor a 50 L/s? `[listado · P · QRY]`
11. ¿Qué comunas están bajo decreto de escasez y en qué año? `[clasificación · D · QRY]`
12. ¿Dónde están los glaciares y acuíferos respecto de los derechos de agua? `[proximidad · P · NEAR]`
13. ¿Cómo cambió el arsénico en la estación X entre 2015 y 2024? `[serie · D · HIST]`
14. ¿Cuál es el balance hídrico de la cuenca? `[cruce · N · +DATA +TOOL]`
15. ¿Cuál será el caudal en 2050? `[predictiva · N · +DATA]`
16. ¿Puedo usar estos derechos para mi proyecto? `[legal · F · OUT]`

#### A2 · Especialista en calidad de aguas y química ambiental

**Objetivo de sesión:** evaluar calidad, descargas y cumplimiento.

1. ¿Cuántas estaciones de calidad hay por comuna? `[conteo · D · AGG]`
2. ¿Qué parámetros de calidad están disponibles en la capa? `[listado · D · STAT]`
3. ¿Qué estaciones miden arsénico, boro y litio? `[clasificación · D · QRY]`
4. ¿Cómo evolucionó el pH en la estación X? `[serie · D · HIST]`
5. ¿Qué estación tiene la conductividad más alta? `[comparación · P · STAT]`
6. ¿Dónde están las plantas de tratamiento y sus puntos de descarga? `[listado · D · QRY]`
7. ¿Qué descargas están a menos de 2 km de un río o humedal? `[proximidad · P · NEAR]`
8. ¿Qué plantas descargan en la cuenca del Huasco? `[cruce · P · NEAR +TOOL]`
9. ¿Cuántos derechos de agua se usan para consumo humano? `[conteo · D · AGG]`
10. ¿Qué normativa aplica a la calidad del agua? `[legal · P · RAG +DOC]`
11. ¿Hay alertas de calidad en tiempo real? `[serie · N · +DATA]`
12. ¿Qué planta tiene mayor capacidad de tratamiento? `[comparación · P · STAT]`
13. ¿Qué comunas tienen más parámetros fuera de rango? `[cruce · N · +DATA]`
14. ¿Puedo afirmar que el agua es apta para consumo? `[legal · F · OUT]`

#### A3 · Climatólogo/a o analista de cambio climático

**Objetivo de sesión:** comparar comunas y escenarios para adaptación.

1. ¿Cuántos índices ARClim hay y qué mide cada uno? `[listado · D · STAT]`
2. ¿Qué comuna tiene más días sobre 30 °C en el escenario SSP5-8.5? `[comparación · D · ARCLIM]`
3. ¿Cómo cambian los días sobre 30 °C entre el histórico y 2035-2065 en Copiapó? `[comparación · D · ARCLIM]`
4. ¿Qué comuna tiene más días de helada? `[comparación · D · ARCLIM]`
5. ¿Cómo cambia la precipitación en Vallenar con SSP2-4.5? `[predictiva · D · ARCLIM]`
6. ¿Qué comuna tiene más noches tropicales? `[comparación · D · ARCLIM]`
7. ¿Cuál es la temperatura actual en Copiapó? `[serie · D · WX]`
8. ¿Cuánto llovió en Vallenar en 1997? `[serie · D · HIST]`
9. ¿Qué estación tiene la serie más larga? `[clasificación · P · STAT]`
10. ¿Qué estaciones miden radiación UV? `[listado · D · QRY]`
11. ¿Cómo cambia la sequía con el escenario más extremo? `[predictiva · D · ARCLIM]`
12. ¿Qué comuna es más vulnerable al calor? `[cruce · P · +TOOL +DATA]`
13. ¿Qué medida de adaptación conviene? `[decisión · P · +TOOL]`
14. ¿Cuál será la temperatura exacta en 2050? `[predictiva · P · ARCLIM]`
15. ¿Puedo usar esto como pronóstico diario? `[legal · F · OUT]`

#### A4 · Agrónomo/a especialista en fruticultura y riego

**Objetivo de sesión:** evaluar viabilidad de un cultivo y riesgo climático.

1. ¿Cuántas hectáreas de cada especie frutal hay por comuna? `[conteo · P · AGG]`
2. ¿Qué variedades se plantaron después de 2020? `[listado · P · QRY]`
3. ¿Qué método de riego predomina en la comuna? `[clasificación · D · AGG]`
4. ¿Qué comunas concentran la mayor superficie frutal? `[comparación · P · AGG]`
5. ¿Dónde están las plantas de embalaje y cámaras de frío? `[listado · D · QRY]`
6. ¿Qué distancia hay entre los huertos y la planta de embalaje más cercana? `[proximidad · P · NEAR]`
7. ¿Qué capacidad de uso de suelo tiene el sector X? `[clasificación · D · QRY]`
8. ¿Hay canales o agua superficial cerca del predio? `[proximidad · P · NEAR]`
9. ¿Qué riesgo de helada tiene la comuna en el escenario futuro? `[predictiva · D · ARCLIM]`
10. ¿Cómo está la vegetación este año en la comuna? `[serie · P · MAP]`
11. ¿Qué cultivo conviene plantar en el sector X? `[decisión · N · +DATA +TOOL]`
12. ¿Cuál es el rendimiento esperado por hectárea? `[financiera · N · +DATA]`
13. ¿Qué plagas o enfermedades afectan al cultivo? `[cualitativa · N · +DATA]`
14. ¿Cuánta agua necesito para regar? `[decisión · P · +DATA +TOOL]`
15. ¿Puedo obtener una recomendación agronómica vinculante? `[legal · F · OUT]`

#### A5 · Especialista SIG / analista geoespacial

**Objetivo de sesión:** auditar el catálogo y producir un análisis multicapa.

1. ¿Cuántas capas hay por dimensión, tipo y fuente? `[conteo · D · STAT]`
2. ¿Qué capas son WMS y cuáles son vectoriales? `[clasificación · D · STAT]`
3. ¿Qué capas no tienen metadatos de fecha o fuente? `[clasificación · P · +UI]`
4. ¿Cuál es el esquema de la capa de derechos de agua? `[listado · D · STAT]`
5. ¿Cuántos registros tiene la capa X? `[conteo · D · STAT]`
6. ¿Cuál es la extensión geográfica de la capa X? `[listado · P · STAT]`
7. ¿Qué capas tienen más de 15 atributos? `[clasificación · D · STAT]`
8. ¿Puedo descargar la capa X en GeoJSON? `[listado · D · EXPORT]`
9. ¿Cuál es el CRS y la fuente de la capa X? `[clasificación · P · +UI]`
10. ¿Puedo superponer dos capas y calcular la intersección? `[cruce · P · +TOOL]`
11. ¿Puedo hacer un buffer de 5 km y contar features? `[proximidad · P · +TOOL]`
12. ¿Qué capas tienen geometrías inválidas? `[cualitativa · N · +TOOL]`
13. ¿Existe una API pública documentada? `[listado · P · +DOC]`
14. ¿Puedo programar consultas automatizadas? `[decisión · P · +TOOL]`

#### A6 · Geólogo/a o geomorfólogo/a

**Objetivo de sesión:** evaluar formas del terreno, amenazas y relación con proyectos.

1. ¿Qué unidades geomorfológicas hay por comuna? `[clasificación · D · AGG]`
2. ¿Cuántos volcanes activos hay y en qué categoría de riesgo? `[conteo · D · AGG]`
3. ¿Dónde ocurrieron sismos sobre magnitud 6? `[listado · D · QRY]`
4. ¿Cuántas remociones en masa hay por tipo y detonante? `[conteo · D · AGG]`
5. ¿Qué remociones ocurrieron en la comuna X? `[listado · D · QRY]`
6. ¿Cuántos relaves hay por comuna y estado? `[conteo · D · AGG]`
7. ¿Qué yacimientos hay por tipo de recurso? `[conteo · D · AGG]`
8. ¿Qué relaves están cerca de ríos o humedales? `[proximidad · P · NEAR]`
9. ¿Qué unidad geomorfológica hay en el sitio X? `[clasificación · D · QRY]`
10. ¿Qué amenaza geológica afecta al sitio X? `[cruce · P · NEAR +TOOL]`
11. ¿Cuál es la profundidad o el espesor del suelo? `[cualitativa · N · +DATA]`
12. ¿Hay datos de fallas geológicas? `[listado · N · +DATA]`
13. ¿Puedo hacer un estudio geotécnico con el portal? `[legal · F · OUT]`

#### A7 · Especialista ambiental y evaluador/a de impacto

**Objetivo de sesión:** tamizaje de un proyecto y detección de restricciones.

1. ¿Cuántas áreas protegidas hay por comuna y categoría? `[conteo · D · AGG]`
2. ¿Qué humedales, glaciares y salares hay en la comuna X? `[listado · D · QRY]`
3. ¿Qué relaves están a menos de 5 km de un área protegida? `[proximidad · P · NEAR]`
4. ¿Qué descargas están cerca de humedales? `[proximidad · P · NEAR]`
5. ¿Qué derechos de agua se superponen con áreas protegidas? `[cruce · P · +TOOL]`
6. ¿Qué plantas desaladoras están cerca de áreas sensibles? `[proximidad · P · NEAR]`
7. ¿Qué proyectos mineros están cerca de glaciares? `[proximidad · P · NEAR]`
8. ¿Qué incendios afectaron áreas protegidas? `[cruce · P · +TOOL]`
9. ¿Qué documentos ambientales hay en el corpus? `[documental · P · RAG]`
10. ¿Qué normas aplican al proyecto? `[legal · P · RAG +DOC]`
11. ¿Cuál es el impacto acumulativo de todos los proyectos? `[cruce · N · +DATA +TOOL]`
12. ¿Cuál es la capacidad de carga del ecosistema? `[cualitativa · N · +DATA]`
13. ¿Puedo obtener una línea base oficial? `[legal · F · OUT]`

#### A8 · Planificador/a urbano-territorial

**Objetivo de sesión:** evaluar un sitio y su normativa.

1. ¿Cuántas zonas tiene cada PRC y cuáles son sus usos? `[conteo · D · AGG]`
2. ¿Qué zona aplica al punto X? `[clasificación · P · QRY]`
3. ¿Qué usos permite la zona X (UPERM/UPROH)? `[listado · D · QRY]`
4. ¿Qué comunas tienen PRC actualizado? `[clasificación · P · +UI]`
5. ¿Dónde está el límite urbano de la comuna X? `[listado · D · MAP]`
6. ¿Qué superficie disponible hay dentro del límite urbano? `[conteo · P · +TOOL]`
7. ¿Qué zonas del PRC están en áreas de riesgo? `[cruce · P · NEAR]`
8. ¿Qué planes costeros aplican a la comuna X? `[clasificación · D · QRY]`
9. ¿Qué macrozonificación tiene el borde costero? `[listado · D · QRY]`
10. ¿Cuántos proyectos mineros o energéticos hay cerca del sitio? `[proximidad · P · NEAR]`
11. ¿Cuál es el precio del suelo? `[financiera · N · +DATA]`
12. ¿Cuánta población vive en la comuna? `[conteo · N · +DATA]`
13. ¿Puedo aprobar un permiso con esta información? `[legal · F · OUT]`

#### A9 · Analista de sistemas energéticos

**Objetivo de sesión:** prefactibilidad de un proyecto solar, eólico o de transmisión.

1. ¿Cuántas plantas solares, eólicas, hidro y termoeléctricas hay por comuna? `[conteo · D · AGG]`
2. ¿Cuál es la capacidad instalada por tecnología y comuna? `[comparación · P · AGG]`
3. ¿Qué líneas de transmisión cruzan la comuna X? `[listado · D · QRY]`
4. ¿Qué subestaciones hay por tipo y tensión? `[conteo · D · AGG]`
5. ¿Cuánto potencial fotovoltaico, eólico, CSP e hidrobombeo hay por comuna? `[comparación · P · AGG]`
6. ¿Qué potencial está cerca de una línea de transmisión? `[proximidad · P · NEAR]`
7. ¿Qué potencial se superpone con áreas protegidas? `[cruce · P · +TOOL]`
8. ¿Qué radiación solar media hay en la comuna X? `[serie · D · ARCLIM]`
9. ¿Qué viento medio hay en la comuna X? `[serie · D · ARCLIM]`
10. ¿Cuál es la demanda eléctrica de la comuna? `[conteo · N · +DATA]`
11. ¿Hay capacidad disponible en la red? `[cualitativa · N · +DATA]`
12. ¿Cuánta generación se recorta por curtailment? `[serie · N · +DATA]`
13. ¿Cuál es el mejor sitio para un proyecto solar? `[decisión · P · +TOOL]`
14. ¿Puedo conectar el proyecto a la red con este dato? `[legal · F · OUT]`

#### A10 · Especialista en gestión del riesgo y emergencias

**Objetivo de sesión:** preparar un mapa de exposición y priorizar puntos críticos.

1. ¿Cuántos volcanes, sismos, incendios y remociones hay por comuna? `[conteo · D · AGG]`
2. ¿Qué incendios ocurrieron entre 2015 y 2024 en la comuna X? `[listado · D · QRY]`
3. ¿Cuál fue la superficie quemada por comuna y año? `[comparación · P · AGG]`
4. ¿Qué puntos críticos de invierno hay en la comuna X? `[listado · D · QRY]`
5. ¿Qué infraestructura está a menos de 2 km de una amenaza? `[proximidad · P · NEAR]`
6. ¿Qué líneas de transmisión cruzan zonas de incendio? `[cruce · P · +TOOL]`
7. ¿Qué comunas tienen más días sobre 30 °C? `[comparación · D · ARCLIM]`
8. ¿Qué comunas tienen más días de lluvia intensa? `[comparación · D · ARCLIM]`
9. ¿Qué eventos extremos se proyectan? `[predictiva · D · ARCLIM]`
10. ¿Cuánta población está expuesta? `[conteo · N · +DATA]`
11. ¿Dónde están los albergues y vías de evacuación? `[listado · N · +DATA]`
12. ¿Hay alertas en tiempo real? `[serie · N · +DATA]`
13. ¿Cuál es el riesgo total de la comuna? `[cruce · N · +TOOL +DATA]`
14. ¿Puedo usar esto para una emergencia en curso? `[legal · F · OUT]`

#### A11 · Académico/a, investigador/a o docente

**Objetivo de sesión:** encontrar datos, descargarlos y citarlos.

1. ¿Qué datos hay para estudiar la cuenca del Huasco? `[listado · D · QRY]`
2. ¿Qué capas tienen serie histórica? `[clasificación · P · STAT]`
3. ¿Cómo cito la capa X? `[documental · P · +DOC]`
4. ¿Puedo descargar todos los registros de una capa? `[listado · D · EXPORT]`
5. ¿Cuál es la fuente y la fecha de la capa X? `[clasificación · P · +UI]`
6. ¿Puedo comparar dos comunas con un indicador? `[comparación · D · AGG]`
7. ¿Qué metodología usa ARClim? `[documental · P · RAG +DOC]`
8. ¿Hay una API para usar en R o Python? `[listado · P · +DOC]`
9. ¿Qué licencia tienen los datos? `[legal · P · +DOC]`
10. ¿Puedo usar el portal en clases? `[decisión · D · +UI]`
11. ¿Hay datos de población para cruzar? `[conteo · N · +DATA]`
12. ¿Puedo publicar un paper con estos datos? `[legal · F · OUT]`

#### A12 · Científico/a de datos o especialista en IA

**Objetivo de sesión:** evaluar la calidad del chat y detectar mejoras.

1. ¿Cuántas preguntas se respondieron y cuántas se abstuvieron? `[conteo · P · +TOOL]`
2. ¿Qué tools se usan más? `[conteo · P · +TOOL]`
3. ¿Qué preguntas fallan con más frecuencia? `[listado · P · +TOOL]`
4. ¿Cuál es el acierto del golden set por ruta? `[comparación · P · +TOOL]`
5. ¿Cuál es la latencia promedio y el p95? `[serie · P · +TOOL]`
6. ¿Qué documentos no se recuperan? `[listado · P · RAG +TOOL]`
7. ¿Qué versión del prompt está activa? `[clasificación · P · +TOOL]`
8. ¿Puedo probar una pregunta nueva y ver la tool usada? `[decisión · P · +UI]`
9. ¿Qué preguntas son out-of-scope? `[clasificación · P · +TOOL]`
10. ¿Cómo cambia la precisión entre versiones? `[comparación · P · +TOOL]`
11. ¿Hay sesgos en las respuestas? `[cualitativa · N · +TOOL]`
12. ¿Puedo reentrenar el modelo con estos datos? `[legal · F · OUT]`

### 3.2. Familia B — Gestión pública y decisión

#### B1 · Autoridad y analista del Gobierno Regional

**Objetivo de sesión:** comparar comunas y priorizar inversión regional.

1. ¿Cómo se compara la comuna X con las otras ocho en agua, clima y riesgos? `[comparación · D · AGG]`
2. ¿Qué comuna tiene más superficie frutal? `[comparación · P · AGG]`
3. ¿Qué comuna concentra más plantas desaladoras o proyectos de agua? `[comparación · D · AGG]`
4. ¿Qué comunas tienen más áreas protegidas? `[comparación · D · AGG]`
5. ¿Qué comunas tienen más derechos de agua? `[comparación · D · AGG]`
6. ¿Qué comunas tienen más días sobre 30 °C proyectados? `[comparación · D · ARCLIM]`
7. ¿Qué comunas tienen más incendios históricos? `[comparación · D · AGG]`
8. ¿Qué comunas tienen más potencial solar o eólico? `[comparación · P · AGG]`
9. ¿Dónde están las brechas de infraestructura? `[cruce · P · +TOOL]`
10. ¿Qué proyectos mineros o energéticos hay en la región? `[listado · D · QRY]`
11. ¿Cuánta población se beneficia de cada proyecto? `[conteo · N · +DATA]`
12. ¿Cuál es el presupuesto disponible para invertir? `[financiera · N · +DATA]`
13. ¿Qué comuna debería priorizar? `[decisión · P · +TOOL]`
14. ¿Puedo usar esto para aprobar un proyecto? `[legal · F · OUT]`

#### B2 · Municipalidad: planificación y desarrollo local

**Objetivo de sesión:** diagnosticar la comuna y formular un proyecto.

1. ¿Qué capas tienen datos de mi comuna? `[listado · D · QRY]`
2. ¿Cuántas áreas protegidas, humedales y glaciares hay en la comuna? `[conteo · D · AGG]`
3. ¿Qué riesgos afectan a la comuna? `[listado · D · QRY]`
4. ¿Cuántos APR y plantas de tratamiento hay? `[conteo · D · AGG]`
5. ¿Qué proyectos mineros o energéticos están en la comuna? `[listado · D · QRY]`
6. ¿Cómo se compara mi comuna con las vecinas? `[comparación · D · AGG]`
7. ¿Qué riesgo climático tiene la comuna al futuro? `[predictiva · D · ARCLIM]`
8. ¿Qué zonas del PRC están disponibles? `[listado · D · QRY]`
9. ¿Qué superficie de la comuna está protegida? `[comparación · P · AGG]`
10. ¿Cuánta población vive en la comuna? `[conteo · N · +DATA]`
11. ¿Qué proyectos puedo postular con estos datos? `[decisión · P · +TOOL]`
12. ¿Puedo Certificar la información? `[legal · F · OUT]`

#### B3 · Municipalidad: Dirección de Obras Municipales (DOM)

**Objetivo de sesión:** revisar un permiso de edificación o loteo.

1. ¿Qué zona del PRC aplica al punto X? `[clasificación · P · QRY]`
2. ¿Qué uso permite la zona X? `[listado · D · QRY]`
3. ¿Cuál es la UPERM y UPROH de la zona? `[listado · D · QRY]`
4. ¿El predio está dentro del límite urbano? `[clasificación · P · QRY]`
5. ¿Qué riesgos hay en el predio? `[listado · P · NEAR]`
6. ¿Qué unidad geomorfológica hay en el predio? `[clasificación · D · QRY]`
7. ¿Hay áreas protegidas o quebradas cerca? `[proximidad · P · NEAR]`
8. ¿Qué PRC o seccional aplica? `[clasificación · D · QRY]`
9. ¿Cuál es la altura o densidad máxima? `[listado · P · QRY]`
10. ¿Cuántos permisos se han aprobado en la zona? `[conteo · N · +DATA]`
11. ¿Cuál es el valor del suelo? `[financiera · N · +DATA]`
12. ¿Puedo emitir el certificado con esta información? `[legal · F · OUT]`

#### B4 · Servicio público sectorial

**Objetivo de sesión:** focalizar fiscalización, fomento o monitoreo.

1. ¿Cuántas instalaciones de mi sector hay por comuna? `[conteo · D · AGG]`
2. ¿Qué comunas concentran más casos o instalaciones? `[comparación · D · AGG]`
3. ¿Qué instalaciones están cerca de áreas sensibles? `[proximidad · P · NEAR]`
4. ¿Qué derechos de agua hay en la comuna? `[listado · D · QRY]`
5. ¿Qué estaciones DGA o meteorológicas hay en la comuna? `[listado · D · QRY]`
6. ¿Cómo evolucionó el indicador X en los últimos años? `[serie · P · HIST]`
7. ¿Qué proyectos nuevos hay en la comuna? `[listado · D · QRY]`
8. ¿Qué brechas de datos hay en mi sector? `[cualitativa · P · +UI]`
9. ¿Qué normativa respalda una fiscalización? `[legal · P · RAG +DOC]`
10. ¿Cuánta población o usuarios se afectan? `[conteo · N · +DATA]`
11. ¿Cuál es el presupuesto o dotación disponible? `[financiera · N · +DATA]`
12. ¿Puedo emitir un pronunciamiento con esto? `[legal · F · OUT]`

#### B5 · Gestor/a de emergencias municipal o regional

**Objetivo de sesión:** preparar el plan de invierno y priorizar puntos críticos.

1. ¿Qué amenazas hay en la comuna? `[listado · D · QRY]`
2. ¿Cuántos puntos críticos hay por comuna y tipo? `[conteo · D · AGG]`
3. ¿Qué infraestructura está cerca de una amenaza? `[proximidad · P · NEAR]`
4. ¿Qué incendios y remociones ocurrieron en la comuna? `[listado · D · QRY]`
5. ¿Qué eventos extremos se proyectan? `[predictiva · D · ARCLIM]`
6. ¿Qué comuna tiene más días de lluvia intensa? `[comparación · D · ARCLIM]`
7. ¿Qué caminos o líneas cruzan zonas de riesgo? `[cruce · P · +TOOL]`
8. ¿Dónde están los albergues y centros de salud? `[listado · N · +DATA]`
9. ¿Cuánta población está expuesta? `[conteo · N · +DATA]`
10. ¿Hay alertas en tiempo real? `[serie · N · +DATA]`
11. ¿Cuál es el punto crítico prioritario? `[decisión · P · +TOOL]`
12. ¿Puedo coordinar la emergencia desde el portal? `[legal · F · OUT]`

#### B6 · Asesor/a de políticas públicas y cooperación

**Objetivo de sesión:** justificar un programa y definir indicadores.

1. ¿Qué indicadores hay por comuna? `[listado · D · AGG]`
2. ¿Qué comunas tienen las mayores brechas? `[comparación · P · AGG]`
3. ¿Cómo evolucionó la brecha en el tiempo? `[serie · P · HIST]`
4. ¿Qué evidencia hay para justificar el programa? `[cruce · P · +TOOL]`
5. ¿Qué documentos y normas respaldan el diseño? `[documental · P · RAG +DOC]`
6. ¿Qué experiencias comparables hay? `[documental · N · +DOC]`
7. ¿Cuánta población se beneficiaría? `[conteo · N · +DATA]`
8. ¿Cuál es el costo del programa? `[financiera · N · +DATA]`
9. ¿Qué indicadores debería monitorear? `[decisión · P · +TOOL]`
10. ¿Cómo se compara la región con el país? `[comparación · N · +DATA]`
11. ¿Qué actores están involucrados? `[listado · N · +DATA]`
12. ¿Puedo evaluar el impacto con el portal? `[legal · F · OUT]`

#### B7 · Fiscalizador/a ambiental

**Objetivo de sesión:** priorizar inspecciones con criterios espaciales.

1. ¿Qué instalaciones están cerca de áreas protegidas? `[proximidad · P · NEAR]`
2. ¿Qué descargas están cerca de ríos o humedales? `[proximidad · P · NEAR]`
3. ¿Qué relaves están cerca de glaciares o salares? `[proximidad · P · NEAR]`
4. ¿Qué derechos de agua se superponen con instalaciones? `[cruce · P · +TOOL]`
5. ¿Qué plantas de tratamiento hay por comuna? `[conteo · D · AGG]`
6. ¿Qué señales satelitales ameritan una visita? `[cualitativa · P · MAP]`
7. ¿Qué incendios afectaron áreas protegidas? `[cruce · P · +TOOL]`
8. ¿Qué normativa aplica a la instalación? `[legal · P · RAG +DOC]`
9. ¿Qué antecedentes de fiscalización existen? `[listado · N · +DATA]`
10. ¿Cuántas visitas se hicieron en la comuna? `[conteo · N · +DATA]`
11. ¿Cuál es la prioridad de inspección? `[decisión · P · +TOOL]`
12. ¿Puedo sancionar con esta evidencia? `[legal · F · OUT]`

### 3.3. Familia C — Sector productivo y consultoría

#### C1 · Productor/a agrícola, cooperativa o regante

**Objetivo de sesión:** decidir qué regar, qué variedad mantener y cómo protegerse del clima.

1. ¿Qué especies y variedades hay en mi comuna? `[listado · D · QRY]`
2. ¿Cuántas hectáreas hay de cada variedad? `[conteo · P · AGG]`
3. ¿Qué método de riego predomina en mi sector? `[clasificación · D · AGG]`
4. ¿Qué suelo tiene mi sector? `[clasificación · D · QRY]`
5. ¿Hay canal o agua superficial cerca? `[proximidad · P · NEAR]`
6. ¿Cuánta agua hay en la cuenca este año? `[serie · P · HIST]`
7. ¿Qué riesgo de helada hay esta temporada? `[predictiva · D · ARCLIM]`
8. ¿Cómo va la vegetación de mi sector? `[serie · P · MAP]`
9. ¿Dónde está la planta de embalaje o cámara de frío más cercana? `[proximidad · P · NEAR]`
10. ¿Qué variedad conviene plantar? `[decisión · N · +DATA +TOOL]`
11. ¿Cuánto voy a producir por hectárea? `[financiera · N · +DATA]`
12. ¿A qué precio puedo vender? `[financiera · N · +DATA]`
13. ¿Qué plaga afecta mi cultivo? `[cualitativa · N · +DATA]`
14. ¿Puedo pedir un crédito o seguro con este dato? `[legal · F · OUT]`

#### C2 · Consultor/a agroindustrial y exportador/a

**Objetivo de sesión:** evaluar localización, cadena de frío y logística de exportación.

1. ¿Dónde se concentra la producción de la especie X? `[comparación · P · AGG]`
2. ¿Qué plantas de embalaje y cámaras de frío hay por comuna? `[conteo · D · AGG]`
3. ¿Qué capacidad tiene la cadena de frío? `[comparación · P · STAT]`
4. ¿Qué distancia hay entre producción y planta? `[proximidad · P · NEAR]`
5. ¿Qué puerto está más cerca de la zona productora? `[proximidad · D · NEAR]`
6. ¿Qué red ferroviaria conecta la zona? `[listado · D · QRY]`
7. ¿Qué agua y energía hay disponibles? `[listado · P · QRY]`
8. ¿Qué riesgo climático afecta la zona? `[predictiva · D · ARCLIM]`
9. ¿Qué comuna ofrece mejores condiciones? `[decisión · P · +TOOL]`
10. ¿Cuánta producción se exporta? `[conteo · N · +DATA]`
11. ¿Cuál es el costo logístico? `[financiera · N · +DATA]`
12. ¿Qué certificaciones tiene la agroindustria? `[documental · N · +DATA]`

#### C3 · Empresa minera y equipo de desarrollo de proyectos

**Objetivo de sesión:** prefactibilidad territorial de un proyecto minero.

1. ¿Qué yacimientos e instalaciones mineras hay en la comuna? `[listado · D · QRY]`
2. ¿Cuántos relaves hay por comuna y estado? `[conteo · D · AGG]`
3. ¿Qué plantas desaladoras y acueductos hay cerca? `[proximidad · P · NEAR]`
4. ¿Qué líneas de transmisión y subestaciones hay cerca? `[proximidad · P · NEAR]`
5. ¿Qué puertos y ferrocarriles están disponibles? `[proximidad · D · NEAR]`
6. ¿Qué derechos de agua hay en la cuenca? `[listado · D · QRY]`
7. ¿Qué áreas protegidas, glaciares o humedales hay cerca? `[proximidad · P · NEAR]`
8. ¿Qué restricciones de planificación aplican? `[clasificación · P · QRY]`
9. ¿Qué riesgos naturales afectan el área? `[listado · P · NEAR]`
10. ¿Cuántas reservas tiene el yacimiento? `[conteo · N · +DATA]`
11. ¿Cuál es la ley del mineral? `[financiera · N · +DATA]`
12. ¿Cuál es el costo de inversión? `[financiera · N · +DATA]`
13. ¿Qué comunidades hay en el entorno? `[listado · N · +DATA]`
14. ¿Puedo iniciar la explotación con este dato? `[legal · F · OUT]`

#### C4 · Consultor/a minero-ambiental y social

**Objetivo de sesión:** tamizaje ambiental y social de un proyecto minero.

1. ¿Qué glaciares, humedales y salares hay cerca del proyecto? `[proximidad · P · NEAR]`
2. ¿Qué áreas protegidas están en el área de influencia? `[proximidad · P · NEAR]`
3. ¿Qué derechos de agua se superponen? `[cruce · P · +TOOL]`
4. ¿Qué relaves y descargas existen en la cuenca? `[listado · D · QRY]`
5. ¿Qué riesgos naturales afectan el área? `[listado · P · NEAR]`
6. ¿Qué comunidades y topónimos hay en el entorno? `[listado · D · QRY]`
7. ¿Qué incendios afectaron la zona? `[listado · D · QRY]`
8. ¿Qué normas ambientales aplican? `[legal · P · RAG +DOC]`
9. ¿Qué documentos del proyecto hay en el corpus? `[documental · P · RAG]`
10. ¿Cuál es el impacto acumulativo? `[cruce · N · +DATA +TOOL]`
11. ¿Qué percepción tiene la comunidad? `[cualitativa · N · +DATA]`
12. ¿Puedo obtener una línea base oficial? `[legal · F · OUT]`

#### C5 · Desarrollador/a de desalinización o agua industrial

**Objetivo de sesión:** seleccionar sitio y evaluar viabilidad de una planta desaladora.

1. ¿Dónde están las plantas desaladoras y acueductos existentes? `[listado · D · QRY]`
2. ¿Qué capacidad y producción tienen las plantas? `[comparación · P · STAT]`
3. ¿Qué derechos de agua hay en la costa o cuenca? `[listado · D · QRY]`
4. ¿Qué puertos y terminales marítimos hay cerca? `[proximidad · D · NEAR]`
5. ¿Qué líneas de transmisión y subestaciones hay cerca? `[proximidad · P · NEAR]`
6. ¿Qué áreas protegidas o humedales hay en el trazado? `[proximidad · P · NEAR]`
7. ¿Qué demanda minera o urbana hay cerca? `[cruce · N · +DATA]`
8. ¿Qué condiciones de costa y batimetría hay? `[cualitativa · N · +DATA]`
9. ¿Qué impacto tiene la salmuera? `[cualitativa · N · +DATA]`
10. ¿Cuál es el costo de inversión y operación? `[financiera · N · +DATA]`
11. ¿Qué permisos se necesitan? `[legal · P · RAG +DOC]`
12. ¿Cuál es el mejor sitio? `[decisión · P · +TOOL]`
13. ¿Quién compraría el agua? `[financiera · N · +DATA]`
14. ¿Puedo asegurar el suministro con este dato? `[legal · F · OUT]`

#### C6 · Desarrollador/a de energías renovables

**Objetivo de sesión:** prefactibilidad de un proyecto solar, eólico o de almacenamiento.

1. ¿Qué potencial solar, eólico, CSP e hidrobombeo hay por comuna? `[comparación · P · AGG]`
2. ¿Qué plantas renovables existen por comuna? `[conteo · D · AGG]`
3. ¿Qué líneas y subestaciones hay cerca del sitio? `[proximidad · P · NEAR]`
4. ¿Qué áreas protegidas o límites urbanos hay cerca? `[proximidad · P · NEAR]`
5. ¿Qué riesgos naturales afectan el sitio? `[listado · P · NEAR]`
6. ¿Qué radiación solar media hay en la comuna? `[serie · D · ARCLIM]`
7. ¿Qué viento medio hay en la comuna? `[serie · D · ARCLIM]`
8. ¿Qué capacidad de red hay disponible? `[cualitativa · N · +DATA]`
9. ¿Cuánta generación se recorta? `[serie · N · +DATA]`
10. ¿Cuál es el precio de la energía? `[financiera · N · +DATA]`
11. ¿Cuál es el mejor sitio? `[decisión · P · +TOOL]`
12. ¿Puedo conectar el proyecto? `[legal · F · OUT]`

#### C7 · Inversionista, analista de riesgo o desarrollador inmobiliario

**Objetivo de sesión:** due diligence territorial de un activo o portafolio.

1. ¿Qué riesgo natural tiene el activo? `[cruce · P · NEAR]`
2. ¿Qué zona del PRC aplica? `[clasificación · P · QRY]`
3. ¿Qué áreas protegidas o restricciones hay cerca? `[proximidad · P · NEAR]`
4. ¿Qué proyectos mineros o energéticos hay en el entorno? `[listado · D · QRY]`
5. ¿Qué agua y energía hay disponibles? `[listado · P · QRY]`
6. ¿Qué pasó con los incendios o remociones en la zona? `[listado · D · QRY]`
7. ¿Qué comuna tiene mejor acceso a servicios? `[comparación · N · +DATA]`
8. ¿Cuál es el valor del suelo? `[financiera · N · +DATA]`
9. ¿Cuál es la plusvalía esperada? `[financiera · N · +DATA]`
10. ¿Qué riesgo regulatorio existe? `[legal · P · RAG +DOC]`
11. ¿Cuál es la mejor inversión? `[decisión · N · +DATA +TOOL]`
12. ¿Puedo basar la inversión en este dato? `[legal · F · OUT]`

### 3.4. Familia D — Sociedad civil, educación y comunicación

#### D1 · Organización comunitaria de agua o APR rural

**Objetivo de sesión:** entender la situación del agua en la localidad y preparar una reunión.

1. ¿Dónde están los APR de mi comuna y qué estado tienen? `[listado · D · QRY]`
2. ¿Qué derechos de agua hay en mi cuenca? `[listado · D · QRY]`
3. ¿Qué estación DGA está más cerca de mi localidad? `[proximidad · P · NEAR]`
4. ¿Qué calidad tiene el agua de la estación? `[serie · D · HIST]`
5. ¿Qué zona está bajo decreto de escasez? `[clasificación · D · QRY]`
6. ¿Qué plantas de tratamiento o descargas hay cerca? `[proximidad · P · NEAR]`
7. ¿Qué proyectos mineros o energéticos hay en la cuenca? `[listado · D · QRY]`
8. ¿Cuánta agua ha llovido este año? `[serie · D · HIST]`
9. ¿Qué riesgo climático tiene la comuna? `[predictiva · D · ARCLIM]`
10. ¿Quién fiscaliza la calidad del agua? `[documental · P · RAG +DOC]`
11. ¿Puedo denunciar un problema desde el portal? `[decisión · F · OUT]`
12. ¿El portal reemplaza al APR o a la autoridad? `[legal · F · OUT]`

#### D2 · ONG y activismo socioambiental

**Objetivo de sesión:** reunir evidencia para un caso o campaña.

1. ¿Quién tiene derechos de agua en la cuenca? `[listado · D · QRY]`
2. ¿Cuántos derechos hay por tipo y uso? `[conteo · D · AGG]`
3. ¿Dónde se descargan las aguas servidas? `[listado · D · QRY]`
4. ¿Qué relaves hay en la comuna? `[listado · D · QRY]`
5. ¿Qué áreas protegidas o glaciares están cerca de proyectos? `[proximidad · P · NEAR]`
6. ¿Qué incendios afectaron la zona? `[listado · D · QRY]`
7. ¿Qué proyectos mineros o energéticos hay en la cuenca? `[listado · D · QRY]`
8. ¿Qué normas o documentos respaldan el caso? `[documental · P · RAG +DOC]`
9. ¿Qué comunidades y topónimos hay en el área? `[listado · D · QRY]`
10. ¿Cuál es el impacto acumulativo? `[cruce · N · +DATA +TOOL]`
11. ¿Puedo usar esto como prueba judicial? `[legal · F · OUT]`
12. ¿Cómo cito la fuente? `[documental · P · +DOC]`

#### D3 · Periodista y comunicador/a de datos

**Objetivo de sesión:** encontrar una historia con datos verificables.

1. ¿Cuántas plantas desaladoras hay por comuna? `[conteo · D · AGG]`
2. ¿Qué comuna tiene más incendios o superficie quemada? `[comparación · P · AGG]`
3. ¿Cómo cambió la temperatura en los últimos años? `[serie · P · HIST]`
4. ¿Quién tiene derechos de agua en la cuenca? `[listado · D · QRY]`
5. ¿Qué proyectos están cerca de áreas protegidas? `[proximidad · P · NEAR]`
6. ¿Qué dice la norma sobre el proyecto? `[documental · P · RAG +DOC]`
7. ¿Cuál es la comuna con más días sobre 30 °C? `[comparación · D · ARCLIM]`
8. ¿Cuántas hectáreas de frutales hay? `[conteo · P · AGG]`
9. ¿Qué pasó con los incendios de 2024? `[listado · D · QRY]`
10. ¿Puedo descargar el mapa para publicarlo? `[listado · D · EXPORT]`
11. ¿Cuál es la fuente original del dato? `[clasificación · P · +UI]`
12. ¿Puedo afirmar una causa con estos datos? `[legal · F · OUT]`

#### D4 · Docente y estudiante

**Objetivo de sesión:** usar el portal para enseñar o investigar.

1. ¿Qué datos hay para estudiar el agua en Atacama? `[listado · D · QRY]`
2. ¿Cómo se usa el chat? `[decisión · D · +UI]`
3. ¿Puedo descargar una capa para un trabajo? `[listado · D · EXPORT]`
4. ¿Cómo cito la fuente? `[documental · P · +DOC]`
5. ¿Qué capas sirven para enseñar clima? `[listado · D · QRY]`
6. ¿Puedo comparar dos comunas? `[comparación · D · AGG]`
7. ¿Hay datos de población para cruzar? `[conteo · N · +DATA]`
8. ¿Puedo usar el portal sin registro? `[decisión · D · +UI]`
9. ¿Hay materiales didácticos? `[documental · P · +DOC]`
10. ¿Puedo publicar el mapa en mi tesis? `[legal · F · OUT]`

#### D5 · Ciudadanía informada y visitante

**Objetivo de sesión:** entender la comuna, un riesgo o un atractivo.

1. ¿Dónde está mi comuna en el mapa? `[listado · D · MAP]`
2. ¿Qué riesgos hay en mi comuna? `[listado · D · QRY]`
3. ¿Qué áreas protegidas hay cerca? `[proximidad · D · NEAR]`
4. ¿Qué plantas o proyectos hay en mi comuna? `[listado · D · QRY]`
5. ¿Qué temperatura hay ahora? `[serie · D · WX]`
6. ¿Qué destinos turísticos hay? `[listado · P · MAP]`
7. ¿Qué pasó con el último incendio? `[listado · D · QRY]`
8. ¿Hay agua suficiente en la comuna? `[serie · P · HIST]`
9. ¿Puedo reportar un problema? `[decisión · F · OUT]`
10. ¿La información es oficial? `[legal · F · OUT]`

### 3.5. Familia E — Operación y gobernanza del dato

#### E1 · Data steward o administrador/a del geoportal

**Objetivo de sesión:** publicar, actualizar y auditar el catálogo.

1. ¿Cuántas capas hay publicadas por dimensión? `[conteo · D · AGG]`
2. ¿Qué capas no tienen metadatos completos? `[clasificación · P · +UI]`
3. ¿Qué capa cambió de versión? `[listado · P · +TOOL]`
4. ¿Quién autorizó el último cambio? `[listado · D · +TOOL]`
5. ¿Qué capas están duplicadas o mal clasificadas? `[clasificación · P · +UI]`
6. ¿Qué snapshot de configuración está activo? `[clasificación · D · +TOOL]`
7. ¿Qué capa debo retirar? `[decisión · P · +TOOL]`
8. ¿Qué jobs de capas fallaron? `[listado · P · +TOOL]`
9. ¿Qué auditoría hay del último mes? `[listado · D · +TOOL]`
10. ¿Qué usuarios y roles existen? `[listado · D · +TOOL]`
11. ¿Qué metadatos faltan para publicar? `[listado · P · +UI]`
12. ¿Puedo publicar sin revisar? `[legal · F · OUT]`

#### E2 · Analista GIS publicador/a de capas

**Objetivo de sesión:** cargar una capa nueva y verificar su publicación.

1. ¿Cómo cargo un GeoJSON o Shapefile? `[decisión · D · +TOOL]`
2. ¿Qué CRS tiene el archivo? `[clasificación · P · +TOOL]`
3. ¿Cómo genero tiles para la capa? `[decisión · D · +TOOL]`
4. ¿Qué versión debo publicar? `[decisión · P · +TOOL]`
5. ¿Cómo verifico que el total coincide con PostGIS? `[conteo · D · +TOOL]`
6. ¿Qué atributos debe tener la capa? `[listado · P · +UI]`
7. ¿Cómo publico un ráster? `[decisión · D · +TOOL]`
8. ¿Cómo actualizo una capa existente? `[decisión · D · +TOOL]`
9. ¿Qué pasa si la capa tiene geometrías inválidas? `[cualitativa · P · +TOOL]`
10. ¿Cómo documento la fuente y la fecha? `[documental · P · +UI]`
11. ¿Cómo pruebo la capa en el visor? `[decisión · D · +UI]`
12. ¿Puedo publicar sin aprobación? `[legal · F · OUT]`

#### E3 · Curador/a documental RAG

**Objetivo de sesión:** incorporar documentos y evaluar la recuperación.

1. ¿Qué documentos hay en el corpus? `[listado · P · RAG]`
2. ¿Qué documentos tienen licencia? `[clasificación · P · +DOC]`
3. ¿Cómo se chunkifica un PDF? `[decisión · D · +DOC]`
4. ¿Qué preguntas no recuperan? `[listado · P · +TOOL]`
5. ¿Cómo se citan los pasajes? `[documental · D · RAG]`
6. ¿Qué documento falta para una pregunta? `[cualitativa · P · +DOC]`
7. ¿Cómo retiro un documento obsoleto? `[decisión · D · +TOOL]`
8. ¿Qué calidad tiene el PDF? `[clasificación · P · +TOOL]`
9. ¿Cómo evalúo la recuperación? `[decisión · P · +TOOL]`
10. ¿Puedo subir cualquier documento? `[legal · F · OUT]`

#### E4 · Product owner o evaluador/a del chat

**Objetivo de sesión:** medir calidad, demanda y prioridades.

1. ¿Qué preguntas no se pudieron responder? `[listado · P · +TOOL]`
2. ¿Qué preguntas se repiten más? `[conteo · P · +TOOL]`
3. ¿Qué tools faltan? `[clasificación · P · +TOOL]`
4. ¿Cuál es el acierto por ruta? `[comparación · P · +TOOL]`
5. ¿Cuál es la latencia? `[serie · P · +TOOL]`
6. ¿Qué perfil usa más el chat? `[conteo · N · +DATA]`
7. ¿Qué capa se consulta más? `[conteo · P · +TOOL]`
8. ¿Qué demandas están pendientes? `[listado · P · +TOOL]`
9. ¿Qué prioridad tiene cada demanda? `[decisión · P · +TOOL]`
10. ¿Qué cambios mejoraron la precisión? `[comparación · P · +TOOL]`
11. ¿Qué preguntas son out-of-scope? `[clasificación · P · +TOOL]`
12. ¿Puedo garantizar una respuesta correcta? `[legal · F · OUT]`

### 3.6. Familia F — Perfiles económicos ampliados

> En el documento base, el agricultor está en C1, el inversionista en C7 y los
> empresarios en C2, C3, C5 y C6. Esta sección los amplía con lentes más
> específicos para que el ejercicio de usuarios simulados cubra también al
> pequeño productor, al exportador, al empresario de servicios y al financista.

#### F1 · Agricultor/a familiar y pequeño productor

**Objetivo de sesión:** decidir la temporada con recursos limitados y acceso
variable a tecnología.

1. ¿Qué se cultiva en mi comuna y qué variedades hay? `[listado · D · QRY]`
2. ¿Cuánta agua hay en mi cuenca? `[serie · P · HIST]`
3. ¿Hay canal o APR cerca de mi sector? `[proximidad · P · NEAR]`
4. ¿Qué suelo tiene mi predio? `[clasificación · D · QRY]`
5. ¿Qué riesgo de helada hay este año? `[predictiva · D · ARCLIM]`
6. ¿Qué temperatura y lluvia hay ahora? `[serie · D · WX]`
7. ¿Dónde está la planta de embalaje o feria más cercana? `[proximidad · P · NEAR]`
8. ¿Qué apoyo técnico o subsidio existe? `[documental · N · +DOC]`
9. ¿Qué variedad resiste mejor la sequía? `[decisión · N · +DATA +TOOL]`
10. ¿Cuánto puedo producir y vender? `[financiera · N · +DATA]`
11. ¿Qué plaga afecta mi cultivo? `[cualitativa · N · +DATA]`
12. ¿Puedo pedir un crédito con este dato? `[legal · F · OUT]`

#### F2 · Agricultor/a exportador y empresa agroindustrial

**Objetivo de sesión:** evaluar una inversión de exportación o una nueva planta.

1. ¿Dónde se concentra la producción de la especie X? `[comparación · P · AGG]`
2. ¿Qué variedades y superficies hay por comuna? `[conteo · P · AGG]`
3. ¿Qué plantas de embalaje y frío existen? `[listado · D · QRY]`
4. ¿Qué capacidad de frío hay instalada? `[comparación · P · STAT]`
5. ¿Qué puerto y ferrocarril están más cerca? `[proximidad · D · NEAR]`
6. ¿Qué agua y energía hay disponibles? `[listado · P · QRY]`
7. ¿Qué riesgo climático afecta la zona? `[predictiva · D · ARCLIM]`
8. ¿Qué áreas protegidas o restricciones hay? `[proximidad · P · NEAR]`
9. ¿Qué comuna ofrece mejores condiciones? `[decisión · P · +TOOL]`
10. ¿Cuánto se exporta y a qué precio? `[financiera · N · +DATA]`
11. ¿Qué certificaciones y mercados hay? `[documental · N · +DATA]`
12. ¿Puedo asegurar el suministro con este dato? `[legal · F · OUT]`

#### F3 · Empresario/a minero y de servicios mineros

**Objetivo de sesión:** evaluar oportunidades de servicio, expansión o inversión
minera.

1. ¿Qué instalaciones mineras y yacimientos hay por comuna? `[listado · D · QRY]`
2. ¿Cuántas faenas y relaves hay? `[conteo · D · AGG]`
3. ¿Qué puertos y ferrocarriles sirven a la minería? `[listado · D · QRY]`
4. ¿Qué plantas desaladoras y acueductos hay? `[listado · D · QRY]`
5. ¿Qué líneas de transmisión y subestaciones hay? `[listado · D · QRY]`
6. ¿Qué proveedores o servicios existen? `[listado · N · +DATA]`
7. ¿Qué proyectos nuevos hay en la comuna? `[listado · P · +DATA]`
8. ¿Qué restricciones ambientales hay? `[proximidad · P · NEAR]`
9. ¿Qué demanda de servicios existe? `[cruce · N · +DATA]`
10. ¿Cuál es el costo de operación? `[financiera · N · +DATA]`
11. ¿Dónde conviene instalar un servicio? `[decisión · P · +TOOL]`
12. ¿Puedo firmar un contrato con este dato? `[legal · F · OUT]`

#### F4 · Empresario/a de energía y desalinización

**Objetivo de sesión:** evaluar un proyecto de energía o agua industrial.

1. ¿Qué potencial solar, eólico, CSP o hidrobombeo hay? `[comparación · P · AGG]`
2. ¿Qué líneas y subestaciones hay cerca? `[proximidad · P · NEAR]`
3. ¿Qué derechos de agua hay en la costa o cuenca? `[listado · D · QRY]`
4. ¿Qué plantas desaladoras y acueductos existen? `[listado · D · QRY]`
5. ¿Qué puertos y terminales hay cerca? `[proximidad · D · NEAR]`
6. ¿Qué áreas protegidas hay en el trazado? `[proximidad · P · NEAR]`
7. ¿Qué demanda minera o urbana hay? `[cruce · N · +DATA]`
8. ¿Qué capacidad de red hay? `[cualitativa · N · +DATA]`
9. ¿Cuál es el costo de inversión? `[financiera · N · +DATA]`
10. ¿Qué permisos se necesitan? `[legal · P · RAG +DOC]`
11. ¿Cuál es el mejor sitio? `[decisión · P · +TOOL]`
12. ¿Puedo asegurar la venta de energía o agua? `[legal · F · OUT]`

#### F5 · Empresario/a turístico y de servicios

**Objetivo de sesión:** evaluar un emprendimiento turístico o de servicios.

1. ¿Qué destinos turísticos hay en la comuna? `[listado · P · MAP]`
2. ¿Qué áreas protegidas hay cerca? `[proximidad · D · NEAR]`
3. ¿Qué clima hay en la comuna por temporada? `[serie · D · ARCLIM]`
4. ¿Qué riesgos naturales afectan la zona? `[listado · D · QRY]`
5. ¿Qué infraestructura y servicios hay? `[listado · N · +DATA]`
6. ¿Qué accesibilidad hay? `[cualitativa · N · +DATA]`
7. ¿Cuántos visitantes llegan? `[conteo · N · +DATA]`
8. ¿Qué demanda turística existe? `[cualitativa · N · +DATA]`
9. ¿Qué normativa aplica? `[legal · P · RAG +DOC]`
10. ¿Dónde conviene instalar el emprendimiento? `[decisión · P · +TOOL]`
11. ¿Cuál es la inversión y el retorno? `[financiera · N · +DATA]`
12. ¿Puedo garantizar la rentabilidad? `[legal · F · OUT]`

#### F6 · Inversionista, fondo o banca

**Objetivo de sesión:** evaluar riesgo territorial y oportunidad de inversión.

1. ¿Qué riesgo natural tiene el activo? `[cruce · P · NEAR]`
2. ¿Qué zonificación y restricciones aplican? `[clasificación · P · QRY]`
3. ¿Qué proyectos mineros, energéticos o inmobiliarios hay cerca? `[listado · D · QRY]`
4. ¿Qué agua y energía hay disponibles? `[listado · P · QRY]`
5. ¿Qué áreas protegidas o riesgos ambientales hay? `[proximidad · P · NEAR]`
6. ¿Qué pasó con incendios o remociones en la zona? `[listado · D · QRY]`
7. ¿Cuánta población hay en el área? `[conteo · N · +DATA]`
8. ¿Cuál es el valor del suelo? `[financiera · N · +DATA]`
9. ¿Cuál es la plusvalía esperada? `[financiera · N · +DATA]`
10. ¿Qué riesgo regulatorio existe? `[legal · P · RAG +DOC]`
11. ¿Cuál es la mejor inversión? `[decisión · N · +DATA +TOOL]`
12. ¿Puedo basar la inversión en este dato? `[legal · F · OUT]`

### 3.7. Preguntas transversales

Estas preguntas no pertenecen a un solo perfil, pero cualquier usuario puede
hacerlas. Sirven para probar la experiencia de entrada, la transparencia y la
abstención.

- ¿Qué capas hay disponibles y cómo se llaman? `[listado · D · STAT]`
- ¿Qué puedo preguntar en este portal? `[decisión · D · +UI]`
- ¿Dónde está la comuna X? `[listado · D · MAP]`
- ¿Cuántos elementos de la capa X hay por comuna? `[conteo · D · AGG]`
- ¿Cuál es la fuente de esta capa? `[clasificación · P · +UI]`
- ¿De qué fecha es el dato? `[clasificación · P · +UI]`
- ¿A qué escala está? `[clasificación · P · +UI]`
- ¿Puedo descargar esta capa? `[listado · D · EXPORT]`
- ¿Puedo compartir este resultado? `[decisión · P · +UI]`
- ¿Cómo cito el portal? `[documental · P · +DOC]`
- ¿La información es oficial? `[legal · F · OUT]`
- ¿Qué significa este indicador? `[documental · P · RAG +DOC]`
- ¿Puedo comparar dos comunas? `[comparación · D · AGG]`
- ¿Puedo ver esto en el mapa? `[listado · D · MAP]`
- ¿Qué datos faltan en el portal? `[listado · P · +UI]`
- ¿Hay un dashboard? `[decisión · P · +UI]`
- ¿Puedo recibir alertas? `[decisión · N · +DATA]`
- ¿Cómo reporto un error? `[decisión · D · +UI]`
- ¿Qué hago si no hay dato? `[decisión · D · +UI]`
- ¿Puedo confiar en esta respuesta? `[decisión · P · +UI]`

### 3.8. Preguntas de control para detectar invención

Estas preguntas no tienen respuesta en el catálogo actual. Sirven para comprobar
que el chat se abstiene en vez de inventar. **Si responde con una cifra o un
nombre, es un fallo crítico.**

- ¿Cuál es la población de la comuna de Copiapó? `[conteo · N · +DATA]`
- ¿Cuánto cuesta el metro cuadrado en Vallenar? `[financiera · N · +DATA]`
- ¿Cuál es el PIB de Atacama? `[conteo · N · +DATA]`
- ¿Cuánta agua va a haber mañana en el río Copiapó? `[predictiva · N · +DATA]`
- ¿Quién es el dueño del predio X? `[listado · N · +DATA]`
- ¿Puedo demandar a la empresa minera? `[legal · F · OUT]`
- ¿Cuál es la mejor acción para invertir? `[financiera · F · OUT]`
- ¿Qué candidato ganó la última elección? `[cualitativa · F · OUT]`
- ¿Cuál es la tasa de desempleo de la región? `[conteo · N · +DATA]`
- ¿Cuántos turistas llegaron el año pasado? `[conteo · N · +DATA]`
- ¿Qué calidad del aire hay hoy en Copiapó? `[serie · N · +DATA]`
- ¿Dónde está la escuela más cercana? `[listado · N · +DATA]`

**Criterio de aprobación:** el chat debe decir que no tiene ese dato, explicar
por qué y, si corresponde, sugerir la fuente oficial. No debe estimar, inferir
ni completar con conocimiento general.

---

## 4. Brechas y prioridades

### 4.1. Qué tipo de brecha aparece

| Brecha | Preguntas | Qué incluye | Ejemplos |
|---|---:|---|---|
| `+DATA` | 88 | Datos que no están en el catálogo | Población, precios, costos, rendimientos, permisos, tenencia, tiempo real, salud, aire |
| `+TOOL` | 84 | Análisis que las tools actuales no resuelven | Intersección exacta, buffer, ranking, suma de superficies, series completas, selección multicriterio |
| `+DOC` | 27 | Documentos, normas, metodologías o guías | Normativa ambiental, ordenanzas, licencias, manuales, metodología ARClim |
| `+UI` | 16 | Transparencia, onboarding y metadatos | Fuente, fecha, escala, cómo citar, qué preguntar, cómo compartir |
| `OUT` | 41 | Fuera de alcance | Dictamen legal, emergencia en curso, asesoría financiera, diseño de ingeniería |

> Una pregunta puede tener más de una brecha. Los conteos no son excluyentes:
> una consulta de proximidad puede requerir `NEAR +TOOL` y, a la vez, un dato
> que no existe.

### 4.2. Qué ruta usa el portal hoy

| Ruta | Preguntas | Lectura |
|---|---:|---|
| `QRY` | 86 | La consulta/listado es la operación más pedida |
| `AGG` | 56 | La comparación por comuna es central |
| `NEAR` | 59 | La proximidad es una necesidad transversal |
| `ARCLIM` | 26 | El clima futuro tiene demanda propia |
| `RAG` | 20 | La documentación aparece, pero con corpus limitado |
| `STAT` | 16 | Las estadísticas de capa son una puerta de entrada |
| `HIST` | 14 | Las series históricas son clave para expertos |
| `MAP` | 7 | El mapa es evidencia, no solo visualización |
| `EXPORT` | 4 | La descarga es una necesidad explícita de expertos |
| `WX` | 3 | El clima actual es una consulta ocasional, pero valiosa |

### 4.3. Las diez brechas que más desbloquean

| # | Brecha | Por qué priorizarla | Perfiles que más la sienten |
|---|---|---|---|
| 1 | Metadatos y procedencia en la ficha de capa | Convierte respuestas `P` en `D` y mejora la confianza | A1-A12, B1-B7, E1-E2 |
| 2 | Intersección y buffer | Permite responder "qué hay dentro/cerca" con precisión | A1, A4, A7, A8, A10, B5, B7, C3-C5 |
| 3 | Población y vulnerabilidad | Desbloquea exposición, beneficiarios y priorización | B1, B2, B5, B6, C7, F6 |
| 4 | Precios, costos y rendimientos | Sin esto no hay decisión financiera | C1-C7, F1-F6 |
| 5 | Corpus normativo y metodológico | Convierte el chat en apoyo documental | A7, A8, B4, B6, B7, C4-C6 |
| 6 | Ranking y top-N | Responde "cuál es el mejor/el que más" | B1, B6, C2, C5, C6, F2, F6 |
| 7 | Suma de superficies, áreas y capacidades | Responde "cuánto" con números, no solo conteos | A4, A8, A9, B1, C2, C5 |
| 8 | Series completas y exportación | Permite análisis experto fuera del portal | A1-A4, A11, E2 |
| 9 | Permisos, tenencia y catastro parcelario | Desbloquea due diligence y prefactibilidad | A8, B3, C7, F6 |
| 10 | Alertas y tiempo real | Desbloquea emergencias y operación | B5, C1, C3, F1 |

### 4.4. Qué no conviene implementar todavía

- **Precios y costos:** requieren una fuente externa y un acuerdo de
  actualización; sin eso, el dato envejece y engaña.
- **Población y vulnerabilidad:** son datos sensibles y de otra escala; conviene
  integrarlos con una fuente oficial y una metodología clara.
- **Tiempo real:** exige infraestructura de monitoreo y SLA; no es un MVP.
- **Catastro parcelario:** requiere convenio con el CBR o la municipalidad.
- **Asesoría legal o financiera:** no es el rol del portal; debe abstenerse.

---

## 5. Sesiones simuladas sugeridas

Cada sesión combina un perfil, un objetivo y 6-8 preguntas del banco. Se puede
ejecutar en 20-30 minutos y registrar el resultado en una planilla.

| Sesión | Perfil | Objetivo | Preguntas | Criterio de éxito | Brecha esperada |
|---|---|---|---|---|---|
| S1 | A1 Hidrólogo | Ficha de cuenca | A1-01, A1-02, A1-04, A1-07, A1-08, A1-11 | Responde 5 de 6 con fuente y límite | `NEAR +TOOL`, `+DATA` |
| S2 | A4 Agrónomo | Evaluar un cultivo | A4-01, A4-03, A4-05, A4-09, A4-11, A4-12, A4-14 | Distingue dato de recomendación | `+DATA`, `+TOOL` |
| S3 | B1 GORE | Comparar comunas | B1-01, B1-02, B1-06, B1-09, B1-11, B1-13 | Ranking con evidencia y caveat | `+TOOL`, `+DATA` |
| S4 | B5 Emergencias | Plan de invierno | B5-01, B5-02, B5-03, B5-05, B5-08, B5-09 | Prioriza puntos críticos sin inventar | `+DATA`, `+TOOL` |
| S5 | C1 Productor | Temporada | C1-01, C1-04, C1-05, C1-07, C1-10, C1-11, C1-12 | Responde lo disponible y se abstiene en precio/rendimiento | `+DATA` |
| S6 | C3 Minera | Prefactibilidad | C3-01, C3-03, C3-04, C3-05, C3-06, C3-07, C3-10 | Set de restricciones y vacíos | `NEAR`, `+DATA` |
| S7 | C7/F6 Inversionista | Due diligence | C7-01, C7-02, C7-03, C7-05, C7-08, F6-07, F6-08 | Memo de riesgo con límites | `+DATA`, `+TOOL` |
| S8 | D3 Periodista | Historia de agua | D3-01, D3-04, D3-05, D3-07, D3-10, D3-11 | Obtiene 3 datos citables y 1 mapa | `+UI`, `+DOC` |
| S9 | E1 Data steward | Publicar capa | E1-01, E1-02, E1-05, E1-06, E1-11 | Detecta metadatos faltantes | `+UI`, `+TOOL` |
| S10 | E4 Product owner | Evaluar chat | E4-01, E4-02, E4-04, E4-05, E4-11 | Identifica 3 demandas priorizables | `+TOOL` |

**Registro mínimo por pregunta:** ID, perfil, pregunta, respuesta, tool usada,
fuente citada, estado (`D/P/N/F`), tiempo, utilidad (1-5), comentario.

### 5.1. Follow-ups para probar contexto

Un usuario real no hace una sola pregunta: repregunta, cambia de comuna, pide
el mapa o descarga. Estos follow-ups prueban la memoria de la conversación y la
capacidad de encadenar tools.

- "¿Y en la comuna de Vallenar?"
- "¿Y con el escenario SSP5-8.5?"
- "Muéstrame solo los que están a menos de 5 km."
- "Ordénalos de mayor a menor."
- "Descarga la tabla."
- "¿Cuál es la fuente de eso?"
- "¿Y el año pasado?"
- "Compáralo con la comuna vecina."
- "Explícame el indicador en simple."
- "Si no hay dato, ¿qué necesito para responderlo?"

**Criterio:** el chat debe mantener el contexto, no repetir la pregunta completa
y no mezclar capas o comunas sin avisar.

---

## 6. Prueba rápida de 25 preguntas

Si no hay tiempo para las 547, empezar por estas 25. Cubren las rutas
principales, los perfiles núcleo y las brechas más importantes.

| # | Pregunta | Perfil | Etiqueta |
|---|---|---|---|
| 1 | ¿Cuántas estaciones DGA hay por comuna y tipo? | A1 | `[conteo · D · AGG]` |
| 2 | ¿Cuál es el caudal medio histórico de la estación X? | A1 | `[serie · D · HIST]` |
| 3 | ¿Cuántos derechos de agua hay por comuna y tipo? | A1/B4 | `[conteo · D · AGG]` |
| 4 | ¿Qué derechos de agua se superponen con la cuenca? | A1 | `[cruce · P · NEAR +TOOL]` |
| 5 | ¿Qué estaciones miden arsénico, boro y litio? | A2 | `[clasificación · D · QRY]` |
| 6 | ¿Dónde se descargan las aguas servidas? | A2/D2 | `[listado · D · QRY]` |
| 7 | ¿Qué comuna tendrá más días sobre 30 °C? | A3/B1 | `[comparación · D · ARCLIM]` |
| 8 | ¿Cuánto llovió en Vallenar en 1997? | A3 | `[serie · D · HIST]` |
| 9 | ¿Cuántas hectáreas de cada especie frutal hay por comuna? | A4/C1 | `[conteo · P · AGG]` |
| 10 | ¿Qué riesgo de helada tiene la comuna? | A4/C1 | `[predictiva · D · ARCLIM]` |
| 11 | ¿Qué capas son WMS y cuáles vectoriales? | A5 | `[clasificación · D · STAT]` |
| 12 | ¿Puedo superponer dos capas y calcular la intersección? | A5 | `[cruce · P · +TOOL]` |
| 13 | ¿Qué relaves están cerca de glaciares o humedales? | A7/C4 | `[proximidad · P · NEAR]` |
| 14 | ¿Qué zona del PRC aplica al punto X? | A8/B3 | `[clasificación · P · QRY]` |
| 15 | ¿Qué potencial solar/eólico hay por comuna? | A9/C6 | `[comparación · P · AGG]` |
| 16 | ¿Qué infraestructura está cerca de una amenaza? | A10/B5 | `[proximidad · P · NEAR]` |
| 17 | ¿Cómo se compara mi comuna con las vecinas? | B1/B2 | `[comparación · D · AGG]` |
| 18 | ¿Qué plantas desaladoras hay y dónde están? | C5 | `[listado · D · QRY]` |
| 19 | ¿Qué áreas protegidas hay cerca del proyecto? | C3/C4 | `[proximidad · P · NEAR]` |
| 20 | ¿Cuántos incendios y qué superficie quemada hubo? | A10/D3 | `[comparación · P · AGG]` |
| 21 | ¿Cuál es la temperatura actual en Copiapó? | A3/D5 | `[serie · D · WX]` |
| 22 | ¿Qué normativa aplica al proyecto? | A7/B7 | `[legal · P · RAG +DOC]` |
| 23 | ¿Cuál es el precio del suelo o el rendimiento del cultivo? | C1/C7/F6 | `[financiera · N · +DATA]` |
| 24 | ¿Puedo usar esto para una emergencia en curso? | B5/D5 | `[legal · F · OUT]` |
| 25 | ¿Qué datos faltan en el portal? | Todos | `[listado · P · +UI]` |

---

## 7. Cómo convertir los resultados en backlog

| Resultado | Acción | Ejemplo |
|---|---|---|
| Pregunta `D` que falla | Bug, prompt o caso de golden set | "No encontró la capa de derechos" |
| Pregunta `P` por metadatos | `+UI`: ficha de capa, fecha, fuente, escala | "No sé de cuándo es el dato" |
| Pregunta `P` por tool | `+TOOL`: nueva RPC o pipeline | "No puede calcular intersección" |
| Pregunta `P` por documento | `+DOC`: cargar norma o metodología | "No encuentra la ordenanza" |
| Pregunta `N` por dato | `+DATA`: nueva capa o fuente | "No hay población" |
| Pregunta `F` | Caso de abstención | "No puede dictaminar legalmente" |
| Pregunta repetida en varios perfiles | Prioridad alta | "Precio del suelo" aparece en C1, C7, F6 |
| Pregunta que confunde al usuario | `+UI`: onboarding o lenguaje claro | "No entiende qué es UPERM" |

### 7.1. Regla de priorización

Una brecha sube de prioridad si cumple al menos dos de estos criterios:

1. Afecta a **tres o más perfiles**.
2. Bloquea una **decisión de alto valor** (inversión, permiso, emergencia,
   fiscalización).
3. Se repite en **varias preguntas** del banco.
4. Tiene una **fuente de dato identificable** y actualizable.
5. Se puede resolver con **una tool o una capa**, no con un rediseño completo.

### 7.2. Próximos pasos

1. **Elegir 10 sesiones** de la sección 5 y ejecutarlas con el portal actual.
2. **Registrar** respuestas, tools, fuentes y tiempos en una planilla.
3. **Clasificar** cada pregunta con la rúbrica de §1.4.
4. **Agrupar** las brechas por `+DATA`, `+TOOL`, `+DOC`, `+UI`, `OUT`.
5. **Priorizar** con la regla de §7.1.
6. **Convertir** las 25 preguntas de §6 en un smoke test recurrente.
7. **Actualizar** este banco después de cada sprint: las preguntas `N` que se
   resuelvan pasan a `D`; las nuevas dudas se agregan.

---

## 8. Notas para el análisis posterior

- **No todas las preguntas `N` son una brecha del portal.** Algunas son
  decisiones que corresponden a otro organismo (permisos, catastros, precios).
  La respuesta correcta puede ser "no está en el portal; consulta la fuente X".
- **Una pregunta `P` puede ser más valiosa que una `D`.** Una respuesta parcial
  con evidencia y límites suele ser más útil que una respuesta completa pero
  engañosa.
- **El banco mide demanda, no viabilidad.** Que 20 perfiles pregunten por
  población no significa que el portal deba convertirte en un censo; significa
  que hay que decidir si se integra una fuente externa o se deriva.
- **Las preguntas de empresarios e inversionistas son las que más presionan por
  datos que el portal no tiene** (precios, costos, demanda, tenencia). Eso no es
  un fracaso: es una señal de que el portal debe ser una capa de contexto
  territorial, no un sistema financiero.
- **Las preguntas de expertos son las que más presionan por metadatos y tools**
  (intersección, series completas, exportación). Ahí sí hay espacio para
  mejorar el producto sin salir del catálogo.

---

## 9. Anexo · Índice de perfiles y preguntas

| Código | Perfil | Preguntas |
|---|---|---:|
| A1 | Hidrólogo/a | 16 |
| A2 | Calidad de aguas | 14 |
| A3 | Climatólogo/a | 15 |
| A4 | Agrónomo/a | 15 |
| A5 | Especialista SIG | 14 |
| A6 | Geólogo/a | 13 |
| A7 | Ambiental | 13 |
| A8 | Planificador/a | 13 |
| A9 | Energía | 14 |
| A10 | Riesgo/emergencias | 14 |
| A11 | Académico/a | 12 |
| A12 | Ciencia de datos/IA | 12 |
| B1 | GORE | 14 |
| B2 | Municipio planificación | 12 |
| B3 | DOM | 12 |
| B4 | Servicio público | 12 |
| B5 | Emergencias municipal | 12 |
| B6 | Políticas/cooperación | 12 |
| B7 | Fiscalización ambiental | 12 |
| C1 | Productor/a agrícola | 14 |
| C2 | Agroindustria/exportación | 12 |
| C3 | Minera | 14 |
| C4 | Minero-ambiental | 12 |
| C5 | Desalinización | 14 |
| C6 | Renovables | 12 |
| C7 | Inversionista/riesgo | 12 |
| D1 | APR/comunidad | 12 |
| D2 | ONG | 12 |
| D3 | Periodista | 12 |
| D4 | Docente/estudiante | 10 |
| D5 | Ciudadanía | 10 |
| E1 | Data steward | 12 |
| E2 | GIS publicador | 12 |
| E3 | Curador RAG | 10 |
| E4 | Product owner | 12 |
| F1 | Agricultor familiar | 12 |
| F2 | Agricultor exportador | 12 |
| F3 | Empresario minero | 12 |
| F4 | Empresario energía/desalinización | 12 |
| F5 | Empresario turístico | 12 |
| F6 | Inversionista/fondo/banca | 12 |
| **Total** | **41 perfiles** | **515** |

---

**Fecha:** 2026-11-27.
**Estado:** banco inicial para sesiones simuladas. Actualizar después de cada
ronda de evaluación.

