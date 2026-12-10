<p align="center"><img src="tqidrlabs-logo.png" width="96" alt="TQIDr Labs"></p>

# TQIDr Labs Reaction Inviter

[English](README.md) | [Français](README.fr.md) | **Español**

Extensión de Chrome que invita, desde una Página de Facebook que administras, a las personas que reaccionaron a tus publicaciones a que den «Me gusta» a la Página. Recorre las publicaciones, abre la ventana de reacciones y hace clic en «Invitar» por cada persona que aún no ha sido invitada.

<p align="center">
  <img src="panneau-es.png" width="420" alt="Ventana de configuración de la extensión" valign="top">
  <img src="popup-es.png" width="300" alt="Cuadro de seguimiento que aparece abajo a la derecha en Facebook" valign="top">
</p>

> **Proyecto independiente.** Esta extensión no está afiliada, aprobada ni patrocinada por Meta o Facebook. «Facebook» es una marca de Meta Platforms, Inc., citada aquí solo para describir la función.

## Novedades de la versión 3: las dos interfaces de Facebook

A principios de diciembre de 2026, Facebook implantó una nueva interfaz para las Páginas. La barra que mostraba quién había reaccionado desapareció del feed de publicaciones. Las versiones 2.x ya no encontraban la lista de reacciones y el recorrido se quedaba bloqueado.

**La versión 3 resuelve este bloqueo.** Para cada publicación, la extensión abre su página de estadísticas, donde la lista de reacciones sigue disponible. Llega a ella por el contador de visualizaciones de la publicación o por el botón de estadísticas y anuncios, según lo que muestre Facebook. Después procesa la lista, vuelve al feed y pasa a la publicación siguiente.

**Las Páginas que aún tienen la interfaz anterior siguen funcionando.** Siguen el mismo camino por las estadísticas. Para una publicación de la que Facebook no ofrece estadísticas, como algunos Reels compartidos, la extensión abre las reacciones directamente desde el feed, como hacían las versiones anteriores.

La extensión no necesita saber qué interfaz muestra tu Página. Los dos casos se han probado en condiciones reales en varias Páginas.

**Una visualización más completa.**

- **Panel de seguimiento en Facebook:**
  - la versión en uso aparece en el encabezado;
  - una barra muestra las invitaciones enviadas respecto al máximo elegido;
  - el recuadro «Publicaciones» indica en qué punto va el recorrido (por ejemplo 26 / 27, en curso) y cuántas publicaciones has omitido;
  - el recuadro «Reacciones» indica el avance de la publicación en curso (reacciones analizadas sobre el total que anuncia Facebook) y el acumulado de la sesión;
  - el botón «Omitir esta publicación» abandona la publicación en curso y pasa a la siguiente;
  - la sección plegable «Detalles» reúne las publicaciones sin reacciones, las anomalías (su número aparece también en el título de la sección), las encuestas omitidas por seguridad y la lista de publicaciones omitidas, con su enlace;
  - el botón «Informe» descarga un diagnóstico anónimo de la sesión, que se conserva incluso tras recargar la página.
- **Ventana de la extensión:**
  - 8 banderas de idioma, en dos filas;
  - explicaciones reescritas para cada modo;
  - las estadísticas detalladas, en una sección «Detalles» plegada por defecto.

## Advertencia importante

- Facebook puede limitar o suspender una cuenta que envía muchas invitaciones, y sus condiciones de uso regulan las automatizaciones. **La usas bajo tu propio riesgo**, con moderación. El autor no se hace responsable de las consecuencias.
- Objetivo razonable: **100 invitaciones al día** (límite por defecto). Los días de mucha actividad, 100 ya cubre a mucha gente; los días tranquilos, la extensión vuelve hacia publicaciones más antiguas.
- Detente ante cualquier mensaje de restricción de Facebook.
- La extensión no intenta imitar un comportamiento humano ni evadir detecciones: actúa sobre la página visible, a la vista, con un retraso ajustable.

## Funcionamiento

- Dos modos: **Una publicación** o **Toda la Página** (recorrido automático del feed).
- Interfaz en **8 idiomas** (español, inglés, francés, italiano, alemán, portugués, ruso, árabe): banderas en la parte superior de la ventana emergente (por defecto, el idioma de Chrome).
- Detección automática, sin calibración.
- Cada inicio vuelve a comprobar las publicaciones sin memorizar nada: pueden haber llegado nuevas reacciones. Las personas ya invitadas se omiten.
- **Elegir la publicación de partida:** en el modo «Toda la Página», abre primero la ventana de reacciones de la publicación por la que quieres empezar y luego inicia el recorrido desde la ventana emergente. La extensión cierra la ventana, procesa esa publicación y continúa con las siguientes. Sin ninguna ventana abierta, el recorrido empieza en la primera publicación cargada en la página.
- Seguridad: no se envía ningún clic mientras la ventana no se reconozca como una auténtica ventana de reacciones; solo se pulsan los botones «Invitar» de esa ventana.
- Pausa, parada, límite ajustable, contadores y panel de seguimiento en la página.

## Instalación (modo desarrollador)

1. Descarga el zip de la última versión en la pestaña **Releases** (columna derecha) y descomprímelo.
2. Abre `chrome://extensions` y activa el **modo desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
4. Abre tu Página de Facebook (con Facebook en uno de estos 8 idiomas), pulsa el icono de la extensión e inicia.

Si tenías instalada una versión anterior, desactívala primero para evitar dos instancias.

## Privacidad

No se envía ningún dato por Internet y no se memoriza ninguna publicación ni ningún nombre. Solo se guardan en Chrome ajustes locales (retraso, límite, idioma elegido).

## Soporte y diagnóstico

Si hay un problema, abre la ventana emergente, pulsa **«Copiar el diagnóstico de la sesión»** (disponible incluso sin error) y pega el resultado en una *issue*. El informe contiene contadores, información técnica (versión de Chrome, idioma, tamaño de ventana) y estructuras de página anonimizadas, sin nombres, perfiles ni textos de publicaciones. Revísalo antes de publicarlo.

## Limitaciones conocidas

- Probada en condiciones reales en Facebook en **español**, **inglés**, **francés**, **italiano**, **alemán**, **portugués**, **ruso** y **árabe**, con una invitación enviada y confirmada en cada idioma. Los demás idiomas de Facebook no son compatibles (la detección se basa en etiquetas concretas). Facebook cambia a menudo su página: una actualización puede romper la detección (el diagnóstico ayuda a corregirlo).
- Ventana de categoría única sin pestañas: prevista, pero poco comprobada en condiciones reales.

## Historial

[CHANGELOG.md](CHANGELOG.md) (en francés)

## Licencia

[MIT](LICENSE) — © 2026 TQIDr Labs. El logotipo y el nombre TQIDr Labs siguen siendo propiedad de su autor.
