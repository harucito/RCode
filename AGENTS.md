# RCode: aprende Rust resolviendo sus errores

Extensión open source para VSCodium que enseña Rust a partir de los errores del compilador. Cada lección es un **caso**: código que no compila. La persona predice qué va a fallar, ve el error dibujado sobre el código, lo arregla y vuelve a encontrarse ese error días después, hasta dominarlo.

**Todo es local.** Cada persona tiene en su computador los retos, su progreso, su rating y su propio asistente. No hay servidor, cuentas ni ranking en línea.

Dos personas construyen el proyecto en paralelo, cada una con su propio Claude.

## 1. Antes de empezar: ¿qué agente eres?

Si tu humano no te lo dijo, pregúntale. No lo supongas.

| | Agente A: Motor | Agente B: Extensión |
|---|---|---|
| Construye | CLI en Rust, casos, rating y lógica del asistente | Extensión de VSCodium y chat del asistente |
| Lenguaje | Rust | TypeScript |
| Carpetas propias | `engine/`, `cases/` | `extension/` |
| Prefijo de rama | `engine/` | `extension/` |
| Tareas | Sección 6 | Sección 7 |

Compartidas: `protocol/`, `.github/`, `docs/` y los archivos de la raíz. Un cambio ahí necesita la aprobación de las dos personas.

**No edites carpetas del otro agente.** Si necesitas algo de su lado, abre un issue con la etiqueta `para-motor` o `para-extension`.

## 2. Cómo funciona un caso

1. **Predecir.** Se muestra el código y se pregunta qué dirá el compilador. Todavía no se ve ningún error.
2. **Ver.** Se compila de verdad y se explica el error sobre las líneas afectadas.
3. **Arreglar.** La persona edita el archivo. Al guardar, se vuelve a comprobar.
4. **Repasar.** El caso vuelve a los 1, 3, 7 y 14 días. Si la persona falla la predicción o pide la solución, regresa a 1 día.

Al cerrar un módulo hay un **miniproyecto** que la persona sube a su propio GitHub.

### Rating y dificultad

Inspirado en Codeforces, pero local y sin premiar la velocidad.

- Hay un rating por concepto: `ownership`, `borrowing`, `lifetimes` y `types`. Todos empiezan en 800.
- Cada caso tiene una dificultad entre 800 y 1600.
- Resultado del intento, de 0 a 1: 0,4 por acertar la predicción más 0,6 por resolverlo, menos 0,1 por cada pista o consulta al asistente (0,3 como máximo). Pedir la solución da 0.
- Resultado esperado: `1 / (1 + 10^((dificultad - rating) / 400))`.
- Rating nuevo: `rating + K * (resultado - esperado)`, con `K = 32` la primera vez y `K = 16` en los repasos. Se calcula una sola vez, al cerrar el intento.
- `next` propone primero los repasos pendientes. Después, en el concepto con menor rating, el caso sin resolver con la dificultad más cercana a `rating + 100`.

### El asistente

Acompaña a la persona mientras resuelve un caso. Tiene dos modos con la misma interfaz:

| Modo | Cómo responde | Requisitos |
|---|---|---|
| `rules` (por defecto) | Con las explicaciones y pistas escritas en el caso | Ninguno |
| `model` (opcional) | Con un modelo de IA que corre en el mismo computador, mediante Ollama | Ollama y un modelo descargado |

- **Guía, no resuelve.** Hace preguntas y señala dónde mirar. No entrega el código corregido.
- **El compilador decide.** El asistente nunca declara un caso resuelto; eso solo lo dice `check`.
- **No está disponible antes de la predicción**, para no revelar el error.
- El modelo recibe el código actual, los diagnósticos reales y las pistas ya vistas. Nunca recibe `solution.rs`.
- Solo devuelve texto: no ejecuta comandos ni edita archivos.
- El motor solo se conecta a la dirección local (`127.0.0.1` o `localhost`). No ofrezcas modelos en la nube, aunque Ollama los liste.
- Si el modelo no responde, vuelve a `rules` y lo indica en `source`.
- La interfaz avisa de que un modelo local puede equivocarse.

## 3. Arquitectura

```text
extension/ (TypeScript)  --ejecuta-->  rcode (binario Rust)  --ejecuta-->  cargo
      ^                                     |
      +------------ JSON por stdout --------+--opcional-->  modelo local (Ollama)
```

- La extensión no analiza Rust ni guarda progreso: solo presenta.
- El motor no sabe nada del editor: también debe servir desde una terminal.
- Es una extensión, **no un fork** de VSCodium.
- Una vez instalado, todo funciona sin internet, sin cuentas y sin telemetría.

```text
AGENTS.md  README.md  CONTRIBUTING.md  LICENSE-MIT  LICENSE-APACHE
engine/              crate del binario `rcode`
cases/<id>/          case.toml  broken.rs  solution.rs  tests.rs
protocol/fixtures/   un JSON de ejemplo por cada respuesta
extension/           package.json  src/  media/
.github/workflows/   engine.yml  extension.yml
```

## 4. Contrato entre los dos agentes (protocolo v1)

Es lo que permite trabajar en paralelo. Los JSON de `protocol/fixtures/` son la referencia: A prueba que su salida tenga esa forma y B desarrolla contra ellos hasta que el motor exista.

**Reglas**

- Cada comando imprime **un solo objeto JSON** en stdout. Los logs van a stderr.
- Código de salida `0`: el comando funcionó, aunque el código de la persona no compile. Distinto de `0`: falló la herramienta, y el JSON es `{"protocol":1,"error":{"kind":"...","message":"..."}}`.
- `error.kind`: `cargo_not_found`, `case_not_found`, `prediction_required`, `workspace_invalid`, `timeout` o `internal`.
- Líneas y columnas empiezan en 1, como en rustc. Las columnas cuentan caracteres Unicode. B las convierte al formato del editor, que empieza en 0 y cuenta unidades UTF-16.
- Añadir un campo opcional es compatible. Quitar o renombrar uno exige subir `protocol`.

| Comando | Devuelve |
|---|---|
| `rcode list` | Todos los casos, con estado y si toca repasarlos |
| `rcode next` | `{"protocol":1,"case_id":"..."}`, o `null` si no queda nada |
| `rcode show <id>` | Historia, código y pregunta, sin revelar la respuesta |
| `rcode predict <id> --option <opción>` | Si acertó, y por qué |
| `rcode start <id> --dir <ruta>` | Crea el proyecto y devuelve la ruta del archivo a editar |
| `rcode check <id> --dir <ruta>` | Diagnósticos, pruebas y si quedó resuelto |
| `rcode hint <id> --level <1-3>` | Una pista, de la más vaga a la más directa |
| `rcode ask <id> --dir <ruta>` | Respuesta del asistente. Lee la conversación por stdin |
| `rcode solution <id>` | La solución explicada. Cierra el intento con resultado 0 |
| `rcode profile` | Rating por concepto, casos resueltos y repasos pendientes |

`start` nunca sobrescribe trabajo existente, salvo con `--reset`.

Respuesta de `show`:

```json
{
  "protocol": 1,
  "case_id": "ficha-de-ada",
  "title": "La ficha de Ada",
  "concept": "ownership",
  "difficulty": 800,
  "story": "Ada quiere una ficha con su nombre y cuántas letras tiene.",
  "code": "fn contar(nombre: String) -> usize { ... }",
  "question": {
    "text": "¿Qué línea va a rechazar el compilador?",
    "options": [
      { "id": "a", "text": "La 7, al llamar a contar" },
      { "id": "b", "text": "La 8, al usar nombre otra vez" },
      { "id": "c", "text": "Ninguna, compila bien" }
    ]
  }
}
```

`show` y `list` no incluyen el código de error de un caso sin predecir, y el `id`, el título y la historia tampoco lo insinúan. `predict` ya lo devuelve en `error_code`.

Respuesta de `check` cuando no compila:

```json
{
  "protocol": 1,
  "case_id": "ficha-de-ada",
  "compiles": false,
  "solved": false,
  "diagnostics": [
    {
      "level": "error",
      "code": "E0382",
      "message": "borrow of moved value: `nombre`",
      "spans": [
        { "file": "src/lib.rs", "line_start": 7, "column_start": 25, "line_end": 7, "column_end": 31, "is_primary": false, "label": "value moved here" },
        { "file": "src/lib.rs", "line_start": 8, "column_start": 15, "line_end": 8, "column_end": 21, "is_primary": true, "label": "value borrowed here after move" }
      ],
      "explanation": "El valor pasó a contar en la línea 7 y ya no está disponible en la 8."
    }
  ],
  "tests": null
}
```

Si compila, `tests` es `{"passed": 1, "failed": 0}`. `solved` es `true` solo si compila y pasan todas las pruebas. `code` y `explanation` pueden ser `null`.

Entrada de `ask`, por stdin:

```json
{ "messages": [{ "role": "user", "content": "¿Por qué no puedo usar nombre en la línea 8?" }] }
```

Respuesta de `ask`:

```json
{
  "protocol": 1,
  "case_id": "ficha-de-ada",
  "source": "rules",
  "reply": "Mira la firma de contar: ¿recibe el nombre prestado o se lo queda?"
}
```

Respuesta de `profile`:

```json
{
  "protocol": 1,
  "ratings": { "ownership": 816, "borrowing": 800, "lifetimes": 800, "types": 800 },
  "solved": 1,
  "due_today": 0
}
```

## 5. Fase 0: base común (antes de separarse)

La hace **A** en un único PR y la revisa **B**:

- [ ] Estructura de carpetas, licencias, README y CONTRIBUTING iniciales.
- [ ] Un fixture por comando, uno de error y uno de `check` resuelto.
- [ ] Workflows de CI para `engine/` y `extension/`.

Al fusionarlo, los dos trabajan a la vez.

## 6. Agente A: Motor

1. **Lectura:** `list` y `show` desde `cases/`.
2. **Ejecución:** `start` y `check`. Usa `cargo check --message-format=json`, conserva los mensajes con `reason == "compiler-message"` y, si compila, ejecuta las pruebas. Aplica un límite de tiempo.
3. **Aprendizaje:** `predict`, `hint`, `solution`, `next` y `profile`, con el rating de la sección 2. El progreso se guarda en la carpeta de datos del usuario, nunca en el repo.
4. **Asistente:** `ask` en modo `rules`. En la v0.2, el modo `model` con `POST http://localhost:11434/api/chat` y `"stream": false`.
5. **Validador:** `rcode validate`, solo para CI. Comprueba que cada `broken.rs` falle con el código de `case.toml` y que cada `solution.rs` pase `tests.rs`. Rechaza los casos que incumplan las reglas de abajo.
6. **Contenido:** 10 casos para la v0.1:

| Concepto | Códigos |
|---|---|
| `ownership` | E0382, E0505, E0507 |
| `borrowing` | E0499, E0502, E0596 |
| `lifetimes` | E0106, E0597 |
| `types` | E0308, E0277 |

Caso de referencia, `broken.rs` (comprobado con rustc 1.100.1; da E0382):

```rust
fn contar(nombre: String) -> usize {
    nombre.chars().count()
}

pub fn ficha() -> String {
    let nombre = String::from("Ada");
    let letras = contar(nombre);
    format!("{nombre} tiene {letras} letras")
}
```

**Reglas de los casos**

- Un caso enseña un solo error, en menos de 30 líneas, con una historia concreta.
- Sin dependencias externas, `build.rs`, macros procedurales, `unsafe`, red, archivos ni procesos: se ejecutan en el computador de otra persona.
- Todo caso trae dificultad, explicación y tres pistas. Los de la comunidad entran por PR, y una persona los lee antes de fusionarlos.
- Redacta contenido original. No copies ejercicios de Rustlings ni de otros cursos.

## 7. Agente B: Extensión

1. **Esqueleto:** extensión que lista los casos en la barra lateral desde los fixtures.
2. **Cliente:** módulo único que ejecuta `rcode` y valida el JSON. Tiene un modo `mock` que lee fixtures.
3. **Predecir:** panel con la historia, el código en solo lectura y las opciones.
4. **Ver y arreglar:** abre el archivo, resalta los `spans` y muestra la explicación junto a la línea. Comprueba al guardar.
5. **Asistente:** chat dentro del mismo panel del caso, activo después de la predicción. Indica si responde con `rules` o con `model`. La conversación no se guarda al cerrar.
6. **Progreso:** rating por concepto, casos resueltos y repasos de hoy.
7. **Primer uso:** si falta `cargo` u `rcode`, explica cómo instalarlo.

**Reglas de la interfaz**

- **No abras el archivo del caso antes de la predicción.** rust-analyzer mostraría el error y arruinaría el ejercicio.
- Mantén la limpieza de VSCodium: una sola vista en la barra lateral y un panel, sin notificaciones innecesarias.
- Usa los colores del tema (`--vscode-*`). Todo debe funcionar con teclado, y ningún estado depende solo del color.
- Usa solo la API pública de VS Code, sin dependencias del Marketplace de Microsoft.
- Ejecuta el binario con una lista de argumentos, nunca con una cadena de shell. No lo ejecutes en espacios de trabajo sin confianza.
- Muestra las respuestas del asistente como texto, nunca como HTML sin sanear.
- El webview lleva una Content Security Policy estricta y no carga recursos remotos.

## 8. Comandos

| | Motor (`engine/`) | Extensión (`extension/`) |
|---|---|---|
| Formato | `cargo fmt --check` | `npm run format:check` |
| Lint | `cargo clippy --all-targets -- -D warnings` | `npm run lint` |
| Pruebas | `cargo test` | `npm test` |
| Compilar | `cargo build` | `npm run build` |

B define esos scripts en `package.json`. Ejecuta los de tu lado antes de cada PR.

## 9. GitHub

- `main` siempre funciona y está protegida: solo se entra por PR, con CI en verde.
- Una rama por tarea: `engine/comando-check`, `extension/panel-prediccion`.
- Cada PR lo revisa la otra persona. Que sea pequeño y resuelva una sola cosa.
- Commits con Conventional Commits: `feat(engine): add check command`.
- Código, commits y nombres en inglés. Interfaz, casos y documentación en español.
- Los cambios al protocolo van en un PR propio con la etiqueta `contrato`, que actualiza la sección 4 y los fixtures a la vez.

Al empezar cada sesión: actualiza `main`, revisa los issues y PR abiertos y crea tu rama. Al terminar, deja en el PR qué se hizo, qué falta y qué bloquea al otro agente.

**Pide permiso a tu humano antes de** fusionar un PR, publicar una versión, cambiar ajustes del repo, borrar ramas o añadir una dependencia. No hagas push directo a `main` ni force push a ramas compartidas. Nunca subas tokens ni claves.

## 10. Cuándo está lista una tarea

- [ ] Formato, lint y pruebas pasan, y hay pruebas para lo nuevo.
- [ ] La salida del motor coincide con los fixtures.
- [ ] Solo se tocaron carpetas propias, o el PR explica por qué no.
- [ ] Si cambia lo que ve la persona, el PR incluye una captura.

## 11. Entregas

- **v0.1:** los 10 casos, el flujo completo, rating por concepto, asistente en modo `rules` y un `.vsix` descargable en GitHub Releases.
- **v0.2:** asistente con modelo local, publicación en Open VSX (el catálogo que usa VSCodium), casos de la comunidad y ronda semanal de 5 casos que se descarga desde GitHub.
- **v0.3:** primer miniproyecto, "Mis errores" (convertir un error del proyecto propio en un caso) y duelo entre amigos comparando un archivo de resultados.

Fuera de alcance: cuentas, servidor, ranking en línea, concursos en vivo, app móvil e IA en la nube.

## 12. Licencia

Doble licencia **MIT o Apache-2.0**, a elección de quien lo use. Toda contribución se acepta bajo esos términos.
