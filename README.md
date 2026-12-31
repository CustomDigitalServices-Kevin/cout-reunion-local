# Calculateur de coût de réunion

[English overview](#meeting-cost-calculator)

Suivez le coût estimatif d'une réunion pendant son déroulement, dans votre navigateur.
Outil gratuit sous [licence MIT](LICENSE).

1. Indiquez les effectifs et le coût horaire de chaque groupe. Un calcul part du salaire annuel si vous ne
   connaissez que lui.
2. Démarrez le chronomètre, suspendez-le pendant les pauses, reprenez. Ajoutez ou retirez des minutes si vous
   l'avez lancé en retard ou laissé tourner.
3. Quelqu'un arrive ou part : changez l'effectif, le nouveau coût s'applique à partir de ce moment.
4. Comparez le coût à une durée cible, lisez le coût annuel si la réunion se répète et copiez le résumé.

### Confidentialité

Rien ne quitte votre navigateur : la politique de sécurité de la page interdit les connexions réseau.
Seule la langue de l'interface est mémorisée. Fermer ou recharger l'onglet efface la saisie et la mesure ;
le navigateur demande confirmation dès qu'une durée est mesurée.

### Limites

- Estimation indicative, sans valeur comptable : le résultat dépend du coût horaire saisi.
- La mesure suit l'horloge de l'ordinateur. Modifier l'heure du système pendant la réunion fausse la durée.
- Les minutes ajoutées à la main sont comptées au coût horaire du moment. Les minutes retirées sont les
  dernières ; les ajouter de nouveau rend le même coût, tant que l'effectif n'a pas changé entre-temps.
- Le coût à la durée cible suit les participants présents : il garde le passé et prolonge le coût actuel.
- Changer de devise ne convertit pas les montants.
- Le calcul depuis le salaire part de valeurs moyennes modifiables, dont les sources sont dans
  [docs/sources.md](docs/sources.md).
- Les fréquences proposées (220, 46, 23 et 11 par an) sont des hypothèses modifiables.

### Installation

Node.js 22.12 ou plus récent : `npm ci --ignore-scripts`, `npm run build`, puis `npm run serve:dist` et
`http://127.0.0.1:4184/outils/cout-reunion/app/`. Contrôles : `npm run verify` et `npm run test:e2e`.

## Meeting cost calculator

Watch the estimated cost of a meeting while it runs, in your browser. Free, [MIT license](LICENSE).

1. Enter the headcount and hourly cost of each group. If you only know the yearly salary, a calculation starts
   from it.
2. Start the stopwatch, pause it during breaks, resume. Add or remove minutes if you started late or left it
   running.
3. Someone joins or leaves: change the headcount, the new cost applies from then on.
4. Compare the cost with a target duration, read the yearly cost of a recurring meeting and copy the summary.

### Privacy

Nothing leaves your browser: the page's security policy forbids network connections. Only the interface
language is stored. Closing or reloading the tab clears your input and the measure; the browser asks for
confirmation as soon as a duration has been measured.

### Limits

- Indicative estimate, not an accounting figure: the result depends on the hourly cost you enter.
- The measure follows the computer clock. Changing the system time during the meeting distorts it.
- Minutes added by hand are counted at the hourly cost of that moment. Removed minutes are the last ones;
  adding them again gives the same cost, as long as the headcount did not change in between.
- The cost at the target duration follows the people present: it keeps the past and extends the current cost.
- Changing the currency does not convert the amounts.
- The calculation from a salary starts from average values you can change. Their sources are in
  [docs/sources.md](docs/sources.md).
- The suggested frequencies (220, 46, 23 and 11 a year) are assumptions you can change.

### Setup

Node.js 22.12 or later: `npm ci --ignore-scripts`, `npm run build`, then `npm run serve:dist` and
`http://127.0.0.1:4184/outils/cout-reunion/app/`. Checks: `npm run verify` and `npm run test:e2e`.

## À propos / About

Outil conçu et maintenu par [Kevin Tomas](https://www.custom-digital-services.com/?utm_source=github&utm_medium=readme&utm_campaign=cout-reunion-local), freelance Power
Platform et IA Microsoft (Custom Digital Services).

Built and maintained by Kevin Tomas, freelance Power Platform and Microsoft AI consultant (Custom Digital
Services).
