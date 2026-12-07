# Perfiles de usuarios y expertos del portal Geodatos Atacama

> **Documento de análisis · versión 1.0 · 2026-11-27**
>
> **Base del análisis:** catálogo real del Visor Territorial WOLL Atacama
> (`js/config/allTemasConfig.js` y los nueve archivos de dimensión), capacidades
> del geoportal, del chat IA, del panel de administración y del dashboard en
> diseño. El catálogo revisado contiene **9 dimensiones, 158 entradas
> dimensión-capa, 139 capas únicas y 22 servicios WMS**.
>
> **Naturaleza:** hipótesis de segmentación para diseño de producto,
> priorización y validación. No es un estudio con entrevistas ni contiene datos
> personales. Los perfiles describen roles y tareas, no personas reales.
>
> **Documento complementario:** [`docs/banco-preguntas-perfiles-simulados.md`](banco-preguntas-perfiles-simulados.md)
> — 547 preguntas simuladas por perfil para probar el portal y priorizar qué
> implementar. Para análisis avanzado, ver
> [`docs/banco-preguntas-analisis-profundo.md`](banco-preguntas-analisis-profundo.md)
> — 136 preguntas de multicriterio, índices, proyecciones, modelos,
> optimización, sensibilidad, correlación y escenarios.

---

## Índice

1. Resumen ejecutivo
2. Método, alcance y límites
3. La plataforma en una página
4. Por qué estos perfiles: el dato manda
5. Segmentación y prioridades
6. Perfiles en detalle
7. Expertos que deberían validar el portal
8. Doce recorridos de uso
9. Necesidades y brechas por familia
10. Implicancias para el producto
11. Plan de validación
12. Antiperfiles y límites de uso
13. Anexos

---

## 1. Resumen ejecutivo

### 1.1. La conclusión principal

El portal no es solo un mapa de agua ni un visor para especialistas. Es una
**infraestructura de datos territoriales de Atacama** que combina nueve dominios
—agua, clima, agricultura, minería, energía, riesgos, suelo, planificación y
otros— con tres formas de uso: **explorar** el territorio, **comprenderlo** con
lenguaje natural y, cuando el dashboard esté disponible, **monitorearlo**.

Esa combinación produce una conclusión práctica: la plataforma tiene valor para
muchos perfiles, pero no todos la usan igual ni necesitan lo mismo. El
especialista quiere datos, metadatos y exportación; el decisor quiere una
síntesis y una comparación; el productor quiere una respuesta aplicable a su
predio o comuna; la comunidad quiere entender qué pasa con el agua; el equipo de
datos quiere publicar y gobernar el catálogo. Confundir esos modos de uso lleva
a un producto que intenta agradar a todos y no resuelve bien ninguna tarea.

### 1.2. Los cinco hallazgos que ordenan la segmentación

1. **El activo es el catálogo, no el mapa.** Hay 139 capas únicas. La ventaja
   competitiva no está en dibujar polígonos, sino en reunir datos que
   normalmente están dispersos: derechos de agua, calidad, estaciones DGA,
   proyecciones ARClim, catastro frutícola, relaves, transmisión eléctrica,
   planes reguladores y amenazas.
2. **Las decisiones importantes son cruzadas.** Una planta desaladora no se
   decide solo con la capa de desaladoras: se cruza con agua, energía, puertos,
   áreas protegidas, planificación y riesgos. Un proyecto minero se cruza con
   glaciares, humedales, relaves, derechos de agua y comunidades. El valor del
   portal crece cuando el usuario combina dimensiones.
3. **El chat es el puente para los perfiles no GIS.** Las tools de conteo,
   agregación, proximidad, clima actual, clima histórico, ARClim y documentos
   permiten que un decisor o un periodista obtenga una respuesta con evidencia
   sin saber usar una tabla de atributos. El chat no reemplaza al experto: lo
   hace más rápido y más trazable.
4. **El dashboard es la pieza que falta para los decisores.** Hoy un analista
   puede comparar comunas con el chat y exportar; un jefe de servicio o un
   alcalde necesita una vista estable, indicadores y alertas. El dashboard en
   diseño es la evolución natural del perfil de gestión pública, no un adorno.
5. **La confianza es el principal cuello de botella.** Para que los perfiles
   expertos usen el portal en decisiones reales, necesitan metadatos,
   procedencia, fecha de actualización, licencia, escala y método. Sin eso, el
   portal queda como referencia exploratoria y el experto vuelve a su planilla.

### 1.3. Los catorce perfiles núcleo

Se priorizaron por densidad de datos, criticidad de la decisión, encaje con las
funciones actuales y alcance institucional. Son los primeros que conviene
validar y acompañar:

| # | Perfil | Por qué es núcleo | Primer caso de uso |
|---|---|---|---|
| 1 | Hidrólogo/a o ingeniero/a de recursos hídricos | El catálogo tiene caudal, nivel, calidad, derechos y escasez | Ficha de cuenca y balance hídrico |
| 2 | Agrónomo/a especialista en fruticultura y riego | Catastro frutícola, 13 índices satelitales, suelo, canales y clima | Riesgo de helada y programación de riego |
| 3 | Especialista SIG / analista geoespacial | Es el usuario natural de las 139 capas y la tabla de atributos | Análisis multicapa y cartografía |
| 4 | Especialista ambiental y evaluador de impacto | Cruza proyectos con glaciares, humedales, áreas protegidas y relaves | Tamizaje ambiental y línea base |
| 5 | Planificador/a urbano-territorial | 10 PRC, planes costeros, límites urbanos y amenazas | Prefactibilidad de uso de suelo |
| 6 | Especialista en riesgo y emergencias | Volcanes, sismos, incendios, remociones y puntos críticos | Mapa de exposición y plan de emergencia |
| 7 | Autoridad y analista del Gobierno Regional | Necesita visión regional y comparación entre comunas | Brief de inversión y priorización |
| 8 | Servicio público sectorial | Cada servicio tiene una capa que responde a su mandato | Fiscalización y focalización |
| 9 | Gestor/a de emergencias municipal o regional | Combina amenaza, clima e infraestructura | Preparación de invierno y evacuación |
| 10 | Productor/a agrícola, cooperativa o regante | Decisiones de riego, variedad, helada y agua | Consulta estacional por comuna |
| 11 | Empresa minera y equipo de proyectos | Yacimientos, relaves, agua, energía, puertos y ferrocarril | Prefactibilidad integrada |
| 12 | Desarrollador/a de desalinización o agua industrial | Plantas, acueductos, derechos, costa, energía y minería | Selección de sitio y permisos |
| 13 | Data steward / administrador/a del geoportal | Gobierno del catálogo, taxonomía, publicación y auditoría | Publicar una capa con metadatos |
| 14 | Analista GIS publicador/a de capas | Ingesta, tiles, ráster y control de calidad | Cargar y versionar una capa |

Los 35 arquetipos se organizan en tres niveles: **N1 núcleo** (14), **N2 alta
prioridad** (17) y **N3 media o exploratoria** (4). El nivel no mide
importancia intrínseca del rol, sino la combinación de datos disponibles,
decisión que habilita y facilidad de adopción hoy.

### 1.4. Lo que no conviene prometer

El portal es **referencial**, no una fuente legal ni un sistema de emergencias
en tiempo real. No tiene datos de población, vulnerabilidad social, precios,
tenencia de la tierra ni catastros parcelarios. Varias capas son WMS (sin tabla
de atributos ni exportación). El dashboard aún no está disponible. Estos límites
no invalidan los perfiles; obligan a definir para qué sí y para qué no.

---

## 2. Método, alcance y límites

### 2.1. Qué se revisó

| Fuente | Qué aportó |
|---|---|
| `js/config/allTemasConfig.js` y los nueve archivos de dimensión | Catálogo de capas, grupos, nombres, tipos, campos, fuentes y metadatos |
| `js/config/wms_services.js` y `copernicusLayer.js` | 22 servicios WMS: 20 Copernicus y 2 IDE Chile/CIREN |
| `server/chat/tools/` y `server/chat/capabilities/registry.js` | 24 tools del chat: capas, análisis espacial, ranking, clima, WMS/Copernicus, documentos y metadatos |
| `geodatos.html` | Propuesta de valor pública: geoportal, chat y dashboard |
| `help.html` | Funciones del visor: capas, búsqueda, tabla, descarga, cluster, heatmap |
| `README.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md` | Capacidades, infraestructura y estado de los productos |
| `docs/RETENTION.md`, `docs/specs/50-demanda-no-satisfecha.md` | Límites de privacidad, retención y aprendizaje desde la demanda |

### 2.2. Cómo se contó el catálogo

| Métrica | Valor |
|---|---:|
| Dimensiones temáticas | 9 |
| Entradas dimensión-capa | 158 |
| Capas únicas | 139 |
| Capas WMS (servicios) | 22 |
| Capas no WMS (vectoriales/PostGIS) | 117 |
| Capas de puntos | 50 |
| Capas de polígonos | 58 |
| Capas de líneas | 9 |
| Capas compartidas entre dimensiones | 5 (`límite comunal`, `toponimia`, `hidrografía`, `plantas desaladoras`, `acueductos`) |

La diferencia entre 158 entradas y 139 capas únicas se explica porque las capas
de contexto —límite comunal y toponimia— se reutilizan en las nueve dimensiones,
y porque agua y minería comparten desaladoras y acueductos. No es un error de
catálogo: es reutilización deliberada.

### 2.3. Cómo se define un perfil

Un perfil, para este ejercicio, es una combinación estable de cinco elementos:

1. **Rol:** qué responsabilidad tiene la persona o el equipo.
2. **Tarea:** qué pregunta intenta responder.
3. **Dato:** qué capa, atributo o serie necesita.
4. **Decisión:** qué hace con la respuesta.
5. **Contexto:** en qué institución, sector y restricción trabaja.

No se segmentó por edad, género, nivel educativo ni ubicación, porque el portal
no captura esos datos y porque la adopción depende más de la tarea que de la
demografía. Tampoco se usaron datos personales: todos los perfiles son
arquetipos analíticos.

### 2.4. Límites del ejercicio

- **No hubo entrevistas.** Los perfiles son hipótesis derivadas del catálogo y
  de las capacidades del producto. La sección 11 propone cómo validarlas.
- **No se midió uso real.** No se revisaron analíticas de sesiones ni consultas
  individuales. El panel de Demanda existe, pero no se usó como fuente para este
  documento.
- **El catálogo no es la base de datos.** Una capa declarada puede tener
  cobertura, vigencia o calidad heterogénea. La configuración dice qué se
  publica, no cuántos registros tiene ni cuán actualizados están.
- **El dashboard está en diseño.** Los perfiles que dependen de monitoreo se
  marcan como potenciales y se explica qué los desbloquearía.
- **Las capas WMS no tienen tabla de atributos.** Los perfiles que necesitan
  exportar o filtrar por atributo deben usar capas vectoriales o PostGIS.

---

## 3. La plataforma en una página

### 3.1. Tres modos de uso, cuatro capacidades

| Modo | Qué permite hoy | Funciones | Perfiles típicos |
|---|---|---|---|
| **Explorar** | Ver dónde está el dato y combinarlo en el mapa | Capas, grupos, opacidad, capas base, búsqueda, popups, leyenda, tabla de atributos, filtros, exportación CSV/GeoJSON, cluster y heatmap | SIG, expertos, planificadores, ciudadanía |
| **Comprender** | Preguntar en lenguaje natural y obtener una síntesis con evidencia | Chat con tools de estadísticas, esquema, consulta, agregación por comuna, doble agregación, proximidad, clima actual, clima histórico, ARClim y documentos; gráficos, mapa y citas | Decisores, analistas, periodistas, docentes |
| **Monitorear** | Seguir indicadores y comparar territorios | Dashboard en diseño; hoy se sustituye con chat + exportación + revisión manual | Autoridades, servicios públicos, emergencias |
| **Publicar y gobernar** | Cargar, ordenar, publicar y auditar datos | Panel admin, taxonomía, cola de capas, worker de capas, publicación de ráster, cola RAG, snapshots de configuración, auditoría y Demanda | Data steward, GIS, curador RAG, product owner |

### 3.2. Lo que el chat sí puede responder

El chat no es un buscador de texto ni un generador de SQL. Es un orquestador que
elige herramientas tipadas y redacta desde la evidencia. Sus preguntas típicas
son:

| Patrón de pregunta | Herramienta | Perfil que más lo usa |
|---|---|---|
| ¿Cuántos X hay por comuna? | `aggregate_by_admin` | Gestión pública, análisis territorial |
| ¿Dónde están los X? | `query_layer` + `get_layer_features` | Ciudadanía, periodistas, emergencias |
| ¿Qué columnas tiene la capa X? | `get_layer_schema` | Analistas, expertos |
| ¿Cuál es el promedio, mínimo y máximo de X? | `get_layer_stats` | Expertos, planificadores |
| ¿Cuántos X por tipo, estado o uso? | `aggregate_layer` | Servicios públicos, consultores |
| ¿Cuántos X hay por comuna y por tipo? | `aggregate_by_admin_and_column` | Planificación, agricultura |
| ¿Cuántos X están a menos de N metros de Y? | `count_near_layer` | Minería, ambiente, desalinización |
| ¿Cómo se distribuyen los X cerca de Y por comuna? | `aggregate_near_layer` | Ambiente, riesgos, planificación |
| ¿Qué temperatura hay ahora en Copiapó? | `get_station_weather` | Agricultura, emergencias, ciudadanía |
| ¿Cuánto llovió en 1997 o cuál fue el caudal en 2010? | `get_historical_climate` | Hidrología, agricultura, academia |
| ¿Qué se proyecta para días sobre 30 °C en 2050? | `get_arclim_forecast` | Clima, GORE, planificación |
| ¿Qué dice el documento o la norma sobre X? | `search_documents` | Políticas, ambiente, legal |

La tabla importa porque explica por qué perfiles sin formación GIS pueden usar
el portal: no necesitan aprender la interfaz de capas si la pregunta se puede
responder con una tool. El mapa sigue siendo la evidencia visual; el chat es la
puerta de entrada.

### 3.3. Lo que el chat no puede hacer

- No escribe SQL ni ejecuta consultas libres.
- No inventa cifras: si no hay dato, debe abstenerse.
- No reemplaza una revisión legal, un estudio de ingeniería ni un pronunciamiento
  oficial.
- No tiene acceso a datos personales, poblacionales, de salud, de precios ni de
  tenencia de la tierra.
- No garantiza tiempo real: las estaciones meteorológicas son lo más cercano a
  "en vivo"; el resto es histórico o publicado.
- No puede responder preguntas fuera del catálogo y del corpus documental.

---

## 4. Por qué estos perfiles: el dato manda

### 4.1. Mapa dimensión → pregunta → perfil

| Dimensión (capas) | Capas que habilitan la pregunta | Preguntas típicas | Perfiles principales |
|---|---|---|---|
| **Agua** (28) | Derechos de agua (23 campos), estaciones DGA (caudal, sedimentos, nivel, calidad), cuencas, acuíferos, glaciares, humedales, salares, desaladoras, PTAS, APR, decretos de escasez | ¿Quién tiene derechos y de qué tipo? ¿Cuánta agua hay? ¿Cómo evolucionó el caudal? ¿Qué calidad tiene? ¿Dónde se descargan las aguas servidas? ¿Qué zona está en escasez? | Hidrólogo, calidad de aguas, sanitaria, desalinización, regante, regulador, comunidad |
| **Clima** (49) | 26 índices ARClim, 17 variables de estación, Köppen-Geiger, humedad/MSI/MDMI | ¿Qué comuna tendrá más días sobre 30 °C? ¿Dónde hay riesgo de helada? ¿Cuánto llovió? ¿Cómo cambia la sequía? | Climatólogo, agrónomo, emergencias, energía, planificación, salud/turismo |
| **Agricultura** (23) | Catastro frutícola (especies, variedades, plantas, cámaras, viveros), 13 índices Copernicus, capacidad de suelo, canales, hidrografía | ¿Qué se cultiva y dónde? ¿Cómo está la vegetación? ¿Qué suelo y agua hay? ¿Dónde se empaqueta y se enfría? | Agrónomo, productor, cooperativa, consultor agroindustrial, INDAP/SAG/CIREN |
| **Minería** (11) | Yacimientos, instalaciones, relaves, desaladoras, ferrocarril, puertos, distritos, SWIR | ¿Dónde están los proyectos? ¿Qué relaves hay? ¿Qué infraestructura los soporta? ¿Qué conflicto ambiental hay cerca? | Minera, consultor ambiental/social, proveedores, GORE, regulador |
| **Energía** (15) | Líneas de transmisión, subestaciones, plantas, almacenamiento, terminales, 4 capas de potencial | ¿Dónde hay recurso solar/eólico? ¿Hay capacidad de transmisión? ¿Qué restricciones territoriales? | Planificador energético, desarrollador renovable, minera, utility |
| **Riesgos** (7) | Volcanes, sismos, incendios 2015-2024, puntos críticos, remociones | ¿Qué infraestructura está expuesta? ¿Dónde se han producido eventos? ¿Qué puntos críticos hay en invierno? | Emergencias, riesgo, seguros, infraestructura, comunidad |
| **Planificación** (16) | 10 PRC, 2 planes costeros, macrozonificación, límites urbanos | ¿Qué uso permite la zona? ¿Qué densidad? ¿Qué riesgos y servicios hay? | Planificador, DOM, inmobiliaria, GORE, borde costero |
| **Suelo** (3) | Unidades geomorfológicas | ¿Qué forma tiene el terreno? ¿Qué implica para construcción, erosión o cultivo? | Geólogo, geomorfólogo, ingeniero, agrónomo |
| **Otros** (6) | Áreas protegidas, bienes nacionales, destinos turísticos, agroindustrias | ¿Qué está protegido? ¿Dónde hay atractivos? ¿Dónde se localiza la agroindustria? | Conservación, turismo, agroindustria |

### 4.2. Agua: la dimensión ancla

Agua es la dimensión más densa y la que explica el origen del proyecto. No se
limita a mostrar ríos y embalses: contiene **derechos de aprovechamiento con 23
campos**, **seis familias de estaciones DGA**, **44 parámetros de calidad**,
acuíferos, glaciares, humedales, salares, plantas desaladoras, acueductos,
plantas de tratamiento, puntos de descarga, servicios sanitarios rurales y tres
decretos de escasez (2021, 2022, 2023).

Esa combinación permite tres tipos de decisión que un mapa simple no soporta:

- **Asignación y disponibilidad:** quién tiene derechos, de qué tipo, con qué
  caudal, en qué cuenca y con qué fuente.
- **Monitoreo y calidad:** cómo evolucionan el caudal, el nivel de pozo, los
  sedimentos y los parámetros de calidad; dónde se descargan las aguas servidas.
- **Infraestructura y brecha:** dónde hay plantas desaladoras, acueductos, APR y
  territorios operacionales; qué comunas dependen de qué solución.

Por eso los perfiles de agua no son un solo perfil. El hidrólogo necesita la
serie y el balance; el especialista en calidad necesita parámetros y descargas;
la sanitaria necesita infraestructura y territorios; el regante necesita
derechos, caudal y canales; el regulador necesita todo lo anterior con criterio
de fiscalización; la comunidad necesita entender qué pasa en su cuenca.

### 4.3. Clima: de la observación a la proyección

Clima combina **26 índices ARClim** con **17 variables de estación** y tres
indicadores satelitales. Los índices no son decorativos: incluyen días sobre
30 °C, olas de calor, días sobre 34 °C, noches tropicales, heladas, heladas
fuertes, días de hielo, precipitación máxima en 5 días, días de lluvia intensa,
sequías consecutivas, SPI, viento, radiación y humedad.

Eso permite pasar de "¿qué tiempo hace?" a "¿qué riesgo climático tiene esta
comuna y cómo cambia en el futuro?". Los perfiles que más lo usan son los que
toman decisiones de mediano plazo: adaptación climática, agricultura, energía,
planificación y emergencias. El climatólogo necesita escenarios y unidades; el
agrónomo necesita heladas y calor; el gestor de emergencias necesita extremos;
el desarrollador renovable necesita radiación y viento.

### 4.4. Agricultura: el dato predial y el dato satelital

Agricultura es la dimensión más "operativa" para el sector productivo. El
catastro frutícola incluye especies, variedades, año de plantación, asociación,
reinjerto, sistema de plantación, sistema de conducción, polinizantes, número de
árboles, superficie, método de riego y método de conducción. A eso se suman
plantas de embalaje, cámaras de frío, viveros, capacidad de uso del suelo, red de
canales y 13 índices Copernicus.

La combinación permite responder preguntas que ningún catastro aislado resuelve:
¿qué variedad se plantó, cuándo, con qué riego y en qué suelo? ¿cómo evoluciona
la vegetación? ¿hay agua superficial cerca? ¿dónde se empaqueta y se enfría?
¿qué riesgo de helada o calor tiene esa comuna? El productor y el agrónomo usan
el portal para decidir; el consultor agroindustrial, para evaluar inversión y
logística; el servicio público, para focalizar programas.

### 4.5. Minería y energía: proyectos, infraestructura y restricciones

Minería y energía son las dimensiones más orientadas a **inversión y
factibilidad**. Minería reúne yacimientos, instalaciones de mediana y gran
minería, relaves, distritos, puertos, ferrocarril, desaladoras y SWIR. Energía
reúne líneas de transmisión, subestaciones, plantas eólicas, solares,
hidroeléctricas y termoeléctricas, almacenamiento de combustibles, terminales
marítimos y cuatro capas de potencial (fotovoltaico, CSP, hidrobombeo y eólico).

El valor no está en una capa, sino en el cruce: un proyecto minero necesita agua,
energía, puerto, ferrocarril y restricciones ambientales; un proyecto solar
necesita radiación, transmisión, suelo, áreas protegidas y límites urbanos. Los
perfiles de minería y energía son, por definición, usuarios de análisis
multicapa.

### 4.6. Riesgos, planificación y suelo: el territorio como restricción

Riesgos aporta volcanes, sismos, incendios 2015-2024, puntos críticos de
invierno y remociones en masa. Planificación aporta 10 planes reguladores
comunales, dos planes intercomunales costeros, macrozonificación del borde
costero y límites urbanos. Suelo aporta unidades geomorfológicas.

Juntos responden la pregunta que todo proyecto territorial se hace: **¿dónde se
puede hacer, qué riesgo existe y qué norma lo regula?** Esa es la base de los
perfiles de planificación, obras municipales, inversión inmobiliaria, evaluación
ambiental y gestión de emergencias.

### 4.7. Otros: conservación, turismo y agroindustria

La dimensión Otros es pequeña pero estratégica: bienes nacionales protegidos,
Sistema Nacional de Áreas Protegidas, destinos turísticos de IDE Chile y
agroindustrias de CIREN. Sirve para cruzar conservación con proyectos, turismo
con clima y riesgos, y agroindustria con catastro frutícola y logística.

### 4.8. El hilo transversal: límite comunal, toponimia y evidencia

Las capas de contexto —límite comunal y toponimia— se repiten en las nueve
dimensiones. No son un detalle: permiten agregar por comuna, ubicar nombres y
construir la respuesta que el usuario reconoce. El chat usa la comuna como unidad
de comparación; la tabla y los filtros usan los atributos; la exportación permite
llevar la evidencia a una planilla o a un informe.

---

## 5. Segmentación y prioridades

### 5.1. Tres ejes para ordenar la demanda

**Eje 1 — Modo de uso:** explorar, comprender o monitorear. Un mismo experto
puede explorar en el mapa y luego preguntar al chat; un decisor puede empezar
por el chat y terminar en el mapa.

**Eje 2 — Nivel de especialización:** ciudadanía, técnico, experto o decisor. No
es una jerarquía de valor: es una diferencia en el lenguaje, la tolerancia al
detalle y la necesidad de metadatos.

**Eje 3 — Relación con el dato:** consumidor, analista, curador, productor o
comunicador. El consumidor usa la respuesta; el analista cruza capas; el curador
gobierna el catálogo; el productor genera el dato; el comunicador lo traduce.

### 5.2. Cinco familias, 35 arquetipos

| Familia | Qué la define | Perfiles | Modo dominante |
|---|---|---|---|
| **A. Expertos técnicos y científicos** | Formación especializada; validan, analizan y producen conocimiento | 12 | Explorar + comprender |
| **B. Gestión pública y decisión** | Mandato público; deciden, priorizan y fiscalizan | 7 | Comprender + monitorear |
| **C. Sector productivo y consultoría** | Inversión, operación y cumplimiento | 7 | Explorar + comprender |
| **D. Sociedad civil, educación y comunicación** | Interés público, aprendizaje y difusión | 5 | Comprender + explorar |
| **E. Operación y gobernanza del dato** | Sostienen el catálogo y la calidad del producto | 4 | Publicar + gobernar |

### 5.3. Criterios de prioridad

| Nivel | Criterio | Implicancia |
|---|---|---|
| **N1 · Núcleo** | Datos densos, decisión recurrente, encaje directo con funciones actuales, alto impacto territorial | Validar primero, diseñar onboarding y metadatos para ellos |
| **N2 · Alta** | Valor claro, pero requiere acompañamiento, desarrollo de producto o datos complementarios | Incluir en pilotos y hoja de ruta de mediano plazo |
| **N3 · Media o exploratoria** | Audiencia amplia o valor potencial, pero con brechas de datos, escala o modelo de uso | Observar, no priorizar desarrollo específico todavía |

### 5.4. Mapa institucional

| Tipo de institución | Perfiles que la representan | Uso principal |
|---|---|---|
| Gobierno Regional de Atacama | B1, B6 | Estrategia regional, inversión, comparación comunal |
| Municipalidades (9 comunas) | B2, B3, B5 | Planificación local, permisos, emergencias |
| Servicios públicos sectoriales (DGA, SISS, DMC, MMA, SEA, SMA, CONAF, SAG, Sernageomin, CNR, INDAP, Corfo) | B4, B7, A1-A4, A6, A7 | Regulación, fiscalización, fomento, monitoreo |
| Universidades y centros de investigación | A1-A12, D4 | Docencia, tesis, investigación aplicada |
| Consultoras y equipos técnicos | A5, A7, A8, C2, C4, C7 | Estudios, evaluación ambiental, factibilidad |
| Empresas mineras, energéticas, sanitarias y agroindustriales | C1-C7 | Inversión, operación, cumplimiento, expansión |
| Cooperativas, APR y organizaciones comunitarias | D1, D2 | Gestión del agua, participación, incidencia |
| Medios y comunicadores | D3 | Datos para historias y verificación |
| Equipo del portal | E1-E4 | Publicación, curaduría, evaluación y soporte |

## 6. Perfiles en detalle

Cada ficha resume el rol, las preguntas, los datos, el flujo de uso y la razón
por la que el catálogo justifica el perfil. La prioridad se explica en §5.3.

### 6.1. Familia A — Expertos técnicos y científicos

Son los perfiles que más exigen precisión, metadatos y capacidad de análisis.
No necesitan que el portal "les explique el territorio"; necesitan que les
entregue datos confiables y que les ahorre la recopilación dispersa. Su adopción
depende de la trazabilidad y de la exportación.

#### A1 · Hidrólogo/a o ingeniero/a de recursos hídricos

- **Quién es:** profesional que estima disponibilidad, balances, derechos y
  calidad del agua en cuencas, acuíferos y sistemas de riego.
- **Contexto típico:** DGA, consultoras hidrogeológicas, universidades,
  sanitarias, gerencias de agua de mineras, organizaciones de regantes.
- **Preguntas que trae:** ¿cuánta agua superficial y subterránea hay en la
  cuenca? ¿quién tiene derechos, de qué tipo y con qué caudal? ¿cómo evolucionó
  el caudal o el nivel de pozo? ¿qué calidad tiene el agua? ¿dónde están los
  glaciares, humedales y acuíferos? ¿qué zona está en escasez?
- **Datos y funciones:** estaciones DGA (caudal diario y mensual, sedimentos,
  nivel estático de pozo, calidad), cuencas DGA, acuíferos SHAC, lagunas y
  embalses, glaciares, derechos de agua (23 campos), decretos de escasez;
  `get_historical_climate` para `caudal_diario`, `nivel_estatico_pozo` y
  `calidad_*`; agregación por comuna; proximidad; exportación CSV/GeoJSON.
- **Flujo de uso:** activa cuencas y estaciones; consulta la serie histórica;
  superpone derechos y decretos; descarga y cruza con datos propios.
- **Por qué este perfil:** el catálogo no solo muestra "dónde hay agua".
  Contiene caudal, nivel, sedimentos, calidad, derechos y figuras de escasez.
  Esa combinación es exactamente la que exige un balance hídrico y una decisión
  de asignación. Sin esas capas, el perfil no existiría; con ellas, el portal
  ahorra días de recopilación y permite una primera ficha de cuenca.
- **Decisión que habilita:** balance, priorización de usos, declaratoria de
  escasez, recarga artificial, inversión en embalses o desalinización.
- **Frecuencia y competencia:** recurrente; competencia GIS alta.
- **Barreras y necesidades:** cobertura y frecuencia de estaciones, metadatos,
  unidades, series continuas y distinción entre dato oficial y referencial.
- **Métrica de éxito:** tiempo de armado de una ficha de cuenca; número de capas
  y series usadas; exportaciones por estudio.
- **Prioridad:** **N1**.

#### A2 · Especialista en calidad de aguas y química ambiental

- **Quién es:** profesional que interpreta parámetros fisicoquímicos, evalúa
  cumplimiento normativo y diseña monitoreo de calidad.
- **Contexto típico:** SISS, DGA, MMA, sanitarias, laboratorios, consultoras
  ambientales, universidades.
- **Preguntas que trae:** ¿qué parámetros se miden y en qué estaciones? ¿cómo
  evolucionó el arsénico, boro, litio, conductividad o pH? ¿dónde se descargan
  las aguas servidas? ¿qué planta trata y dónde descarga? ¿qué derechos usan
  agua para consumo humano o riego?
- **Datos y funciones:** capa de calidad de agua con **44 parámetros**, plantas
  de tratamiento, puntos de descarga, derechos de agua (uso y naturaleza),
  salares, glaciares, humedales; `get_historical_climate` para `calidad_*`;
  consulta por estación; agregación por comuna; exportación.
- **Flujo de uso:** identifica la cuenca o planta; consulta la serie de calidad;
  cruza con descargas y derechos; descarga la tabla para análisis estadístico.
- **Por qué este perfil:** la calidad es una decisión distinta de la cantidad.
  Un mapa de ríos no dice si el agua es apta para consumo, riego o ecosistema.
  Los 44 parámetros y los puntos de descarga convierten al portal en una fuente
  de tamizaje para calidad, no solo de localización.
- **Decisión que habilita:** monitoreo, alertas tempranas, priorización de
  plantas, cumplimiento, estudios de contaminación.
- **Frecuencia y competencia:** recurrente; competencia GIS media-alta.
- **Barreras y necesidades:** frecuencia de muestreo, límites de detección,
  metadatos de laboratorio, valores de referencia y distinción entre dato
  observado y reportado.
- **Métrica de éxito:** perfiles de calidad por cuenca; estaciones y parámetros
  consultados; hallazgos que derivan en monitoreo.
- **Prioridad:** **N2**.

#### A3 · Climatólogo/a o analista de cambio climático

- **Quién es:** profesional que interpreta tendencias, extremos y escenarios
  climáticos para adaptación, planificación o investigación.
- **Contexto típico:** MMA, GORE, universidades, centros de investigación,
  consultoras de adaptación, servicios públicos sectoriales.
- **Preguntas que trae:** ¿qué comuna tendrá más días sobre 30 °C? ¿cómo cambian
  las heladas, la precipitación o la sequía? ¿qué escenario es más plausible?
  ¿dónde se concentra el riesgo climático? ¿qué estación tiene la serie más
  larga?
- **Datos y funciones:** 26 índices ARClim con escenarios histórico, SSP2-4.5 y
  SSP5-8.5; zonas de Köppen-Geiger; 17 variables de estación (actuales e
  históricas); humedad, MSI y MDMI de Copernicus; agregación por comuna;
  `get_arclim_forecast`; gráficos y exportación.
- **Flujo de uso:** elige el índice y el escenario; compara comunas; revisa la
  serie de estación; descarga la capa o el gráfico para el informe.
- **Por qué este perfil:** el catálogo no se queda en el tiempo actual. Tiene
  proyecciones de calor, frío, precipitación, sequía, viento, radiación y
  humedad, con escenarios y unidades. Eso permite pasar de la anécdota ("hizo
  calor") a la decisión de adaptación ("esta comuna necesita sombra, agua o
  cambio de cultivo").
- **Decisión que habilita:** planes de adaptación, priorización de medidas,
  estándares de infraestructura, investigación aplicada.
- **Frecuencia y competencia:** recurrente; competencia GIS media y competencia
  climática alta.
- **Barreras y necesidades:** incertidumbre del modelo, escala comunal, claridad
  de escenarios, metadatos de método y conexión con datos locales.
- **Métrica de éxito:** índices y escenarios usados; comunas comparadas;
  informes o planes que citan el portal.
- **Prioridad:** **N2**.

#### A4 · Agrónomo/a especialista en fruticultura y riego

- **Quién es:** profesional que decide variedades, riego, manejo y protección de
  cultivos; puede trabajar para un productor, una cooperativa o un servicio
  público.
- **Contexto típico:** productores, cooperativas, INDAP, SAG, CIREN, INIA,
  consultoras agropecuarias, exportadoras.
- **Preguntas que trae:** ¿qué especie y variedad hay en la comuna? ¿cuándo se
  plantó y con qué riego? ¿qué suelo tiene? ¿hay canal o agua superficial cerca?
  ¿qué riesgo de helada o calor hay? ¿cómo evoluciona la vegetación?
- **Datos y funciones:** catastro frutícola (especies, variedades, plantas de
  embalaje, cámaras de frío, viveros), 13 índices Copernicus (NDVI, EVI, EVI2,
  GNDVI, SAVI, MSAVI2, VARI, MCARI, PSRI, NDYI, ARI_1, agricultura, color real),
  capacidad de uso del suelo, red de canales, hidrografía, índices ARClim de
  helada/calor/sequía, estaciones actuales e históricas; `aggregate_layer`,
  `aggregate_by_admin`, proximidad y exportación.
- **Flujo de uso:** selecciona comuna y cultivo; revisa variedades y superficie;
  superpone suelo, canales y agua; consulta heladas/calor; usa NDVI para
  monitoreo; descarga para el informe agronómico.
- **Por qué este perfil:** las decisiones agronómicas son locales y
  multifactoriales. El catálogo reúne en un mismo lugar el dato predial
  (variedad, año, riego, superficie) con el dato satelital y el clima. Eso
  permite pasar del catastro descriptivo a una pregunta de manejo: ¿esta
  variedad es viable con este suelo, esta agua y este riesgo de helada?
- **Decisión que habilita:** renovación de variedades, programación de riego,
  protección contra heladas, priorización de inversión, focalización de
  programas.
- **Frecuencia y competencia:** estacional y recurrente; competencia GIS media.
- **Barreras y necesidades:** actualización del catastro, resolución predial,
  nubosidad satelital, cobertura de estaciones y lenguaje no técnico para el
  productor.
- **Métrica de éxito:** hectáreas analizadas; decisiones de riego o variedad;
  consultas por comuna; exportaciones para informes.
- **Prioridad:** **N1**.

#### A5 · Especialista SIG / analista geoespacial

- **Quién es:** profesional que produce cartografía, valida geometrías, cruza
  capas y prepara datos para otros equipos.
- **Contexto típico:** consultoras, municipalidades, servicios públicos,
  universidades, equipos de proyectos.
- **Preguntas que trae:** ¿qué capas existen y con qué atributos? ¿cuál es la
  geometría y la fuente? ¿cómo se superponen? ¿qué diferencias hay entre la capa
  publicada y el dato original? ¿cómo exporto y reproduzco el análisis?
- **Datos y funciones:** las 139 capas, WMS, tiles PostGIS, tabla de atributos,
  filtros, búsqueda, popups, exportación CSV/GeoJSON, endpoints de features;
  `get_layer_schema`, `get_layer_stats`, `query_layer`, `get_layer_features`.
- **Flujo de uso:** explora el catálogo; valida esquema y cobertura; combina
  capas; exporta; documenta la fuente y la fecha; produce el mapa o la tabla.
- **Por qué este perfil:** es el usuario natural del geoportal. Sin un analista
  SIG, muchas capas no se aprovechan; con él, el portal se convierte en la
  fuente común de un equipo. Su valor no está en una sola dimensión, sino en la
  capacidad de cruzar todas.
- **Decisión que habilita:** cartografía, análisis de superposición, control de
  calidad, diseño de indicadores, capacitación.
- **Frecuencia y competencia:** diaria o semanal; competencia GIS alta.
- **Barreras y necesidades:** metadatos, versionado, API, herramientas de
  geoproceso (buffer, intersect), escalas y licencias.
- **Métrica de éxito:** capas combinadas; mapas producidos; exportaciones;
  incidencias de calidad reportadas.
- **Prioridad:** **N1**.

#### A6 · Geólogo/a o geomorfólogo/a

- **Quién es:** profesional que interpreta formas del terreno, procesos
  geológicos y amenazas asociadas.
- **Contexto típico:** Sernageomin, universidades, consultoras mineras,
  ingeniería civil, estudios de riesgo.
- **Preguntas que trae:** ¿qué unidad geomorfológica hay en el área? ¿qué
  volcanes, fallas o remociones existen? ¿qué relación hay con yacimientos,
  relaves o infraestructura? ¿qué implica para una obra o un cultivo?
- **Datos y funciones:** unidades geomorfológicas, volcanes activos, grandes
  sismos, remociones en masa, yacimientos, relaves, distritos mineros;
  consulta, agregación y proximidad; exportación.
- **Flujo de uso:** activa geomorfología y amenazas; cruza con el proyecto o la
  cuenca; revisa eventos históricos; descarga para el estudio.
- **Por qué este perfil:** la geomorfología es la base física de la planificación
  y de la minería. El catálogo la conecta con amenazas y recursos, lo que
  permite un análisis integrado que no se limita al mapa geológico.
- **Decisión que habilita:** selección de sitio, evaluación de amenazas,
  exploración, diseño de obras, erosión y conservación.
- **Frecuencia y competencia:** por proyecto; competencia GIS alta.
- **Barreras y necesidades:** escala, detalle, datos subterráneos, geotecnia y
  metadatos de método.
- **Métrica de éxito:** estudios y sitios evaluados; capas usadas; hallazgos.
- **Prioridad:** **N2**.

#### A7 · Especialista ambiental y evaluador/a de impacto

- **Quién es:** profesional que realiza tamizaje, línea base, evaluación de
  impacto y seguimiento ambiental de proyectos.
- **Contexto típico:** SEA, MMA, SMA, consultoras ambientales, empresas,
  universidades, ONG técnicas.
- **Preguntas que trae:** ¿qué áreas protegidas, glaciares, humedales o salares
  hay cerca del proyecto? ¿qué relaves o descargas existen? ¿qué derechos de
  agua se superponen? ¿qué riesgos naturales afectan el área? ¿qué normas o
  documentos aplican?
- **Datos y funciones:** bienes nacionales protegidos, SNASPE, humedales,
  glaciares, salares, relaves, plantas desaladoras, puntos de descarga, derechos
  de agua, riesgos, ARClim; `count_near_layer`, `aggregate_near_layer`,
  `search_documents`; exportación.
- **Flujo de uso:** define el área; superpone capas sensibles; mide proximidad;
  revisa riesgos y clima; busca documentos; genera el set de evidencia.
- **Por qué este perfil:** la evaluación ambiental es, en gran medida, un
  análisis de superposición y proximidad. El portal reúne las capas que suelen
  estar dispersas en servicios distintos y permite un tamizaje rápido. No
  reemplaza el estudio, pero sí reduce el tiempo de búsqueda y mejora la
  consistencia.
- **Decisión que habilita:** tamizaje, scoping, línea base, medidas de
  mitigación, participación ciudadana, permisos.
- **Frecuencia y competencia:** por proyecto; competencia GIS media-alta.
- **Barreras y necesidades:** geometrías de proyectos, emisiones y efluentes,
  datos sociales, vigencia y validez legal.
- **Métrica de éxito:** tiempo de tamizaje; conflictos detectados; documentos
  citados; proyectos evaluados.
- **Prioridad:** **N1**.

#### A8 · Planificador/a urbano-territorial

- **Quién es:** profesional que evalúa uso de suelo, normas urbanas, expansión,
  borde costero y localización de equipamientos.
- **Contexto típico:** municipalidades, GORE, MINVU, consultoras, inmobiliarias,
  universidades.
- **Preguntas que trae:** ¿qué zona aplica? ¿qué uso permite? ¿qué densidad y
  altura? ¿está dentro del límite urbano? ¿qué riesgos, áreas protegidas o
  servicios hay? ¿qué exige el plan regulador?
- **Datos y funciones:** 10 PRC, dos planes intercomunales costeros,
  macrozonificación del borde costero, límites urbanos, riesgos, áreas
  protegidas, agua, energía; consulta por atributos (`ZONA`, `UPERM`, `UPROH`,
  decretos, ordenanzas), agregación y exportación.
- **Flujo de uso:** busca el predio o la zona; revisa la normativa; superpone
  riesgos y restricciones; descarga la ficha; prepara el informe.
- **Por qué este perfil:** la planificación territorial es una de las
  dimensiones más completas del catálogo. Los PRC incluyen zona, nombre,
  localidad, UPERM, UPROH y referencias a decretos y ordenanzas. Eso permite una
  prefactibilidad seria, siempre que se respete el carácter referencial.
- **Decisión que habilita:** prefactibilidad, permisos, inversión pública,
  expansión urbana, borde costero.
- **Frecuencia y competencia:** recurrente; competencia GIS media.
- **Barreras y necesidades:** vigencia de los planes, escala, validez legal,
  catastros parcelarios y acceso a ordenanzas completas.
- **Métrica de éxito:** sitios evaluados; permisos revisados; informes de
  prefactibilidad.
- **Prioridad:** **N1**.

#### A9 · Analista de sistemas energéticos

- **Quién es:** profesional que evalúa recursos, generación, transmisión,
  demanda y restricciones territoriales para proyectos o políticas.
- **Contexto típico:** Ministerio de Energía, CNE, Coordinador Eléctrico,
  generadoras, consultoras, mineras, universidades.
- **Preguntas que trae:** ¿dónde hay mejor recurso solar o eólico? ¿qué línea o
  subestación está cerca? ¿qué restricciones ambientales o urbanas hay? ¿qué
  potencial tiene una comuna? ¿cómo se compara con la demanda minera o urbana?
- **Datos y funciones:** líneas de transmisión media-alta y media tensión,
  subestaciones, plantas eólicas, solares, hidroeléctricas y termoeléctricas,
  almacenamiento de combustibles, terminales marítimos, potencial fotovoltaico,
  CSP, hidrobombeo y eólico; ARClim de radiación y viento; proximidad,
  agregación y exportación.
- **Flujo de uso:** activa potencial y transmisión; filtra por comuna; cruza con
  áreas protegidas, límites urbanos y riesgos; prioriza sitios; descarga.
- **Por qué este perfil:** la decisión energética requiere cuatro cosas a la
  vez: recurso, red, territorio y restricciones. El catálogo las tiene en una
  sola base, lo que permite una prefactibilidad integrada que normalmente se
  arma con varias fuentes.
- **Decisión que habilita:** selección de sitios, conexión, inversión,
  planificación de transmisión, descarbonización.
- **Frecuencia y competencia:** por proyecto; competencia GIS alta.
- **Barreras y necesidades:** capacidad real de la red, recorte de generación
  (curtailment), tenencia de la tierra, precios y datos en tiempo real.
- **Métrica de éxito:** MW potencial evaluados; sitios priorizados; proyectos
  o planes que usan el portal.
- **Prioridad:** **N2**.

#### A10 · Especialista en gestión del riesgo y emergencias

- **Quién es:** profesional que planifica preparación, respuesta y recuperación
  frente a amenazas naturales y antrópicas.
- **Contexto típico:** SENAPRED, municipios, GORE, bomberos, servicios de
  salud, infraestructura, seguros, universidades.
- **Preguntas que trae:** ¿qué amenazas hay en la comuna? ¿qué infraestructura
  está expuesta? ¿dónde ocurrieron incendios o remociones? ¿qué puntos críticos
  hay en invierno? ¿qué eventos extremos se proyectan?
- **Datos y funciones:** volcanes activos, grandes sismos, incendios 2015-2024,
  puntos críticos de invierno 2024, remociones en masa, ARClim de calor, helada,
  lluvia intensa y sequía, infraestructura (líneas, plantas, caminos,
  ferrocarril); consulta, agregación, proximidad y exportación.
- **Flujo de uso:** selecciona comuna; superpone amenazas y exposición; revisa
  eventos históricos y proyecciones; prioriza puntos críticos; exporta para el
  plan.
- **Por qué este perfil:** el riesgo no es una capa, es una relación entre
  amenaza, exposición y vulnerabilidad. El portal cubre bien las dos primeras y
  deja explícita la tercera como brecha. Aun así, permite pasar de una lista de
  eventos a un mapa de prioridades.
- **Decisión que habilita:** planes de emergencia, simulacros, inversión en
  mitigación, asignación de recursos, seguros.
- **Frecuencia y competencia:** estacional y en crisis; competencia GIS media.
- **Barreras y necesidades:** datos de población y vulnerabilidad, tiempo real,
  inventario de infraestructura crítica, completitud de eventos.
- **Métrica de éxito:** mapas de riesgo; puntos críticos priorizados; planes
  actualizados.
- **Prioridad:** **N1**.

#### A11 · Académico/a, investigador/a o docente

- **Quién es:** profesor, tesista o investigador que usa datos territoriales
  para docencia, publicaciones o proyectos.
- **Contexto típico:** Universidad de Atacama, otras universidades, centros de
  investigación, escuelas de postgrado.
- **Preguntas que trae:** ¿qué datos existen para mi pregunta? ¿puedo descargar
  y citar? ¿qué serie histórica hay? ¿cómo se relaciona con mi marco teórico?
  ¿puedo usar el portal en clases?
- **Datos y funciones:** todas las dimensiones, series históricas, exportación,
  chat con evidencia, documentos RAG; `get_layer_stats`, `query_layer`,
  `get_historical_climate`.
- **Flujo de uso:** explora el catálogo; descarga; analiza fuera del portal;
  cita la fuente; usa el chat para una primera síntesis; incorpora el mapa a
  clases o papers.
- **Por qué este perfil:** el portal es una fuente curada y citable de datos
  que de otro modo exigiría descargar decenas de archivos. Para la universidad,
  además, es una herramienta de formación y de vinculación con el territorio.
- **Decisión que habilita:** investigación, tesis, docencia, publicaciones,
  convenios.
- **Frecuencia y competencia:** semestral o por proyecto; competencia GIS media
  a alta.
- **Barreras y necesidades:** API, descarga masiva, metadatos, licencias,
  reproducibilidad y citación.
- **Métrica de éxito:** cursos, tesis y publicaciones que usan el portal;
  descargas.
- **Prioridad:** **N2**.

#### A12 · Científico/a de datos o especialista en IA

- **Quién es:** profesional que evalúa y mejora el comportamiento del chat y
  del catálogo; puede trabajar en el equipo del portal o en investigación
  aplicada.
- **Contexto típico:** equipo de producto, universidad, consultoría de IA,
  laboratorio de datos.
- **Preguntas que trae:** ¿qué preguntas fallan? ¿qué tool falta? ¿qué
  documentos no se recuperan? ¿cómo cambia la precisión entre versiones? ¿qué
  sesgos o alucinaciones hay?
- **Datos y funciones:** tools del chat, catálogo, RAG, golden set, panel de
  Demanda, métricas de latencia; `search_documents`, `get_layer_schema`,
  `get_layer_stats`.
- **Flujo de uso:** revisa demanda y golden set; reproduce casos; ajusta prompt,
  tool o corpus; mide; documenta; vuelve a evaluar.
- **Por qué este perfil:** el portal es un producto de IA, no solo un visor. Su
  calidad depende de que alguien mida la recuperación, la abstención y la
  evidencia. Sin este perfil, el chat se degrada silenciosamente.
- **Decisión que habilita:** mejoras de modelo, prompt, tools, corpus y
  priorización del roadmap.
- **Frecuencia y competencia:** continua; competencia técnica alta.
- **Barreras y necesidades:** acceso a logs y evaluaciones, privacidad,
  reproducibilidad, datos etiquetados.
- **Métrica de éxito:** acierto del golden set; latencia; tasa de abstención
  correcta; demandas resueltas.
- **Prioridad:** **N2**.

### 6.2. Familia B — Gestión pública y decisión

Son los perfiles que convierten el dato en política, inversión, permiso o
fiscalización. No necesitan la capa cruda: necesitan una respuesta estable, una
comparación y una evidencia que puedan defender. El dashboard es su producto
natural; hoy se apoyan en el chat y en la exportación.

#### B1 · Autoridad y analista del Gobierno Regional

- **Quién es:** jefe de división, asesor o analista que define prioridades de
  inversión, estrategia regional y coordinación intersectorial.
- **Contexto típico:** GORE Atacama, divisiones de Planificación, Fomento
  Productivo, Infraestructura y Medio Ambiente.
- **Preguntas que trae:** ¿cómo se compara esta comuna con las demás? ¿dónde
  está la brecha de agua, clima o infraestructura? ¿qué proyectos tienen mejor
  sustento territorial? ¿qué comunas concentran riesgo?
- **Datos y funciones:** las nueve dimensiones, con énfasis en agua, clima,
  agricultura, minería, energía, planificación y riesgos; chat con agregación
  por comuna; exportación; dashboard en diseño.
- **Flujo de uso:** selecciona indicador; compara comunas; revisa el mapa;
  obtiene una síntesis; usa el resultado en una ficha de inversión o en una
  presentación.
- **Por qué este perfil:** el GORE necesita una visión regional que hoy se arma
  con informes dispersos. El portal ofrece una base común y una comparación
  entre las nueve comunas. Sin el dashboard, el valor es parcial; con él, se
  convierte en una herramienta de decisión recurrente.
- **Decisión que habilita:** priorización de inversión, estrategia regional,
  convenios, coordinación con servicios.
- **Frecuencia y competencia:** semanal o mensual; competencia GIS baja-media.
- **Barreras y necesidades:** dashboard, informes ejecutivos, alertas,
  lenguaje no técnico y validación de la calidad del dato.
- **Métrica de éxito:** fichas de inversión; comparaciones usadas; decisiones
  que citan el portal.
- **Prioridad:** **N1**.

#### B2 · Municipalidad: planificación y desarrollo local

- **Quién es:** equipo de SECPLA, DIDECO o planificación que diagnostica el
  territorio y formula proyectos.
- **Contexto típico:** las nueve municipalidades de Atacama.
- **Preguntas que trae:** ¿qué datos hay de mi comuna? ¿dónde están los
  servicios, riesgos y áreas protegidas? ¿qué proyectos pueden postular? ¿cómo
  se compara mi comuna con las vecinas?
- **Datos y funciones:** planificación, riesgos, agua/APR, clima, agricultura,
  áreas protegidas, infraestructura; chat, mapas y exportación.
- **Flujo de uso:** filtra por comuna; revisa capas clave; consulta al chat;
  exporta mapas y tablas para el diagnóstico o el proyecto.
- **Por qué este perfil:** la municipalidad es la escala donde el dato se
  convierte en proyecto. El portal le da una base territorial común sin exigir
  un SIG propio. Su adopción depende de la capacitación y de que los datos
  comunales estén completos.
- **Decisión que habilita:** diagnóstico comunal, formulación de proyectos,
  priorización de inversión local.
- **Frecuencia y competencia:** por proyecto; competencia GIS baja.
- **Barreras y necesidades:** capacitación, lenguaje simple, fichas comunales,
  conectividad y validez referencial.
- **Métrica de éxito:** proyectos formulados; diagnósticos; funcionarios
  capacitados.
- **Prioridad:** **N2**.

#### B3 · Municipalidad: Dirección de Obras Municipales (DOM)

- **Quién es:** arquitecto, ingeniero o revisor que evalúa permisos de edificación
  y loteo.
- **Contexto típico:** DOM de las nueve comunas.
- **Preguntas que trae:** ¿qué zona aplica al predio? ¿qué uso y densidad
  permite? ¿está en límite urbano? ¿hay riesgo, quebrada o área protegida? ¿qué
  antecedentes debo solicitar?
- **Datos y funciones:** PRC, límites urbanos, riesgos, geomorfología, áreas
  protegidas, agua; consulta por atributos y exportación.
- **Flujo de uso:** ubica el predio; identifica la zona; revisa restricciones;
  contrasta con la ordenanza; deja registro de la consulta.
- **Por qué este perfil:** la DOM necesita una primera referencia espacial para
  orientar el permiso. El portal no reemplaza la ordenanza ni el certificado,
  pero permite detectar restricciones y hacer mejores preguntas.
- **Decisión que habilita:** observaciones, solicitud de antecedentes,
  prefactibilidad de permiso.
- **Frecuencia y competencia:** diaria; competencia GIS baja.
- **Barreras y necesidades:** validez legal, escala, actualización de planes,
  catastros parcelarios y acceso a ordenanzas.
- **Métrica de éxito:** consultas de permisos; observaciones fundamentadas;
  tiempos de revisión.
- **Prioridad:** **N2**.

#### B4 · Servicio público sectorial

- **Quién es:** profesional de DGA, SISS, DMC, MMA, SEA, SMA, CONAF, SAG,
  Sernageomin, CNR, INDAP, Corfo u otro servicio con mandato territorial.
- **Contexto típico:** oficinas regionales y nacionales con competencia en agua,
  medio ambiente, agricultura, minería, energía o emergencias.
- **Preguntas que trae:** ¿dónde se concentra el problema de mi sector? ¿qué
  comunas priorizo? ¿qué proyectos o instalaciones fiscalizo? ¿qué brechas de
  datos existen? ¿qué evidencia tengo para un informe?
- **Datos y funciones:** la dimensión de su mandato y las transversales; chat,
  agregación por comuna, proximidad, exportación y documentos RAG.
- **Flujo de uso:** define el universo; filtra por comuna o atributo; cruza con
  otras capas; obtiene una lista priorizada; exporta para el expediente.
- **Por qué este perfil:** cada servicio tiene una capa que responde a su
  mandato: DGA con derechos y estaciones, SISS con saneamiento, CONAF con
  incendios y áreas protegidas, SAG con viveros, Sernageomin con relaves y
  volcanes, CNR con canales, INDAP con agricultura. El portal les ahorra la
  integración que hoy hacen a mano.
- **Decisión que habilita:** fiscalización, focalización, planificación
  sectorial, informes y respuesta a solicitudes.
- **Frecuencia y competencia:** recurrente; competencia GIS variable.
- **Barreras y necesidades:** interoperabilidad, vigencia, metadatos, acuerdos
  de uso y capacidad técnica.
- **Métrica de éxito:** informes y fiscalizaciones con datos del portal;
  cobertura de comunas; acuerdos de intercambio.
- **Prioridad:** **N1**.

#### B5 · Gestor/a de emergencias municipal o regional

- **Quién es:** encargado de protección civil, bomberos, salud o infraestructura
  que prepara y coordina la respuesta.
- **Contexto típico:** municipalidades, SENAPRED, GORE, servicios de salud,
  empresas de servicios básicos.
- **Preguntas que trae:** ¿qué amenazas afectan la comuna? ¿qué puntos críticos
  hay? ¿qué infraestructura está expuesta? ¿dónde ocurrieron eventos? ¿qué
  escenario climático debo considerar?
- **Datos y funciones:** riesgos, ARClim, estaciones, infraestructura, límites y
  toponimia; consulta, agregación y proximidad; exportación para el plan.
- **Flujo de uso:** selecciona comuna; superpone amenazas y exposición; revisa
  eventos; prioriza puntos; actualiza el plan o el simulacro.
- **Por qué este perfil:** la emergencia es el caso donde el dato territorial
  tiene más valor y más urgencia. El portal no es un sistema de alerta, pero sí
  una base para preparar y priorizar. Esa distinción debe quedar clara.
- **Decisión que habilita:** planes de emergencia, simulacros, inversión en
  mitigación, asignación de recursos.
- **Frecuencia y competencia:** estacional y en crisis; competencia GIS media.
- **Barreras y necesidades:** tiempo real, población, vulnerabilidad,
  infraestructura crítica y protocolos de emergencia.
- **Métrica de éxito:** planes actualizados; puntos críticos priorizados;
  ejercicios realizados.
- **Prioridad:** **N1**.

#### B6 · Asesor/a de políticas públicas y cooperación

- **Quién es:** profesional que diseña programas, evalúa políticas o prepara
  cooperación técnica y financiera.
- **Contexto típico:** GORE, ministerios, Corfo, agencias de cooperación,
  fundaciones, consultoras de política pública.
- **Preguntas que trae:** ¿qué evidencia hay para justificar el programa? ¿qué
  comunas priorizar? ¿qué indicadores usar? ¿qué brechas persisten? ¿qué
  documentos y normas respaldan el diseño?
- **Datos y funciones:** indicadores de las nueve dimensiones, comparación
  comunal, chat, documentos RAG, exportación; dashboard en diseño.
- **Flujo de uso:** define el marco; selecciona indicadores; compara comunas;
  busca documentos; arma el brief; monitorea con el dashboard cuando esté
  disponible.
- **Por qué este perfil:** la política pública necesita evidencia y narrativa.
  El portal ofrece ambas: datos y una forma de explicarlos. Su valor crece si se
  conecta con el ciclo de evaluación y con el panel de Demanda.
- **Decisión que habilita:** diseño de programas, focalización, evaluación,
  cooperación, rendición de cuentas.
- **Frecuencia y competencia:** por ciclo de política; competencia GIS baja.
- **Barreras y necesidades:** dashboard, informes, indicadores comparables,
  datos socioeconómicos y transparencia metodológica.
- **Métrica de éxito:** briefs y programas que citan el portal; indicadores
  adoptados.
- **Prioridad:** **N2**.

#### B7 · Fiscalizador/a ambiental

- **Quién es:** profesional de SMA, SEA, SISS, DGA o municipalidad que prioriza
  inspecciones y revisa cumplimiento.
- **Contexto típico:** oficinas regionales de fiscalización y medio ambiente.
- **Preguntas que trae:** ¿qué instalaciones están cerca de áreas sensibles?
  ¿qué descargas o relaves priorizo? ¿qué derechos de agua se superponen? ¿qué
  señales satelitales ameritan una visita?
- **Datos y funciones:** puntos de descarga, plantas de tratamiento, relaves,
  derechos de agua, áreas protegidas, humedales, glaciares, índices Copernicus,
  riesgos; proximidad, agregación y exportación.
- **Flujo de uso:** define el territorio; cruza instalaciones y sensibilidad;
  prioriza por proximidad o riesgo; revisa imágenes; prepara la visita.
- **Por qué este perfil:** la fiscalización requiere priorizar con pocos
  recursos. El portal permite un tamizaje espacial que hoy se hace con capas
  separadas. No es prueba legal, pero sí una herramienta de inteligencia
  operativa.
- **Decisión que habilita:** plan de inspección, priorización de casos,
  solicitud de antecedentes, seguimiento.
- **Frecuencia y competencia:** recurrente; competencia GIS media.
- **Barreras y necesidades:** datos de emisiones, geometrías de proyectos,
  vigencia, cadena de custodia y validez legal.
- **Métrica de éxito:** inspecciones priorizadas; casos detectados; tiempo de
  análisis.
- **Prioridad:** **N2**.

### 6.3. Familia C — Sector productivo y consultoría

Son los perfiles que usan el portal para invertir, operar o cumplir. Su
motivación es concreta: reducir incertidumbre, evitar un costo, sostener un
permiso o encontrar una oportunidad. Incluye agricultores, empresarios e
inversionistas; el banco de preguntas los amplía con subperfiles en la familia
F (`docs/banco-preguntas-perfiles-simulados.md`). Valoran la velocidad y la
evidencia; no necesitan una tesis, necesitan una respuesta defendible.

#### C1 · Productor/a agrícola, agricultor/a, cooperativa o regante

- **Quién es:** dueño o gerente de un predio, cooperativa, asociación de
  regantes o comunidad agrícola.
- **Contexto típico:** valles de Copiapó, Huasco y Chañaral; fruticultura, uva,
  hortalizas y otros cultivos; riego superficial o tecnificado.
- **Preguntas que trae:** ¿qué variedad conviene? ¿cuándo regar? ¿hay riesgo de
  helada? ¿cuánta agua hay? ¿dónde está el canal? ¿qué suelo tiene mi sector?
  ¿cómo va la vegetación este año?
- **Datos y funciones:** catastro frutícola, capacidad de uso del suelo, red de
  canales, hidrografía, estaciones actuales e históricas, ARClim de helada,
  calor y sequía, índices NDVI/EVI/SAVI; chat y exportación.
- **Flujo de uso:** selecciona comuna o sector; revisa variedades y agua;
  consulta heladas y calor; mira el índice de vegetación; toma una decisión de
  riego, poda o protección.
- **Por qué este perfil:** el productor no necesita 139 capas; necesita las
  cinco que responden a su temporada. El portal se las reúne y, con el chat, se
  las explica en lenguaje natural. Es el perfil que más puede beneficiarse de la
  combinación entre catastro, clima y satélite.
- **Decisión que habilita:** riego, variedad, protección contra heladas,
  cosecha, inversión predial.
- **Frecuencia y competencia:** estacional; competencia digital variable.
- **Barreras y necesidades:** resolución predial, conectividad, lenguaje
  simple, actualización del catastro y confianza en el dato.
- **Métrica de éxito:** productores y hectáreas alcanzadas; consultas
  estacionales; decisiones documentadas.
- **Prioridad:** **N1**.

#### C2 · Consultor/a agroindustrial y exportador/a

- **Quién es:** profesional que evalúa inversión, localización, suministro y
  logística para agroindustria o exportación.
- **Contexto típico:** exportadoras, plantas de embalaje, cámaras de frío,
  fondos de inversión, consultoras agroindustriales.
- **Preguntas que trae:** ¿dónde se produce la materia prima? ¿qué plantas de
  embalaje y frío hay? ¿qué puerto o ferrocarril está cerca? ¿qué agua, energía
  y clima hay? ¿qué comuna ofrece mejores condiciones?
- **Datos y funciones:** catastro frutícola, plantas de embalaje, cámaras de
  frío, viveros, agroindustrias CIREN, puertos, red ferroviaria, energía, agua,
  clima, riesgos; agregación y proximidad.
- **Flujo de uso:** define el producto; mapea producción y cadena; cruza
  logística, agua y energía; compara comunas; descarga el set de evaluación.
- **Por qué este perfil:** la decisión agroindustrial es una decisión de cadena
  de valor. El catálogo permite ver producción, empaque, frío y logística en un
  mismo mapa, algo que normalmente exige varias fuentes y una planilla.
- **Decisión que habilita:** localización de planta, abastecimiento, inversión,
  exportación, diversificación.
- **Frecuencia y competencia:** por proyecto; competencia GIS media.
- **Barreras y necesidades:** rendimientos, precios, tenencia de la tierra,
  capacidad de plantas y datos de mercado.
- **Métrica de éxito:** estudios de localización; inversiones; contratos.
- **Prioridad:** **N2**.

#### C3 · Empresa minera y equipo de desarrollo de proyectos

- **Quién es:** equipo de exploración, prefactibilidad, permisos, infraestructura
  o asuntos corporativos de una minera.
- **Contexto típico:** gran y mediana minería, proveedores, gerencias de agua y
  energía.
- **Preguntas que trae:** ¿qué yacimientos e instalaciones hay? ¿qué relaves
  existen? ¿qué agua, energía, puerto y ferrocarril tengo cerca? ¿qué áreas
  protegidas o comunidades hay en el entorno? ¿qué restricciones de
  planificación aplican?
- **Datos y funciones:** yacimientos, instalaciones, relaves, distritos,
  desaladoras y acueductos, líneas de transmisión, subestaciones, puertos,
  ferrocarril, derechos de agua, áreas protegidas, riesgos, SWIR; proximidad,
  agregación y exportación.
- **Flujo de uso:** ubica el proyecto; superpone infraestructura y restricciones;
  mide distancias; revisa agua y energía; descarga para la prefactibilidad.
- **Por qué este perfil:** la minería es el sector que más cruza dimensiones:
  agua, energía, logística, ambiente y territorio. El portal no reemplaza los
  estudios de reservas ni la ingeniería, pero sí acelera la lectura territorial
  y la identificación de restricciones tempranas.
- **Decisión que habilita:** prefactibilidad, selección de infraestructura,
  permisos, estrategia de agua y energía.
- **Frecuencia y competencia:** por proyecto; competencia GIS alta.
- **Barreras y necesidades:** reservas, leyes, costos, tenencia de la tierra,
  datos comunitarios y tiempo real.
- **Métrica de éxito:** sitios evaluados; restricciones detectadas; permisos
  preparados.
- **Prioridad:** **N1**.

#### C4 · Consultor/a minero-ambiental y social

- **Quién es:** profesional que prepara línea base, evalúa impactos acumulativos
  y diseña relaciones comunitarias.
- **Contexto típico:** consultoras ambientales, equipos de sostenibilidad,
  universidades, ONG técnicas.
- **Preguntas que trae:** ¿qué glaciares, humedales o áreas protegidas hay cerca?
  ¿qué derechos de agua se superponen? ¿qué relaves o descargas existen? ¿qué
  comunidades y topónimos hay? ¿qué riesgos naturales afectan el área?
- **Datos y funciones:** relaves, glaciares, humedales, salares, áreas
  protegidas, derechos de agua, descargas, riesgos, toponimia, ARClim;
  proximidad, agregación y documentos RAG.
- **Flujo de uso:** define el área de influencia; superpone sensibilidad;
  identifica comunidades y riesgos; busca normas; arma el expediente.
- **Por qué este perfil:** la evaluación ambiental y social es un ejercicio de
  superposición y proximidad. El portal reúne las capas que suelen estar en
  servicios distintos y permite un tamizaje temprano. Es un perfil de alto valor
  porque puede detectar un conflicto antes de que sea un costo.
- **Decisión que habilita:** línea base, medidas de mitigación, participación,
  permisos, gestión de riesgos.
- **Frecuencia y competencia:** por proyecto; competencia GIS media-alta.
- **Barreras y necesidades:** geometrías de proyectos, datos sociales,
  emisiones, cadena de custodia y validez legal.
- **Métrica de éxito:** conflictos detectados; expedientes preparados; tiempo
  de análisis.
- **Prioridad:** **N2**.

#### C5 · Desarrollador/a de desalinización o agua industrial

- **Quién es:** equipo que evalúa plantas desaladoras, acueductos y suministro
  de agua para minería, industria o consumo.
- **Contexto típico:** desarrolladores de infraestructura, mineras, sanitarias,
  fondos de inversión, consultoras.
- **Preguntas que trae:** ¿dónde hay plantas y acueductos existentes? ¿qué
  derechos de agua hay? ¿qué costa, puerto y energía hay cerca? ¿qué áreas
  protegidas o comunidades están en el trazado? ¿qué demanda minera o urbana
  existe?
- **Datos y funciones:** plantas desaladoras y acueductos, derechos de agua,
  cuencas, acuíferos, áreas protegidas, puertos, líneas de transmisión,
  yacimientos, riesgos; proximidad, agregación y exportación.
- **Flujo de uso:** identifica el mercado; evalúa fuente y trazado; cruza
  restricciones; compara alternativas; descarga la evidencia.
- **Por qué este perfil:** la desalinización es una decisión de sitio y de
  cadena: costa, energía, tubería, permisos y compromisos de compra. El catálogo
  tiene las piezas espaciales; el resto es ingeniería y negocio. Es un perfil
  estratégico para Atacama.
- **Decisión que habilita:** selección de sitio, capacidad, trazado, permisos,
  acuerdo de suministro.
- **Frecuencia y competencia:** por proyecto; competencia GIS alta.
- **Barreras y necesidades:** batimetría, dispersión de salmuera, costos,
  tenencia de la tierra, demanda y financiamiento.
- **Métrica de éxito:** sitios evaluados; proyectos estructurados; permisos
  iniciados.
- **Prioridad:** **N1**.

#### C6 · Desarrollador/a de energías renovables

- **Quién es:** equipo de desarrollo de proyectos solares, eólicos o de
  almacenamiento.
- **Contexto típico:** generadoras, desarrolladores, fondos, consultoras,
  proveedores.
- **Preguntas que trae:** ¿dónde está el mejor recurso? ¿qué línea o subestación
  hay cerca? ¿qué restricciones ambientales, urbanas o de riesgo existen? ¿qué
  potencial comunal hay? ¿cómo se compara con la demanda?
- **Datos y funciones:** potencial fotovoltaico, CSP, hidrobombeo y eólico,
  líneas de transmisión, subestaciones, plantas existentes, ARClim de radiación
  y viento, áreas protegidas, límites urbanos, riesgos; proximidad y agregación.
- **Flujo de uso:** filtra por recurso y comuna; cruza red y restricciones;
  prioriza sitios; descarga para la prefactibilidad.
- **Por qué este perfil:** el desarrollo renovable es una decisión de cuatro
  capas: recurso, red, territorio y permiso. El portal las reúne y permite
  descartar sitios antes de invertir en estudios caros.
- **Decisión que habilita:** selección de sitio, conexión, inversión,
  planificación de portafolio.
- **Frecuencia y competencia:** por proyecto; competencia GIS alta.
- **Barreras y necesidades:** capacidad real de red, recorte de generación
  (curtailment), tenencia de la tierra, precios, demanda y datos en tiempo real.
- **Métrica de éxito:** MW evaluados; sitios priorizados; proyectos.
- **Prioridad:** **N2**.

#### C7 · Inversionista, empresario/a, analista de riesgo o desarrollador inmobiliario

- **Quién es:** profesional que evalúa un activo, un portafolio o un sitio para
  inversión.
- **Contexto típico:** fondos, family offices, bancos, inmobiliarias,
  aseguradoras, consultoras de due diligence.
- **Preguntas que trae:** ¿qué riesgo natural tiene el activo? ¿qué norma
  aplica? ¿hay agua, energía y servicios? ¿qué proyectos mineros o energéticos
  hay cerca? ¿qué áreas protegidas o restricciones existen?
- **Datos y funciones:** planificación, riesgos, agua, energía, minería, áreas
  protegidas, clima; consulta, proximidad y exportación.
- **Flujo de uso:** ubica el activo; superpone amenazas y restricciones; revisa
  servicios; compara alternativas; arma el memo de riesgo.
- **Por qué este perfil:** la due diligence territorial es un cruce de riesgos
  y oportunidades. El portal ofrece una primera capa de análisis, siempre que el
  inversionista entienda que es referencial y que faltan datos financieros y
  legales.
- **Decisión que habilita:** inversión, descarte, prima de riesgo, diseño de
  mitigación.
- **Frecuencia y competencia:** por transacción; competencia GIS media.
- **Barreras y necesidades:** datos financieros, títulos, seguros, población y
  validez legal.
- **Métrica de éxito:** memos de riesgo; activos evaluados; decisiones.
- **Prioridad:** **N3**.

### 6.4. Familia D — Sociedad civil, educación y comunicación

Son los perfiles que usan el portal para entender, enseñar, comunicar o
incidir. No tienen por qué saber GIS; el chat y el mapa deben bastar. Su valor
es ampliar el acceso al dato y convertir el portal en un bien público, no en una
herramienta cerrada de expertos.

#### D1 · Organización comunitaria de agua o APR rural

- **Quién es:** dirigente o equipo de un comité de agua potable rural, junta de
  vecinos o organización de regantes.
- **Contexto típico:** localidades rurales de Copiapó, Huasco, Chañaral y
  Alto del Carmen; sistemas APR con infraestructura propia.
- **Preguntas que trae:** ¿dónde están los APR y qué estado tienen? ¿quién tiene
  derechos de agua? ¿qué calidad tiene el agua? ¿qué zona está en escasez? ¿qué
  estación DGA está cerca? ¿qué proyectos hay en la cuenca?
- **Datos y funciones:** APR, derechos de agua, estaciones DGA, decretos de
  escasez, calidad, plantas de tratamiento, descargas, límites y toponimia;
  chat y exportación.
- **Flujo de uso:** ubica la localidad; revisa APR y agua; consulta calidad y
  escasez; usa el chat para entender; lleva el mapa a una reunión.
- **Por qué este perfil:** el portal puede dar a una comunidad la misma
  información que antes solo tenía un experto. No resuelve la gestión del APR,
  pero mejora la conversación con el Estado y con las empresas. Es un perfil de
  equidad y de confianza.
- **Decisión que habilita:** participación en decisiones de agua, denuncias,
  solicitudes de inversión, acuerdos.
- **Frecuencia y competencia:** ocasional; competencia digital variable.
- **Barreras y necesidades:** lenguaje simple, conectividad, móvil,
  accesibilidad, confianza y acompañamiento.
- **Métrica de éxito:** talleres; consultas; documentos comunitarios;
  participación en mesas.
- **Prioridad:** **N2**.

#### D2 · ONG y activismo socioambiental

- **Quién es:** organización que investiga, denuncia o incide en temas de agua,
  minería, energía, conservación o territorio.
- **Contexto típico:** ONG regionales y nacionales, colectivos ciudadanos,
  centros de derechos humanos, redes de agua.
- **Preguntas que trae:** ¿quién tiene derechos de agua? ¿dónde se descargan
  aguas servidas? ¿qué relaves hay? ¿qué áreas protegidas o glaciares están
  cerca de proyectos? ¿qué incendios afectaron la comuna?
- **Datos y funciones:** derechos, descargas, relaves, áreas protegidas,
  glaciares, humedales, incendios, riesgos, planificación; chat, mapas y
  exportación.
- **Flujo de uso:** define el caso; reúne evidencia; superpone capas; descarga
  mapas y tablas; contrasta con documentos.
- **Por qué este perfil:** el activismo necesita evidencia verificable. El
  portal ofrece datos institucionales y una forma de visualizarlos, lo que
  reduce la dependencia de rumores y mejora la calidad del debate. No reemplaza
  la investigación ni la acción legal.
- **Decisión que habilita:** campañas, informes, solicitudes de acceso a
  información, acciones judiciales, incidencia.
- **Frecuencia y competencia:** por caso; competencia GIS media.
- **Barreras y necesidades:** lenguaje, validez legal, datos actualizados,
  contexto y protección de fuentes.
- **Métrica de éxito:** informes; casos; cobertura mediática; participación.
- **Prioridad:** **N3**.

#### D3 · Periodista y comunicador/a de datos

- **Quién es:** profesional que investiga, escribe o produce contenido sobre
  territorio, agua, clima, minería o energía.
- **Contexto típico:** medios regionales y nacionales, medios digitales,
  comunicaciones institucionales, creadores de contenido.
- **Preguntas que trae:** ¿cuántas plantas desaladoras hay? ¿qué comuna tiene
  más incendios? ¿cómo cambió la temperatura? ¿quién tiene derechos de agua?
  ¿qué hay cerca de un proyecto? ¿qué dice la norma?
- **Datos y funciones:** mapas, chat con evidencia, gráficos, series
  históricas, documentos RAG, exportación; capacidad de citar la capa y la
  fuente.
- **Flujo de uso:** pregunta; verifica; descarga; contrasta con la fuente
  original; produce el mapa o el gráfico; cita.
- **Por qué este perfil:** el periodismo de datos necesita fuentes creíbles y
  visuales. El portal ofrece ambas, y el chat reduce el tiempo de búsqueda. Es
  un perfil de amplificación: lo que el periodista publica llega a públicos que
  nunca entrarán al visor.
- **Decisión que habilita:** historias, investigaciones, fact-checking,
  explicadores.
- **Barreras y necesidades:** exportación de imágenes, kit de prensa,
  metadatos, lenguaje simple y contacto con el equipo.
- **Métrica de éxito:** historias publicadas; menciones; consultas de prensa.
- **Prioridad:** **N2**.

#### D4 · Docente y estudiante

- **Quién es:** profesor de educación media o universidad, tesista o estudiante
  de pregrado o postgrado.
- **Contexto típico:** liceos, universidades, institutos, programas de
  formación técnica.
- **Preguntas que trae:** ¿cómo enseño territorio con datos reales? ¿qué datos
  hay para mi tesis? ¿cómo se usa el chat? ¿puedo descargar y citar?
- **Datos y funciones:** todas las dimensiones, mapas, chat, exportación,
  documentos; `get_layer_stats`, `query_layer`, `get_historical_climate`.
- **Flujo de uso:** explora; descarga; analiza; cita; usa el mapa en clase o en
  el trabajo final.
- **Por qué este perfil:** el portal es un laboratorio territorial abierto. Para
  la Universidad de Atacama y el sistema educativo regional, es una oportunidad
  de formar competencias de datos y de territorio con información local.
- **Decisión que habilita:** aprendizaje, tesis, materiales didácticos,
  vocaciones científicas.
- **Barreras y necesidades:** guías docentes, licencias, API, accesibilidad y
  capacitación.
- **Métrica de éxito:** cursos; tesis; materiales; visitas guiadas.
- **Prioridad:** **N3**.

#### D5 · Ciudadanía informada y visitante

- **Quién es:** persona que quiere entender su comuna, un conflicto, un riesgo o
  un atractivo turístico.
- **Contexto típico:** residentes, turistas, estudiantes, personas que buscan
  información antes de una decisión personal.
- **Preguntas que trae:** ¿dónde está? ¿qué pasa en mi comuna? ¿hay riesgo?
  ¿qué áreas protegidas hay? ¿qué plantas o proyectos existen?
- **Datos y funciones:** mapa, búsqueda, chat, capas de agua, riesgos, turismo,
  áreas protegidas, límites y toponimia.
- **Flujo de uso:** entra sin cuenta; busca su comuna; activa una capa; pregunta
  al chat; comparte o guarda la información.
- **Por qué este perfil:** el portal es de acceso abierto y no exige registro.
  Esa es una decisión de política pública: el dato territorial debe ser
  comprensible para la ciudadanía. No es el usuario que más profundidad consume,
  pero sí el que legitima el proyecto.
- **Decisión que habilita:** orientación, participación, prevención, turismo,
  educación informal.
- **Barreras y necesidades:** lenguaje claro, móvil, accesibilidad, velocidad y
  confianza.
- **Métrica de éxito:** sesiones; consultas; tiempo en el sitio; satisfacción.
- **Prioridad:** **N3**.

### 6.5. Familia E — Operación y gobernanza del dato

Sin estos perfiles, el portal no se sostiene. Son los que cargan, ordenan,
publican, documentan y evalúan. Su usuario no es el público final, pero su
trabajo determina la calidad de la experiencia de todos los demás.

#### E1 · Data steward o administrador/a del geoportal

- **Quién es:** responsable de la configuración, la taxonomía, la publicación y
  la auditoría del portal.
- **Contexto típico:** equipo WOLL, Andes Value Research, Universidad de
  Atacama, contraparte técnica.
- **Preguntas que trae:** ¿qué capas están publicadas? ¿qué dimensión y grupo
  corresponden? ¿qué metadatos faltan? ¿qué cambió y quién lo autorizó? ¿qué
  capa debo retirar o actualizar?
- **Datos y funciones:** panel admin, taxonomía, snapshots de configuración,
  cola de capas, auditoría, usuarios y roles, Demanda.
- **Flujo de uso:** revisa el catálogo; actualiza metadatos; publica el
  snapshot; verifica el visor; audita el cambio.
- **Por qué este perfil:** el portal tiene 139 capas y nueve dimensiones; sin
  gobierno, el catálogo se vuelve inconsistente. Este perfil es el guardián de
  la taxonomía, la vigencia y la trazabilidad.
- **Decisión que habilita:** publicar, actualizar, retirar, corregir y auditar.
- **Frecuencia y competencia:** diaria; competencia técnica media-alta.
- **Barreras y necesidades:** interfaces de administración, validaciones,
  metadatos obligatorios, historial y alertas de calidad.
- **Métrica de éxito:** capas publicadas; incidencias; tiempo de actualización;
  auditorías limpias.
- **Prioridad:** **N1**.

#### E2 · Analista GIS publicador/a de capas

- **Quién es:** técnico que transforma GeoJSON, Shapefile o ráster en capas
  publicables y genera tiles.
- **Contexto típico:** equipo GIS, consultora, unidad de datos, contraparte
  municipal.
- **Preguntas que trae:** ¿cómo cargo una capa? ¿qué CRS tiene? ¿cómo genero
  tiles? ¿qué versión publico? ¿cómo verifico que el total coincide con
  PostGIS? ¿qué metadatos debo declarar?
- **Datos y funciones:** worker de capas, PostGIS, tiles MVT, publicación de
  ráster, taxonomía, manifiestos, verificación de conteos.
- **Flujo de uso:** recibe el dato; valida geometría y atributos; carga; genera
  tiles; publica; verifica; documenta.
- **Por qué este perfil:** la calidad de la experiencia final depende de una
  ingesta bien hecha. Un error de CRS, topología o versión se propaga al mapa,
  a la tabla y al chat.
- **Decisión que habilita:** publicar una capa nueva, actualizar una versión,
  corregir un error, optimizar rendimiento.
- **Frecuencia y competencia:** por lote; competencia GIS alta.
- **Barreras y necesidades:** GDAL, validaciones automáticas, ambientes de
  prueba, versionado y documentación.
- **Métrica de éxito:** capas cargadas; tiles generados; incidencias; tiempos.
- **Prioridad:** **N1**.

#### E3 · Curador/a documental RAG

- **Quién es:** responsable de seleccionar documentos, verificar derechos,
  cargarlos y evaluar la recuperación.
- **Contexto típico:** equipo de datos, biblioteca, unidad jurídica, consultoría
  documental.
- **Preguntas que trae:** ¿qué documentos entran al corpus? ¿tienen licencia?
  ¿cómo se chunkifican? ¿qué preguntas no recuperan? ¿cómo se citan?
- **Datos y funciones:** `rag/manifest.json`, PDFs, worker RAG, `rag.documents`,
  `rag.chunks`, `search_documents`, golden set.
- **Flujo de uso:** selecciona; verifica derechos; carga; prueba preguntas;
  revisa citas; ajusta chunking o prompt; documenta.
- **Por qué este perfil:** el chat documental solo es confiable si el corpus es
  pertinente y trazable. Sin curaduría, el RAG puede responder con documentos
  irrelevantes o desactualizados.
- **Decisión que habilita:** incorporar normas, estudios o manuales; mejorar la
  respuesta documental; retirar documentos obsoletos.
- **Frecuencia y competencia:** por lote; competencia documental y técnica.
- **Barreras y necesidades:** derechos de autor, calidad de PDF, evaluación,
  metadatos y gobernanza.
- **Métrica de éxito:** documentos cargados; recuperación; citas correctas;
  preguntas resueltas.
- **Prioridad:** **N2**.

#### E4 · Product owner o evaluador/a del chat

- **Quién es:** responsable de la calidad del producto, el roadmap y la
  evaluación del chat.
- **Contexto típico:** equipo WOLL, dirección de producto, contraparte técnica.
- **Preguntas que trae:** ¿qué preguntas fallan? ¿qué tools faltan? ¿qué
  prioridad tiene cada demanda? ¿cómo cambió la precisión? ¿qué perfil usa qué
  función?
- **Datos y funciones:** panel de Demanda, golden set, métricas de latencia,
  logs de evaluación, roadmap, entrevistas y analíticas.
- **Flujo de uso:** revisa demanda; agrupa; prioriza; define hipótesis; mide;
  decide; comunica.
- **Por qué este perfil:** el portal es un producto vivo. Sin evaluación, las
  mejoras son intuiciones. Este perfil cierra el ciclo entre uso real, calidad y
  roadmap.
- **Decisión que habilita:** priorizar tools, prompts, capas, documentos y
  experiencias por perfil.
- **Frecuencia y competencia:** semanal; competencia de producto y datos.
- **Barreras y necesidades:** métricas, acceso a datos, privacidad, marcos de
  evaluación y capacidad de implementación.
- **Métrica de éxito:** acierto; latencia; demandas resueltas; adopción por
  perfil.
- **Prioridad:** **N2**.

## 7. Expertos que deberían validar el portal

Los perfiles anteriores describen uso. La validación necesita, además, un panel
de expertos que confirme que los datos, las preguntas y las respuestas son
razonables. No se trata de un comité de aprobación formal, sino de un grupo de
contraste que pueda decir: "esta capa no sirve para esta decisión", "falta este
metadato", "esta pregunta está mal formulada" o "este indicador se interpreta
así".

| Expertise | Qué debe validar | Perfiles relacionados | Método sugerido |
|---|---|---|---|
| Hidrología e hidrogeología | Unidades, series, balance, derechos, acuíferos, escasez | A1, B4, D1 | Revisión de ficha de cuenca y prueba con 3 preguntas reales |
| Calidad de aguas | Parámetros, límites, frecuencia, descargas, tratamiento | A2, B7 | Revisión de serie y caso de contaminación |
| Climatología y adaptación | Índices ARClim, escenarios, incertidumbre, escala | A3, B1, B6 | Lectura crítica de 3 comunas y 2 escenarios |
| Agronomía y riego | Catastro, variedades, índices, heladas, suelo, agua | A4, C1, C2 | Caso de temporada y revisión de recomendaciones |
| Geología y geomorfología | Unidades, amenazas, escala, relación con proyectos | A6, C3, C4 | Revisión de un sitio y un mapa de amenaza |
| Evaluación ambiental | Superposición, proximidad, áreas sensibles, línea base | A7, C4, B7 | Tamizaje de un proyecto ficticio |
| Planificación urbana y territorial | PRC, zonas, UPERM/UPROH, límites, validez | A8, B2, B3 | Revisión de 3 permisos o sitios |
| Energía | Potencial, transmisión, restricciones, comparación | A9, C6, B4 | Prefactibilidad de un proyecto solar/eólico |
| Riesgo y emergencias | Amenazas, exposición, puntos críticos, planes | A10, B5 | Simulacro de escritorio con una comuna |
| SIG y datos geoespaciales | CRS, topología, metadatos, tiles, exportación | A5, E1, E2 | Auditoría de 5 capas y una publicación |
| UX, accesibilidad y lenguaje claro | Navegación, móvil, lectura, teclado, lectores de pantalla | D1, D5, B2 | Prueba moderada con 5 usuarios |
| Comunicación y periodismo de datos | Claridad, evidencia, citas, visualizaciones | D3, B6 | Revisión de 3 historias y un kit de prensa |

**Regla de validación:** ningún perfil se considera validado solo porque un
experto dijo "me gusta". Se valida cuando puede completar una tarea concreta con
el portal, entiende los límites del dato y recomendaría el portal para esa tarea
a un par.

---

## 8. Doce recorridos de uso

Los recorridos traducen los perfiles a tareas concretas. Sirven para probar la
plataforma, diseñar onboarding y priorizar mejoras. No son los únicos casos;
son los que mejor combinan datos disponibles, decisión y valor.

| # | Perfil | Pregunta | Datos y funciones | Salida | Por qué importa |
|---|---|---|---|---|---|
| 1 | A1, B4, D1 | ¿Quién tiene derechos de agua en esta cuenca y de qué tipo? | Derechos de agua (23 campos), cuencas, estaciones DGA; `query_layer`, `aggregate_layer`, exportación | Lista y mapa de derechos por tipo, uso y caudal | Es la base de cualquier conversación sobre asignación y escasez |
| 2 | A1, A2 | ¿Cómo evolucionó el caudal y la calidad en esta estación? | Estaciones DGA; `get_historical_climate` para caudal y `calidad_*`; gráficos | Serie histórica y ficha de estación | Convierte una estación en evidencia para un balance o una alerta |
| 3 | A2, B7 | ¿Dónde se descargan las aguas servidas y qué planta las trata? | PTAS, puntos de descarga, calidad, derechos; proximidad | Mapa de plantas, descargas y receptores | Permite priorizar monitoreo y fiscalización |
| 4 | A3, B1, B5 | ¿Qué comuna tendrá más días sobre 30 °C y cómo cambia con el escenario? | 26 índices ARClim, Köppen, estaciones; `get_arclim_forecast`, agregación | Ranking comunal y mapa de calor | Traduce el clima en decisión de adaptación |
| 5 | A4, C1 | ¿Qué riesgo de helada tiene mi cultivo esta temporada? | ARClim de heladas, estaciones históricas, catastro frutícola, NDVI | Ficha de cultivo y riesgo por comuna | Es una decisión económica directa para el productor |
| 6 | C5, A7, A8 | ¿Dónde podría instalarse una planta desaladora? | Desaladoras, acueductos, derechos, costa, puertos, energía, áreas protegidas, planificación; proximidad | Set de sitios y restricciones | Es un caso típico de decisión multicapa |
| 7 | C4, A7, B7 | ¿Qué proyectos mineros están cerca de glaciares, humedales o áreas protegidas? | Relaves, yacimientos, glaciares, humedales, SNASPE, BNP; `count_near_layer`, `aggregate_near_layer` | Mapa de proximidad y lista priorizada | Es el corazón del tamizaje ambiental y social |
| 8 | A8, B3, C7 | ¿Qué terreno cumple zonificación y no tiene riesgo? | PRC, límites urbanos, riesgos, geomorfología, servicios; consulta por atributos | Ficha de prefactibilidad | Ahorra tiempo en permisos y due diligence |
| 9 | A9, C6 | ¿Qué potencial solar/eólico y qué capacidad de transmisión hay? | Potencial PV/CSP/eólico, líneas, subestaciones, ARClim, restricciones; proximidad | Ranking de sitios y mapa de red | Es la prefactibilidad energética integrada |
| 10 | A10, B5, C7 | ¿Qué infraestructura está expuesta a incendios o remociones? | Incendios 2015-2024, remociones, volcanes, sismos, líneas, plantas, caminos; proximidad | Mapa de exposición y puntos críticos | Convierte el historial en preparación |
| 11 | B6, B7, E3 | ¿Qué documentos y normas respaldan esta decisión? | `search_documents`, corpus RAG, capas de contexto, evidencia del chat | Pasajes citados y lista de fuentes | Conecta el dato con el marco normativo |
| 12 | E1, E2 | ¿Cómo publico una capa nueva y la dejo disponible? | Panel admin, taxonomía, worker de capas, tiles, snapshot; verificación de conteo | Capa publicada y auditada | Es la condición para que el catálogo crezca sin perder calidad |

**Cómo usar estos recorridos:** cada uno se puede convertir en una prueba de
aceptación con un usuario real. Se mide si completa la tarea, cuánto demora, qué
dudas tiene y qué parte del portal no entiende. Los recorridos 1, 4, 6, 7 y 12
son los mejores candidatos para un primer piloto porque combinan datos densos,
decisiones relevantes y funciones ya disponibles.

## 9. Necesidades y brechas por familia

| Familia | Lo que más valora | Fricción actual | Necesidad prioritaria | Implicancia de producto |
|---|---|---|---|---|
| **A. Expertos** | Precisión, metadatos, series, métodos, exportación | No siempre hay ficha de capa, versión, escala o licencia; la API pública no está formalizada | Metadatos completos, exportación robusta, API y versionado | Ficha de capa, catálogo de metadatos, endpoints documentados, historial de versiones |
| **B. Gestión pública** | Síntesis, comparación, evidencia, estabilidad | El dashboard no está disponible; los informes se arman a mano | Dashboard, informes ejecutivos, alertas y lenguaje claro | MVP de dashboard, plantillas de informe, indicadores por comuna |
| **C. Sector productivo** | Sitio, factibilidad, restricciones, velocidad | Falta integración con datos de mercado, tenencia y costos | Prefactibilidad guiada, informes y API | Flujos por caso de uso, fichas de sitio, exportación |
| **D. Sociedad civil** | Claridad, acceso, móvil, confianza | Lenguaje técnico, conectividad, falta de acompañamiento | Onboarding, guías, accesibilidad y talleres | Tutoriales por tarea, modo móvil, lenguaje claro, materiales |
| **E. Operación** | Gobierno, calidad, auditoría, eficiencia | Trabajo manual, validaciones dispersas, poca visibilidad | Flujo de publicación con metadatos obligatorios y monitoreo | Admin más guiado, validaciones, alertas de calidad |
| **Transversal** | Procedencia, fecha, licencia, escala, cobertura | El usuario no siempre sabe si el dato sirve para su decisión | Transparencia y educación sobre límites | Sello de procedencia, fecha visible, aviso de uso referencial |

**Lectura:** las brechas no son solo técnicas. Las tres más repetidas son
**metadatos**, **lenguaje** y **monitoreo**. Las tres se pueden abordar sin
cambiar el corazón del sistema: una ficha de capa, una capa de contenido guiado
y un dashboard sencillo.

---

## 10. Implicancias para el producto

### 10.1. Doce iniciativas priorizadas

| # | Iniciativa | Para quién | Impacto | Esfuerzo | Horizonte |
|---|---|---|---|---|---|
| 1 | Ficha de capa con fuente, fecha, escala, licencia y método | Todos, especialmente A y B | Alto | Medio | Corto |
| 2 | Onboarding por perfil: "Soy productor / planificador / periodista / experto" | B, C, D | Alto | Bajo | Corto |
| 3 | Dashboard MVP con indicadores por comuna | B1, B2, B4, B5 | Alto | Alto | Medio |
| 4 | Informes exportables (PDF/Markdown) con mapa, tabla y fuentes | B, C | Alto | Medio | Medio |
| 5 | API pública y descarga masiva documentada | A, C | Medio-alto | Medio | Medio |
| 6 | Alertas y suscripciones (clima, estaciones, nuevas capas) | B, C | Medio | Alto | Largo |
| 7 | Kit de capacitación y talleres por familia | B, D | Alto | Bajo-medio | Corto |
| 8 | Accesibilidad y experiencia móvil de campo | D, C1 | Alto | Medio | Corto |
| 9 | Cerrar brechas de datos: población, vulnerabilidad, salud, aire, tenencia | B, C7 | Alto | Alto | Largo |
| 10 | Instrumentación privacy-safe y validación de perfiles | E4 | Alto | Bajo | Corto |
| 11 | Flujo de metadatos obligatorios en el panel admin | E1, E2 | Medio-alto | Medio | Corto |
| 12 | Revisión semestral de perfiles y prioridades | E4, dirección | Medio | Bajo | Permanente |

### 10.2. Las tres apuestas de corto plazo

1. **Hacer visible la procedencia.** Cada capa debe decir qué es, de dónde
   viene, de cuándo es, a qué escala y para qué no sirve. Es la inversión más
   pequeña con el mayor efecto sobre la confianza experta.
2. **Guiar por tarea, no por capa.** El usuario no debería tener que adivinar
   qué activar. Un onboarding que pregunte "¿qué necesitas hacer?" y proponga un
   recorrido (por ejemplo, "evaluar un sitio", "entender mi comuna", "buscar
   agua") reduce la brecha entre el catálogo y la decisión.
3. **Convertir el chat en un asistente con perfil.** El mismo motor puede
   responder con más o menos detalle según el contexto: un productor necesita
   una recomendación cauta; un experto necesita la serie y la fuente; un
   periodista necesita una cita. No se trata de crear chatbots distintos, sino
   de adaptar el tono, la evidencia y las sugerencias.

### 10.3. Lo que no debería hacer el producto

- **No prometer tiempo real** donde no lo hay. Las estaciones meteorológicas son
  la excepción, no la regla.
- **No prometer validez legal** de PRC, derechos de agua o áreas protegidas. El
  portal es referencial; la fuente oficial manda.
- **No llenar el visor de capas sin gobierno.** Más capas sin metadatos
  aumentan la confusión, no el valor.
- **No diseñar para "el usuario general".** Es mejor resolver bien cinco tareas
  de cinco perfiles que mal todas las tareas de todos.
- **No usar el chat como oráculo.** La abstención y la cita son parte de la
  calidad, no un fracaso.

---

## 11. Plan de validación

### 11.1. Objetivo

Convertir los 35 arquetipos en una lista priorizada y validada, con evidencia
de uso real, antes de invertir en desarrollos grandes. El plan es acotado:
siete semanas, 18-24 entrevistas, tres talleres y cinco pruebas de usabilidad.

### 11.2. Fases

| Fase | Duración | Actividades | Entregable |
|---|---|---|---|
| 0. Preparación | 1 semana | Revisar analíticas disponibles, panel de Demanda, guiones, reclutamiento | Lista de participantes y guion |
| 1. Entrevistas | 2 semanas | 18-24 entrevistas (6 expertos, 6 gestión pública, 5 sector productivo, 3 sociedad civil, 2 operación) | Notas y mapa de tareas |
| 2. Talleres | 1 semana | 3 talleres: agua/agricultura, territorio/riesgo, energía/minería | Priorización de casos y brechas |
| 3. Usabilidad | 1 semana | 5 pruebas moderadas con los recorridos 1, 4, 6, 7 y 12 | Hallazgos de interfaz y lenguaje |
| 4. Síntesis | 1 semana | Codificar, puntuar, actualizar perfiles, definir pilotos | Informe y matriz final |
| 5. Decisión | 1 semana | Presentar a dirección y contrapartes; acordar roadmap | Plan de acción |

### 11.3. Muestra sugerida

| Familia | Entrevistas | Perfiles a cubrir |
|---|---:|---|
| A. Expertos | 6 | A1, A2, A3, A4, A7, A8 (o A5/A10) |
| B. Gestión pública | 6 | B1, B2, B3, B4, B5, B7 |
| C. Sector productivo | 5 | C1, C2, C3, C5, C6 |
| D. Sociedad civil | 3 | D1, D3, D4 |
| E. Operación | 2 | E1, E2 (o E3/E4) |
| **Total** | **22** | Cobertura de los perfiles N1 y parte de N2 |

### 11.4. Guion de entrevista (30-40 minutos)

1. Cuéntame una decisión reciente en la que necesitaste datos territoriales.
   ¿Qué buscabas y qué usaste?
2. ¿Qué fue lo más difícil: encontrar el dato, entenderlo, confiar en él o
   comunicarlo?
3. ¿Qué preguntas harías hoy a un mapa o a un asistente sobre Atacama?
4. ¿Qué datos usas normalmente y de dónde los obtienes?
5. ¿Qué te haría confiar en un dato publicado por el portal?
6. ¿Qué te haría desconfiar o descartarlo?
7. ¿Cómo prefieres recibir el resultado: mapa, tabla, gráfico, informe, API?
8. ¿Con quién compartirías el resultado y en qué formato?
9. ¿Qué dato te falta y no está en ningún lado?
10. Si el portal te ahorrara una hora por semana, ¿en qué tarea la usarías?

### 11.5. Métricas de validación

| Dimensión | Indicador | Meta inicial |
|---|---|---|
| Cobertura | Perfiles N1 con al menos 2 entrevistas | 100% |
| Tarea | Usuarios que completan el recorrido asignado | ≥ 70% |
| Tiempo | Tiempo hasta la primera respuesta útil | ≤ 10 minutos |
| Confianza | Usuarios que entienden el carácter referencial | ≥ 90% |
| Valor | Usuarios que recomendarían el portal para esa tarea | ≥ 60% |
| Producto | Consultas repetidas o exportaciones por sesión | Línea base |
| Demanda | Preguntas sin respuesta resueltas en el trimestre | ≥ 50% |

### 11.6. Privacidad y ética

- No se recolectan datos personales en el portal; las entrevistas se realizan
  con consentimiento y se anonimizan.
- Las analíticas deben ser agregadas y sin contenido de consultas individuales.
- No se usan los datos de una persona para inferir su perfil comercial o
  político.
- Los hallazgos se comparten con las contrapartes y se corrigen si hay errores.

---

## 12. Antiperfiles y límites de uso

Un antiperfil no es un usuario "malo": es un uso para el que el portal no está
diseñado y que, si se promueve, genera frustración o riesgo.

| Uso | Por qué no corresponde | Qué decir |
|---|---|---|
| **Dictamen legal o regulatorio** | Los datos son referenciales; la fuente oficial y la norma prevalecen | "El portal orienta; la validez está en el acto administrativo o la fuente original" |
| **Respuesta de emergencia en tiempo real** | No hay alertas, ni monitoreo continuo, ni integración con organismos de emergencia | "Para emergencias, usa los canales oficiales de SENAPRED" |
| **Diseño de ingeniería o cálculo estructural** | Faltan estudios de suelo, geotecnia, hidráulica y detalle | "El portal sirve para prefactibilidad, no para diseño" |
| **Catastro parcelario o título de propiedad** | No hay límites prediales ni tenencia | "Consulta el CBR o la municipalidad" |
| **Asesoría financiera o de inversión** | No hay precios, costos, demanda ni retorno | "El portal aporta contexto territorial, no una recomendación financiera" |
| **Datos personales o sensibles** | El portal no los contiene ni debe contenerlos | "No publiques datos personales en capas o consultas" |
| **Salud, epidemiología o calidad del aire** | No hay capas de salud, contaminantes atmosféricos ni población | "Es una brecha declarada; no inferir conclusiones" |
| **Navegación o topografía de precisión** | La escala y el uso referencial no lo permiten | "Usa cartografía oficial para navegación" |

**Regla de oro:** el portal debe decir no solo lo que muestra, sino también lo
que no muestra. La confianza de los expertos se gana tanto con la cobertura como
con la honestidad sobre las brechas.

## 13. Anexos

### Anexo A · Catálogo de capas por dimensión

Lista compacta de las capas declaradas en el catálogo revisado. Los nombres
corresponden a la denominación visible o, cuando no existe, al identificador
técnico. Los atributos y la configuración completa están en `js/config/*.js`.

#### Agua (28 capas)

Red Hidrográfica; NDWI; NDCI; WIW; Servicios Sanitarios Rurales (Ex APR);
Plantas Desaladoras; Plantas Desaladoras - Acueductos; Derechos de
Aprovechamiento de Agua; Plantas de Tratamiento de Aguas Servidas; Ptos.
Descargas Plantas Aguas Servidas; Territorios Operacionales Agua Potable;
Lagunas, Tranques y Embalses; Salares; Humedales; Glaciares; Cuencas DGA;
Acuíferos SHAC; Zona Decreto de escasez Hídrica 2021; Zona Decreto de escasez
Hídrica 2022; Zona Decreto de escasez Hídrica 2023; Límite Comunal; Toponimia;
Estaciones DGA: Fluviométricas (Caudal Medio Diario), Fluviométricas (Caudal
Medio Mensual), Sedimentos (Muestreo Integrado), Sedimentos (Muestreo
Rutinario), Control de Nivel (Pozos), Calidad de Agua.

#### Clima (49 capas)

Zonas Climáticas (Köppen-Geiger); Índice de humedad; MSI; MDMI; 26 índices
ARClim (calor, temperaturas, heladas, precipitación, sequía, viento, radiación
y humedad); Límite Comunal; Toponimia; 17 variables de estación (temperatura
actual, máxima, mínima, humedad, radiación, precipitación, viento, UVB, presión
y series históricas diarias, mensuales y anuales). Los nombres individuales de
los 26 índices ARClim y de las 17 estaciones están en `js/config/clima.js`.

#### Agricultura (23 capas)

Viveros inscritos en SAG; Catastro Frutícola - Plantas de Embalaje; Catastro
Frutícola - Cámaras de Frío; Catastro Frutícola - Variedades Frutales; Catastro
Frutícola - Especies Frutales; Capacidad de Uso de los Suelos; Red de Canales -
CNR; Red Hidrográfica; 13 índices Copernicus (NDVI, EVI, EVI2, GNDVI, SAVI,
MSAVI2, VARI, MCARI, PSRI, NDYI, ARI_1, Agricultura y Color real Sentinel-2
L2A); Límite Comunal; Toponimia.

#### Minería (11 capas)

Instalaciones Mediana y Gran Minería; Yacimientos Minerales; Relaves Mineros;
Plantas Desaladoras; Plantas Desaladoras - Acueductos; Red Ferroviaria; Puertos;
Distritos Mineros; SWIR; Límite Comunal; Toponimia.

#### Energía (15 capas)

Línea de Transmisión Media-Alta Tensión; Línea de Transmisión - Media Tensión;
Plantas Eólicas; Plantas Solares; Plantas Hidroeléctricas; Plantas
Termoeléctricas; Almacenamiento de Combustibles; Terminales Marítimos
(Combustibles); Generación Potencial Energía Fotovoltaica 2021; Generación
Potencial Energía Solar CSP 2021; Generación Potencial Energía Hidro Bombeo Agua
de Mar 2021; Generación Potencial Energía Eólica 2021; Subestaciones Eléctricas;
Límite Comunal; Toponimia.

#### Riesgos (7 capas)

Volcanes Activos; Grandes Sismos; Incendios Forestales 2015-2024; Puntos
Críticos Invierno 2024; Remociones en Masa; Límite Comunal; Toponimia.

#### Planificación (16 capas)

Plan Regulador Intercomunal Costero - Zona Norte; Plan Regulador Intercomunal
Costero - Zona Sur; Macrozonificación de los Usos del Borde Costero; Plan
Regulador Comunal - Caldera; Plan Regulador Comunal - Chañaral; Plan Regulador
Comunal - Seccional El Salado; Plan Regulador Comunal - Seccional Flamenco; Plan
Regulador Comunal - Seccional Portofino; Plan Regulador Comunal - Copiapó; Plan
Regulador Comunal - Diego de Almagro; Plan Regulador Comunal - Freirina; Plan
Regulador Comunal - Huasco; Plan Regulador Comunal - Vallenar; Límites Urbanos;
Límite Comunal; Toponimia.

#### Suelo (3 capas)

Unidades Geomorfológicas; Límite Comunal; Toponimia.

#### Otros (6 capas)

Destinos Turísticos (IDE Chile); Agroindustrias Atacama (CIREN); Bienes
Nacionales Protegidos; Sistema Nacional de Áreas Protegidas; Límite Comunal;
Toponimia.

### Anexo B · Matriz de trazabilidad perfil → capas núcleo

| Perfil | Capas núcleo | Modo |
|---|---|---|
| A1 Hidrólogo | Estaciones DGA, cuencas, acuíferos, derechos, decretos de escasez | Explorar + comprender |
| A2 Calidad de aguas | Calidad de agua, PTAS, puntos de descarga, derechos | Explorar + comprender |
| A3 Climatólogo | 26 ARClim, Köppen, estaciones, humedad/MSI/MDMI | Comprender |
| A4 Agrónomo | Catastro frutícola, 13 Copernicus, suelo, canales, ARClim | Explorar + comprender |
| A5 SIG | Las 139 capas, tabla, filtros, exportación | Explorar |
| A6 Geólogo | Geomorfología, volcanes, sismos, remociones, yacimientos | Explorar |
| A7 Ambiental | Áreas protegidas, glaciares, humedales, relaves, derechos | Explorar + comprender |
| A8 Planificador | PRC, planes costeros, límites urbanos, riesgos | Explorar + comprender |
| A9 Energía | Potencial PV/CSP/eólico, líneas, subestaciones, ARClim | Explorar + comprender |
| A10 Riesgo | Volcanes, sismos, incendios, remociones, puntos críticos | Explorar + comprender |
| A11 Académico | Todas, series históricas, exportación, RAG | Explorar + comprender |
| A12 Ciencia de datos | Tools, catálogo, RAG, golden set, Demanda | Comprender + gobernar |
| B1 GORE | Agua, clima, agricultura, minería, energía, planificación, riesgos | Comprender + monitorear |
| B2 Municipio planificación | PRC, riesgos, agua/APR, clima, áreas protegidas | Comprender |
| B3 DOM | PRC, límites urbanos, riesgos, geomorfología | Explorar |
| B4 Servicio público | Dimensión de su mandato + contexto | Comprender + monitorear |
| B5 Emergencias | Riesgos, ARClim, estaciones, infraestructura | Comprender |
| B6 Políticas/cooperación | Indicadores de las 9 dimensiones, RAG | Comprender + monitorear |
| B7 Fiscalización | Descargas, PTAS, relaves, derechos, áreas protegidas | Explorar + comprender |
| C1 Productor | Catastro, suelo, canales, estaciones, ARClim, NDVI | Explorar + comprender |
| C2 Agroindustria | Catastro, embalaje, frío, puertos, ferrocarril, energía | Explorar |
| C3 Minera | Yacimientos, relaves, agua, energía, puertos, ferrocarril | Explorar + comprender |
| C4 Minero-ambiental | Relaves, glaciares, humedales, áreas protegidas, derechos | Explorar + comprender |
| C5 Desalinización | Desaladoras, acueductos, derechos, costa, energía, minería | Explorar + comprender |
| C6 Renovables | Potencial, líneas, subestaciones, restricciones, ARClim | Explorar + comprender |
| C7 Inversión/riesgo | Planificación, riesgos, agua, energía, minería | Explorar + comprender |
| D1 Comunidad/APR | APR, derechos, estaciones DGA, escasez, calidad | Comprender |
| D2 ONG | Derechos, descargas, relaves, áreas protegidas, incendios | Explorar + comprender |
| D3 Periodista | Mapas, chat, gráficos, series, RAG | Comprender |
| D4 Docente/estudiante | Todas, exportación, chat | Explorar + comprender |
| D5 Ciudadanía | Mapa, búsqueda, chat, turismo, riesgos | Comprender |
| E1 Data steward | Admin, taxonomía, snapshots, auditoría, Demanda | Gobernar |
| E2 GIS publicador | Worker de capas, PostGIS, tiles, ráster, taxonomía | Publicar |
| E3 Curador RAG | Manifest, PDFs, chunks, citas, evaluación | Publicar + gobernar |
| E4 Product owner | Demanda, golden set, métricas, roadmap | Gobernar |

### Anexo C · Glosario

- **Capa:** conjunto de elementos geográficos del mismo tipo; puede activarse,
  filtrarse, consultarse y exportarse.
- **Dimensión:** agrupación temática de capas (agua, clima, agricultura, etc.).
- **Grupo:** subconjunto de capas dentro de una dimensión.
- **WMS:** servicio de mapas de una fuente externa; se visualiza, pero no
  siempre tiene tabla de atributos ni exportación.
- **PostGIS:** base de datos geoespacial que alimenta capas y tiles.
- **MVT:** tiles vectoriales pregenerados que permiten visualizar capas grandes
  con buen rendimiento.
- **Tool:** función tipada que el chat puede invocar para consultar datos.
- **RAG:** recuperación de documentos para responder con pasajes y citas.
- **ARClim:** conjunto de índices y proyecciones climáticas del Ministerio del
  Medio Ambiente.
- **Copernicus:** programa europeo de observación de la Tierra; aporta índices
  satelitales Sentinel-2.
- **PRC:** Plan Regulador Comunal.
- **UPERM / UPROH:** usos permitidos y prohibidos de una zona del PRC.
- **APR:** Agua Potable Rural; hoy Servicios Sanitarios Rurales.
- **PTAS:** Planta de Tratamiento de Aguas Servidas.
- **Golden set:** conjunto de preguntas y respuestas esperadas para evaluar el
  chat.
- **Demanda:** cola de preguntas que el chat no pudo responder y que orienta el
  roadmap.

### Anexo D · Fuentes y archivos revisados

- `js/config/allTemasConfig.js`
- `js/config/agua.js`
- `js/config/clima.js`
- `js/config/agricultura.js`
- `js/config/mineria.js`
- `js/config/energia.js`
- `js/config/riesgos.js`
- `js/config/suelo.js`
- `js/config/planificacion.js`
- `js/config/otros.js`
- `js/config/wms_services.js`
- `js/config/copernicusLayer.js`
- `server/chat/tools/` (24 tools)
- `server/chat/capabilities/registry.js`
- `geodatos.html`
- `help.html`
- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/RETENTION.md`
- `docs/specs/50-demanda-no-satisfecha.md`
- `docs/help/demanda-no-satisfecha.md`

**Fecha de revisión:** 2026-11-27.
**Autor:** análisis asistido por IA para el equipo WOLL Atacama.
**Estado:** hipótesis de trabajo; actualizar después de la validación con
usuarios y expertos.

