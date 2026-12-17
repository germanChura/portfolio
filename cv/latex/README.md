# CV en LaTeX

Fuentes LaTeX del CV de German Oliver Chura Condori.

## Archivos

- `german-chura-cv-es.tex` — CV en español, con estilos incluidos
- `german-chura-cv-en.tex` — CV en inglés, con estilos incluidos
- `german-chura-cv-react-native-es.tex` — CV en español enfocado en **React Native** (con galería de capturas opcional)

Cada archivo es autocontenido: no necesita archivos `.sty` externos.

## Capturas para el CV de React Native

El CV incluye al final la sección **EVIDENCIAS DE LA APP · PERDIDO (REACT NATIVE)** con las capturas `perdido-01.jpeg` … `perdido-07.jpeg` en `cv/latex/img/`, copiadas de las imágenes originales `WhatsApp Image ...` de `public/perdido-photos/`. Ver `img/LEEME.txt`.

## Compilar

Con TeX Live o MiKTeX (desde `cv/latex/`):

```bash
pdflatex german-chura-cv-es.tex
pdflatex german-chura-cv-en.tex
pdflatex german-chura-cv-react-native-es.tex
```

En Overleaf:

1. Sube el `.tex` que quieras compilar.
2. Selecciona el compilador **pdfLaTeX**.
3. Compila.

Los PDFs listos para enviar también están en la carpeta padre `cv/`.

La carpeta `cv/` está en `.gitignore`: no se sube al sitio web.
