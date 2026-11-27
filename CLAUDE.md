# ModaFlow

Antes de escribir, modificar o revisar código en este repositorio, cargar la skill `arquitectura-senior` (`.claude/skills/arquitectura-senior/SKILL.md`). Sus reglas son obligatorias:

- **CONFIG declara, LIB decide, SERVICES comunica, COMPONENTS muestra, PAGES compone, AUTH protege.**
- Dependencias solo `config → lib → services → components/pages`.
- Páginas de hasta 80 líneas; el resto, de hasta 200. Si se pasa, se divide.
- TypeScript estricto, sin `any` y con tipos centralizados.
- No agregar comentarios generados por IA.
- Si una implementación rompe una regla: detenerse, explicar el conflicto y proponer una alternativa.
- Al cerrar cambios grandes, entregar `git add .` y `git commit -m "<mensaje corto>"`.
