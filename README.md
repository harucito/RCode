# RCode

Aprende Rust resolviendo sus errores, dentro de VSCodium.

Cada reto es un caso con código que no compila:

1. **Predices** qué va a decir el compilador.
2. **Ves** el error explicado sobre el código.
3. **Lo arreglas** y el compilador comprueba tu solución.
4. **Lo repasas** días después, hasta dominarlo.

Todo funciona en tu computador: sin cuentas, sin servidor y sin telemetría.

## Estado

En construcción. Por ahora el repositorio contiene la base del proyecto: el primer reto, el contrato entre el motor y la extensión, y las pruebas automáticas. **Todavía no hay una versión para instalar.** El plan está en la sección 11 de [AGENTS.md](AGENTS.md).

## Estructura

| Carpeta | Contenido |
|---|---|
| `engine/` | Motor en Rust: comprueba el código, guarda el progreso y guía a la persona |
| `extension/` | Extensión de VSCodium en TypeScript |
| `cases/` | Los retos |
| `protocol/` | Ejemplos de los mensajes entre el motor y la extensión |

## Desarrollo

Necesitas [Rust](https://rustup.rs) y Node.js 22.

```sh
cd engine && cargo test
```

```sh
cd extension && npm ci && npm test
```

Para colaborar, lee [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

Puedes usar RCode bajo la licencia [MIT](LICENSE-MIT) o la [Apache-2.0](LICENSE-APACHE), la que prefieras.
