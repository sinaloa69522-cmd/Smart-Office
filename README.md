# Smart Office

Suite de oficina en español que funciona en el navegador.

- **Documentos**: texto con estilos, tablas, imágenes y plantillas. Abre y guarda `.docx`.
- **Hojas de cálculo**: fórmulas en español o inglés, gráficos, filtros y formato condicional. Abre y guarda `.xlsx` y `.csv`.
- **Presentaciones**: temas, formas, gráficos, transiciones y modo de presentación. Abre y guarda `.pptx`.
- **Notas**: cuadernos con secciones y páginas.
- **PDF**: visor con búsqueda, copia de texto, impresión y conversión a documento editable.
- **Agenda**: calendario, tareas y contactos.

Todo se puede descargar también en PDF, excepto la agenda, que se descarga en `.ics` y `.csv`.

## Cómo abrirla

No necesita instalación ni compilación. Sirve la carpeta con cualquier servidor web, por ejemplo:

```
npx serve .
```

y abre la dirección que aparece. También funciona en GitHub Pages.

La app publicada está en https://sinaloa69522-cmd.github.io/Smart-Office/. El botón **Instalar app** la agrega al equipo o al celular, y después de la primera visita también abre sin internet.

## Dónde se guardan los archivos

En el navegador de cada persona (IndexedDB). Fuera de claude.ai no hay copia en la nube, así que conviene usar el botón **Respaldo**.

En Chrome y Edge de escritorio, **Archivo, Guardar como** también crea un archivo en la carpeta que elijas, y desde entonces **Guardar** lo actualiza. Las versiones anteriores se guardan solo en ese navegador.

## Código

| Archivo | Contenido |
| --- | --- |
| `js/core.js` | Guardado, ventanas y marco de los editores |
| `js/rich.js` | Editor de texto compartido |
| `js/docs.js`, `js/sheets.js`, `js/slides.js`, `js/notes.js`, `js/agenda.js` | Cada aplicación |
| `js/pdf.js` | Visor de PDF |
| `js/docs-mas.js`, `js/sheets-mas.js`, `js/slides-mas.js` | Herramientas avanzadas de cada aplicación |
| `js/formula.js` | Motor de fórmulas |
| `js/charts.js` | Gráficos |
| `js/io.js` | Abrir y guardar archivos de Office y PDF |
| `js/file.js` | Menú Archivo: guardar, versiones, imprimir y compartir |
| `js/install.js`, `sw.js`, `manifest.webmanifest`, `iconos/` | Instalación y uso sin internet |
| `js/lib/` | Bibliotecas de terceros |

## Lo que falta

Correo, edición simultánea, macros, bases de datos, ecuaciones, columnas de periódico y complementos. Al guardar en formatos de Office no se incluyen los gráficos ni los minigráficos de una hoja, el formato condicional, la marca de agua de un documento ni las animaciones de una presentación.

## Bibliotecas de terceros

DOMPurify 3.5.0, JSZip 3.10.1, xlsx-js-style 1.2.0, docx 9.5.1, mammoth 1.9.1, PptxGenJS 3.12.0, pdfmake 0.2.20, html-to-pdfmake 2.5.28, PDF.js 4.10.38 (Apache 2.0), iconos Lucide 0.460.0 y tipografías Liberation (SIL OFL 1.1). Sus licencias están en `licencias/`.
