# Cómo colaborar

1. Abre un issue antes de un cambio grande.
2. Crea una rama desde `main`: `engine/...` o `extension/...`.
3. Ejecuta el formato, el lint y las pruebas de la parte que cambiaste. Los comandos están en la sección 8 de [AGENTS.md](AGENTS.md).
4. Abre un pull request pequeño, que resuelva una sola cosa. Otra persona lo revisa.

El código, los commits y los nombres van en inglés. La interfaz, los retos y la documentación van en español.

## Proponer un reto

Copia `cases/ficha-de-ada/` y cambia sus cuatro archivos:

| Archivo | Contenido |
|---|---|
| `case.toml` | Historia, pregunta, explicación y tres pistas |
| `broken.rs` | El código que no compila |
| `solution.rs` | Una solución correcta |
| `tests.rs` | Las pruebas que debe pasar la solución. El crate se llama `reto` |

Las reglas de los retos están en la sección 6 de [AGENTS.md](AGENTS.md). Escribe contenido original.

## Licencia

Al contribuir, aceptas que tu aporte se publique bajo MIT o Apache-2.0, a elección de quien lo use.
