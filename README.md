# Portafolio de Landing Pages

Landing pages para negocios (ficticios y reales en modo concepto), para mostrar y vender.

## Estructura

    CLAUDE.md          Reglas que Claude sigue en todo el proyecto (local, no se sube a Git)
    .claude/           Skills y agentes de Claude (local, no se sube a Git)
    plantillas/        Brief en blanco para cada negocio nuevo
    proyectos/
      <negocio>/
        LEEME.md       Cómo ver, configurar y publicar sus páginas
        brief.md       Datos y objetivo del negocio
        direccion.md   Dirección de diseño aprobada
        referencias/   Material original (no se sube a Git; solo su LEEME.md)
        sitio/         La landing terminada (se puede entregar o subir tal cual)
        propuestas/    Otras versiones de la landing, si las hay
        versiones/     Respaldos locales (no se suben a Git)
    portafolio/        Página que reunirá todas las landings

## Proyectos

- [Bambú Restaurante Bar](proyectos/bambu-restaurante/LEEME.md): página del bosque de bambú y dos propuestas en 3D.

## Ver una página

Las páginas con 3D necesitan un servidor local; no abren con doble clic. Desde esta carpeta:

    python -m http.server 8765 --bind 127.0.0.1 --directory proyectos/bambu-restaurante

y abre http://127.0.0.1:8765/sitio/ . El `LEEME.md` de cada proyecto da las demás direcciones.

## Flujo por negocio

1. **Crear**: `/nueva-landing <nombre>` prepara carpetas y brief.
2. **Reunir**: pones imágenes en `referencias/` y llenas `brief.md`.
3. **Analizar**: `/analizar-referencias <nombre>` genera `direccion.md` (colores, tipografía, secciones). La apruebas.
4. **Desarrollar**: se construye en `sitio/`.
5. **Revisar**: `/revisar-landing <nombre>` (móvil, velocidad, enlaces, datos).
6. **Portafolio**: captura y enlace en `portafolio/`.
