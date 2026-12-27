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
        sitio/         La landing en React (`npm run build` deja lista para subir sitio/dist/)
        propuestas/    Otras versiones de la landing, si las hay
        comun/         Datos, menú y piezas que comparten sus páginas
        menu/          Menú impreso (PDF e imágenes)
        versiones/     Respaldos locales (no se suben a Git)
    portafolio/        Página que reunirá todas las landings

## Cómo usar las páginas

Están hechas con React y Vite. Necesitas [Node.js](https://nodejs.org) 22.12 o más nuevo.

### 1. Instalar (solo la primera vez)

Si aún no tienes el proyecto en esa computadora:

```
git clone https://github.com/AlanRA6/LandingPages-Porrtafolios.git
cd LandingPages-Porrtafolios
```

Luego, desde la carpeta principal:

```
cd proyectos/bambu-restaurante
npm install
```

Todo se instala dentro del proyecto, en `node_modules/`. No hace falta un entorno virtual.

### 2. Ver una página

Desde `proyectos/bambu-restaurante`, corre el comando de la que quieras y abre su dirección:

| Página | Comando | Dirección |
|---|---|---|
| Bosque de bambú (principal) | `npm run dev` | http://localhost:5173 |
| Molcajete en 3D | `npm run dev:molcajete` | http://localhost:5174 |
| Copa en 3D | `npm run dev:copa` | http://localhost:5175 |
| Sobremesa (elegante, con animación del logo) | `npm run dev:sobremesa` | http://localhost:5176 |

Los cambios se ven al guardar. Para apagar, Ctrl+C. Para ver varias a la vez, abre una terminal por página.

### 3. Cambiar datos

En `proyectos/bambu-restaurante/comun/`, y vale para las cuatro páginas:

- `config.js`: WhatsApp, teléfonos, horarios y temporada.
- `menu.json`: platillos y precios.

### 4. Publicar

```
npm run build
```

Sube a tu hosting solo el contenido de la carpeta `dist/` de la página elegida, por ejemplo `propuestas/sobremesa/dist/`. Antes, quita la línea `noindex` de su `index.html` para que aparezca en Google.

La guía completa está en el [LEEME de Bambú](proyectos/bambu-restaurante/LEEME.md).

### Si algo falla

- **"vite" no se reconoce, o falta un módulo:** corre `npm install` en `proyectos/bambu-restaurante`.
- **"Missing script":** estás en otra carpeta. Entra a `proyectos/bambu-restaurante`.
- **La dirección no abre:** usa la que muestra la terminal. Si el puerto está ocupado, Vite elige otro.
- **Al abrir `index.html` con doble clic sale en blanco:** es normal. Usa los comandos de arriba.

## Flujo por negocio

1. **Crear**: `/nueva-landing <nombre>` prepara carpetas y brief.
2. **Reunir**: pones imágenes en `referencias/` y llenas `brief.md`.
3. **Analizar**: `/analizar-referencias <nombre>` genera `direccion.md` (colores, tipografía, secciones). La apruebas.
4. **Desarrollar**: se construye en `sitio/`.
5. **Revisar**: `/revisar-landing <nombre>` (móvil, velocidad, enlaces, datos).
6. **Portafolio**: captura y enlace en `portafolio/`.
