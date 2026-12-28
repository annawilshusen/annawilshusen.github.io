# Anna Wilshusen Gaska · Personal archive

## Publicar esta versión

El ZIP contiene la raíz del sitio. Descomprímelo y copia el contenido dentro de la carpeta de tu repositorio. Conserva la carpeta oculta .git de tu copia local. index.html debe quedar en la raíz, sin otra carpeta por encima. Revisa el enlace de correo en room.js antes de publicar.

Para que GitHub Pages descubra las carpetas nuevas utiliza Settings → Pages → Deploy from a branch → main → / (root), con Jekyll habilitado. No añadas un archivo .nojekyll. No hace falta instalar nada para publicar. La primera vez sube todo el contenido con GitHub Desktop. Después puedes subir solo una carpeta por entrada.

## Publicar un escrito

1. Crea una carpeta con un identificador nuevo, por ejemplo W-005.
2. Dentro, guarda un archivo de texto plano UTF-8 llamado entry.txt. En TextEdit elige Formato → Convertir en texto sin formato.
3. Para un escrito de física, sube W-005 a entries/writings/physics/ y guarda el cambio. Si tienes un PDF, ponlo en W-005 junto al TXT.

Ejemplo de entry.txt

    Where does a rainbow end?
    A question about angles and the position of the observer.

    This is the first paragraph of my essay.

    This is another paragraph.

La primera línea será el título. La segunda será el resumen. El resto será el texto de la página. Admite saltos de línea. Si solo quieres enlazar un PDF, bastan las dos primeras líneas. No uses HTML ni comillas especiales para delimitar el texto.

## Dónde subir cada carpeta

| Sección | Ruta | Siguiente ID sugerido |
|---|---|---|
| Física | entries/writings/physics/ | W-005 |
| Filosofía | entries/writings/philosophy/ | W-006 |
| Otros escritos | entries/writings/random/ | W-007 |
| Maths | entries/maths/ | M-001 |
| Piano | entries/piano/ | P-002 |
| The Art of Noticing | entries/noticing/ | O-002 |
| Projects | entries/projects/ | X-003 |
| CV | entries/cv/ | CV.pdf |

Usa un ID único por sección, con letras sin acentos, números y guiones. Los tres tipos de Writings comparten numeración. No cambies el ID si quieres conservar el enlace. El nombre aleatorio del filtro cambia al recargar la web. Su carpeta siempre se llama random.

En GitHub puedes abrir la ruta de destino, pulsar Add file → Upload files y arrastrar la carpeta entera. Si no aparece la ruta porque GitHub omitió una carpeta vacía, créala desde la raíz con Add file → Create new file y escribe la ruta completa, por ejemplo entries/maths/M-001/entry.txt.

Para una simulación, añade index.html junto a entry.txt. Guarda sus recursos con rutas relativas. También se enlazan automáticamente los archivos PDF, HTML, ZIP, CSV, IPYNB, MP3 y MP4 del mismo nivel. Todo el material publicado será público.

## Mantenimiento

- archive.js conserva las diez entradas anteriores. Puedes seguir editándolas allí.
- index.html contiene la estructura y el expediente de M.
- room.js controla la portada, las secciones, los filtros, el correo, LinkedIn y la escritura.
- room.css controla el aspecto. style.css sigue dando formato a las páginas antiguas.
- flight.js controla el cohete. La velocidad se expresa en píxeles por segundo.
- catalog.json es una plantilla de Jekyll. folders.js lee la lista generada al publicar. No edites la lista a mano.

Abrir index.html con doble clic permite probar la interfaz y las diez entradas originales. Las carpetas nuevas requieren el sitio generado por Jekyll. Para comprobar la publicación, abre /catalog.json en tu dominio después de que termine el despliegue. Deben aparecer las rutas de los archivos, sin etiquetas de Liquid. Si una entrada no aparece, comprueba el nombre entry.txt y que su ID no esté repetido.

## Currículum y escritos

La página #cv solo enlaza a entries/cv/CV.pdf. Reemplaza el archivo con el mismo nombre para actualizar el currículum. Revisa que la versión sea pública antes de publicar.

En Writings, la segunda línea de entry.txt solo se ve en la lista. Deja en blanco el resto para mostrar solo el título y el enlace inferior. Cuando quieras publicar el artículo en la web, escribe a partir de la tercera línea. Para escritos anteriores de archive.js, añade el campo webText al objeto correspondiente.

W-001 muestra su resumen corto también dentro de la página del artículo.
