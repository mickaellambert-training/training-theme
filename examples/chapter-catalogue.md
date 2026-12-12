---
layout: chapter
id: catalogue-components
title: "Le catalogue des composants, ou *tout ce qu'un chapitre sait faire*"
hook: "Ce chapitre de démonstration montre chaque composant du thème. Il sert de référence pour écrire un chapitre et de test pour le thème."
category: javascript
tags: [fonctions, demo]
level: beginner
duration: 30min
objectives:
  - Voir chaque composant rendu
  - Copier la bonne syntaxe
prerequisites: [js-variables, js-conditions]
resources:
  - { title: "MDN : les fonctions", url: "https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Functions", type: doc }
  - { title: "javascript.info : fonctions fléchées", url: "https://fr.javascript.info/arrow-functions-basics", type: article }
validation: trainer
deliverable: repo
language: fr
---

## Pourquoi des fonctions
{: .no-number}

Un titre de niveau 2 ouvre une section numérotée. Celui-ci ne l'est pas grâce à la ligne `{: .no-number}` placée juste en dessous.

```quote
Ne te répète pas.
caption: Le principe DRY, *Don't Repeat Yourself*
```

## Le code

Un bloc de code classique, avec son nom de fichier et une ligne surlignée (attributs sur la ligne qui suit le bloc) :

```js
function sayHello() {
  console.log("Bonjour !");
}

sayHello();
```
{: file="hello.js" highlight="5"}

```note
Une fonction déclarée avec `function` peut être appelée avant d'être écrite dans le fichier.
```

Des onglets : plusieurs blocs de code qui se suivent, chacun avec `tab` :

```js
function sayHello(name) {
  console.log(`Bonjour ${name} !`);
}
```
{: tab="Avec paramètre"}

```js
function sayHello(name = "World") {
  console.log(`Bonjour ${name} !`);
}
```
{: tab="Valeur par défaut"}

Un terminal :

```terminal
$ node hello.js
Bonjour !
```

Des étapes qui dépendent du système, un onglet par système (le tien est choisi d'office) :

<div class="ch-os" markdown="1">
<div class="ch-os__panel" data-os="windows" markdown="1">

1. Télécharge l'installateur sur [nodejs.org](https://nodejs.org/).
2. Lance-le et garde les options par défaut.
3. Ouvre **Git Bash** et vérifie :

   ```terminal
   $ node --version
   ```

</div>
<div class="ch-os__panel" data-os="mac linux" markdown="1">

1. Installe Node avec ton gestionnaire de paquets (`brew install node` sur Mac).
2. Ouvre un terminal et vérifie :

   ```terminal
   $ node --version
   ```

```warning
Une commande « introuvable » ? Ferme et rouvre ton terminal.
```

</div>
</div>

Des consignes qui changent selon le jour (ou le rôle, la variante), un onglet par cas. Avec `data-date`, l'onglet du jour s'ouvre d'office :

<div class="ch-tabs-panels" data-label="Jour de la session" markdown="1">
<div class="ch-tabs-panels__panel" data-label="Lundi" data-date="2026-12-14" markdown="1">

1. Pousse ton dernier commit sur ta branche `day-1`.
2. Copie le lien de ta branche :

   ```terminal
   $ git push
   ```

</div>
<div class="ch-tabs-panels__panel" data-label="Mardi" data-date="2026-12-15" markdown="1">

Même geste, sur ta branche `day-2`.

```tip
Le lien de ta branche se copie depuis GitHub : menu des branches, choisis `day-2`, puis copie l'adresse de la page.
```

</div>
<div class="ch-tabs-panels__panel" data-label="Mercredi" data-date="2026-12-16" markdown="1">

Même geste, sur ta branche `day-3`.

</div>
</div>

![Schéma : le paramètre name reçoit l'argument Bob](https://placehold.co/660x200/E7DFD2/1F2A44?text=Schema "Le paramètre reçoit l'argument au moment de l'appel.")

## Les encadrés

```warning
Un nom de paramètre doit dire ce qu'il contient. `x` ou `data` ne disent rien ; `firstName` se comprend tout de suite.
```

```tip
Sans accolades après la flèche, la valeur est renvoyée toute seule : pas besoin d'écrire `return`.
```

```fun-fact
Le mot « paramètre » vient du grec *para*, à côté, et *metron*, mesure.
```

Écrire du code après `return` : il ne sera jamais exécuté.

```js
return a + b;
console.log(a + b);
```
{: .bad}

```js
console.log(a + b);
return a + b;
```
{: .good}

## À toi de jouer

```playground
instructions: Change le message, puis appelle la fonction deux fois.
function sayHello() {
  console.log("Bonjour !");
}

sayHello();
```

```playground
instructions: Écris une fonction qui renvoie le carré d'un nombre, puis affiche le carré de 7.
def square(n):
    return n * n

print(square(7))
```
{: runtime="python"}

```playground
instructions: Affiche les apprenants de la session de Bordeaux, du plus jeune au plus âgé.
CREATE TABLE learners (id INTEGER PRIMARY KEY, name TEXT, age INTEGER, city TEXT);
INSERT INTO learners (name, age, city) VALUES
  ('Inès', 27, 'Bordeaux'), ('Hugo', 34, 'Paris'), ('Malik', 22, 'Bordeaux'), ('Léa', 41, 'Bordeaux');
---
SELECT name, age
FROM learners
WHERE city = 'Bordeaux'
ORDER BY age;
```
{: runtime="sql"}

```playground
instructions: Ouvre le projet complet et lance npm run dev.
repo: mickaellambert-training/workshop-html-css-basics
```

## Indices et solution

Transforme `sayHello` en fonction fléchée.

```hint
Par quoi remplacer le mot-clé `function` ?
```

```hint
Entre les parenthèses des paramètres et le corps de la fonction : `(name) => …`
```

````solution
```js
const sayHello = (name) => `Bonjour ${name}`;
```
````

## Les chapitres liés

Un chapitre peut renvoyer vers d'autres chapitres au bon moment, sous forme de cartes : un identifiant par ligne, le titre en commentaire après `#`. Un identifiant inconnu s'affiche comme « Chapitre à venir ».

```chapters
catalogue-components   # ce chapitre, pour l'exemple
html-introduction      # Introduction au HTML (à venir)
```

## La vidéo

```video
url: https://www.youtube.com/watch?v=N8ap4k_1QEQ
title: Les fonctions expliquées pas à pas
duration: 12:30
```

## Vérifie tes acquis

```fill
instructions: Complète les sélecteurs pour que chaque règle vise le bon élément.
lang: css
/* Tous les paragraphes */
[[p]] {
  line-height: 1.6;
}

/* Les éléments qui ont la classe recipe */
[[.recipe]] {
  border-radius: 12px;
}

/* Les liens qui sont dans le nav */
[[nav a|nav > a]] {
  color: #FFFFFF;
}
```

```quiz
? Que renvoie une fonction sans `return` ?
[ ] null
[x] `undefined`
[ ] Une erreur
> Sans `return`, JavaScript renvoie `undefined` par défaut.

? Comment appelle-t-on la valeur passée à une fonction ?
[x] Un argument
[ ] Un paramètre
> Le paramètre est le nom de la boîte, l'argument ce que tu mets dedans.
```

```mission
title: Le convertisseur de températures
context: Une station météo t'envoie ses relevés en Celsius, mais son appli américaine attend des Fahrenheit.
deliverable: Un dépôt GitHub avec un fichier `converter.js` qui contient `toFahrenheit` et `toCelsius`.
criteria:
- Les deux fonctions sont fléchées.
- Chacune a un paramètre avec une valeur par défaut.
- Elles renvoient le résultat avec `return`, sans rien afficher.
```
