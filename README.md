# Portfolio · Alessia Cattozzo

Portfolio statico di comunicazione digitale, pubblicato con GitHub Pages.
Solo HTML, CSS e JavaScript nativi: nessun framework, libreria o font esterno.

## Struttura

```
index.html                 Landing page
progetti/*.html            Pagine di dettaglio dei progetti
css/style.css              Stili (token di design in cima al file)
js/main.js                 Menu mobile, tab competenze, animazioni allo scroll
assets/img/                Immagini ottimizzate per il web
```

## Anteprima locale

Apri `index.html` nel browser, oppure avvia un server locale dalla cartella del progetto:

```bash
python3 -m http.server 8000
```

## Aggiungere contenuti a un progetto

Nelle pagine in `progetti/` i blocchi marcati `<!-- DA COMPLETARE -->` e i riquadri
"Immagine in arrivo" sono segnaposto: sostituiscili con testi e immagini
(salvate in `assets/img/`, idealmente sotto i 300 KB).

## Link nelle card

Ogni link testuale dentro una card usa la classe `card-link`, con la sottolineatura che compare in dissolvenza all'hover e arriva fino alla freccia:

```html
<a class="card-link" href="...">Scopri il progetto <span aria-hidden="true">→</span></a>
```
