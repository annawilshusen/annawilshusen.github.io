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
| Piano | entries/piano/ | P-003 |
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

## Piano en el iPad

P-001 se abre en score.html. Se usan cinco páginas de alta resolución obtenidas del PDF original de Debussy, con los márgenes blancos ajustados. Conserva el PDF en files/scores/doctor-gradus.pdf. Si cambias esta obra, también debes cambiar las páginas preparadas en reader/ o darle otro ID.

Para añadir otra partitura, crea entries/piano/P-003/ con entry.txt y un PDF. No hace falta generar páginas. El visor usa PDF.js para las partituras nuevas. La licencia de PDF.js está en reader/LICENSE.txt.

- Toca el centro para mostrar u ocultar el menú. Toca los bordes para retroceder o avanzar una hoja.
- Auto se adapta a la orientación. Single conserva una columna continua incluso en horizontal. Double muestra dos páginas. Puedes detener el desplazamiento en cualquier punto. El lector recuerda la posición en el navegador.
- Full screen solicita pantalla completa. Si Safari no lo permite, abre la partitura y usa Compartir → Añadir a pantalla de inicio. Abre el icono creado.
- Wink es experimental. Requiere HTTPS, conexión y permiso para la cámara frontal. El navegador descarga MediaPipe Face Landmarker de jsDelivr y Google. El código analiza los fotogramas localmente y no los guarda ni los envía. Deja ambos ojos abiertos y después cierra uno durante medio segundo y vuelve a abrirlo para avanzar una página. Stop camera desactiva la cámara. También se apaga al ocultar o abandonar la página.

Las fichas de archivo ya no muestran tablas de metadatos. El texto breve aparece bajo el título, seguido de los enlaces. Los textos largos aparecen después. Puedes seguir utilizando la segunda línea de entry.txt como resumen.

## Fechas y partituras
Las entradas originales indican únicamente el año 2026. Para una carpeta nueva puedes escribir una fecha ISO en la primera línea de entry.txt, antes del título. Ejemplo

    2027-01-19
    My title
    A short introduction.

    Full text.

Si omites la fecha se consulta la fecha del primer commit de ese archivo en el repositorio público annawilshusen/annawilshusen.github.io. Se muestra en horario de Barcelona y se guarda en el navegador. Si GitHub limita las consultas o cambias la ruta, utiliza la fecha manual para garantizar que se conserva el día correcto.

P-001 corresponde a Debussy y P-002 a Gillock. Las páginas preparadas para Gillock son reader/gillock-1.png a reader/gillock-4.png. Mantén los PDF originales. El siguiente identificador libre es P-003.
