# Calculateur de coût de réunion

[English overview](#meeting-cost-calculator)

Suivez le coût estimatif d'une réunion pendant son déroulement, dans votre navigateur.
Outil gratuit sous [licence MIT](LICENSE).

1. Indiquez les effectifs et le coût horaire de chaque groupe.
2. Démarrez le chronomètre, suspendez-le pendant les pauses, reprenez.
3. Comparez le coût à une durée cible et lisez le coût annuel si la réunion se répète.

### Confidentialité

Rien ne quitte votre navigateur : la politique de sécurité de la page interdit les connexions réseau.
Seule la langue de l'interface est mémorisée. Fermer ou recharger l'onglet efface la saisie et la mesure ;
le navigateur demande confirmation si le chronomètre tourne.

### Limites

- Estimation indicative, sans valeur comptable : le résultat dépend du coût horaire saisi.
- La mesure suit l'horloge de l'ordinateur. Modifier l'heure du système pendant la réunion fausse la durée.
- Un changement d'effectif ou de tarif en cours de réunion s'applique à toute la durée mesurée.
- Les fréquences proposées (220, 46, 23 et 11 par an) sont des hypothèses modifiables.

### Installation

Node.js 22.12 ou plus récent : `npm ci --ignore-scripts`, `npm run build`, puis `npm run serve:dist` et
`http://127.0.0.1:4184/outils/cout-reunion/app/`. Contrôles : `npm run verify` et `npm run test:e2e`.

## Meeting cost calculator

Watch the estimated cost of a meeting while it runs, in your browser. Free, [MIT license](LICENSE).

1. Enter the headcount and hourly cost of each group.
2. Start the stopwatch, pause it during breaks, resume.
3. Compare the cost with a target duration and read the yearly cost of a recurring meeting.

### Privacy

Nothing leaves your browser: the page's security policy forbids network connections. Only the interface
language is stored. Closing or reloading the tab clears your input and the measure; the browser asks for
confirmation while the stopwatch runs.

### Limits

- Indicative estimate, not an accounting figure: the result depends on the hourly cost you enter.
- The measure follows the computer clock. Changing the system time during the meeting distorts it.
- A headcount or rate changed during the meeting applies to the whole measured duration.
- The suggested frequencies (220, 46, 23 and 11 a year) are assumptions you can change.

### Setup

Node.js 22.12 or later: `npm ci --ignore-scripts`, `npm run build`, then `npm run serve:dist` and
`http://127.0.0.1:4184/outils/cout-reunion/app/`. Checks: `npm run verify` and `npm run test:e2e`.

## À propos / About

Outil conçu et maintenu par [Kevin Tomas](https://www.custom-digital-services.com/?utm_source=github&utm_medium=readme&utm_campaign=cout-reunion-local), freelance Power
Platform et IA Microsoft (Custom Digital Services).

Built and maintained by Kevin Tomas, freelance Power Platform and Microsoft AI consultant (Custom Digital
Services).
