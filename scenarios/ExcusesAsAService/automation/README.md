# Excuses-as-a-Service — scénario Automation

Application NestJS + TypeScript + TypeORM + PostgreSQL qui sert des excuses de développeur. Elle est **fournie toute faite** : les étudiants ne la codent pas, elle sert de support à la chaîne de production (conteneur, CI/CD, inspection continue) du cours Automation (R5.Deploi.05, `courses/Automation`).

## Structure

```
automation/
├── base/                  # l'application telle que les étudiants la reçoivent → branche main
├── seance-01/             # un dossier par séance
│   ├── LIVECODING.md      # moments de démo flash, calés sur les slides
│   └── solution/          # ce que chaque chapitre ajoute, dans l'ordre
│       └── chY-slug/      # fichiers ajoutés ou modifiés (ex. ch3-dockerfile → Dockerfile)
├── seance-02/
├── seance-03/
├── sabotage/              # patches du « stagiaire du vendredi 17h » + README
└── publish.sh             # publication vers le dépôt modèle public
```

## Publication

`publish.sh` publie vers `git@github.com:IUT-Metz-Kevin/Excuses-as-a-Service.git` (dépôt public, modèle GitHub à partir duquel chaque étudiant crée son dépôt). `REMOTE` permet de changer la cible.

| Branche | Contenu | Quand publier |
|---|---|---|
| `main` | `base/` tel quel (sans `node_modules`, `dist`, `.env`) — le point de départ des étudiants | **avant la S1, puis figée** : les dépôts créés depuis le modèle ne reçoivent pas les corrections ultérieures |
| `reference` | `main` + chaque `seance-0X/solution/chY-slug/` copié dans l'ordre, un commit par chapitre et un tag annoté `sX-chY-slug` (ex. `s1-ch3-dockerfile`) | avant chaque séance, dès qu'un chapitre est prêt — la republiée réécrit l'historique et les tags (force push) |
| `sabotage` | branche orpheline contenant uniquement `sabotage/*.patch` et `sabotage/README.md` | le jour de la S3 |

```bash
./publish.sh --dry-run main       # tout construire, afficher le résultat, sans push GitHub
./publish.sh main                 # push réel : le script demande « oui »
./publish.sh reference
./publish.sh sabotage             # vérifie d'abord chaque patch (git apply --check sur s2-ch5-discord et s3-ch1-security)
```

`--dry-run` fonctionne aussi vers un dépôt bare local pour tester la chaîne complète : `REMOTE=/tmp/excuses.git ./publish.sh --dry-run reference` pousse dans le dépôt local et affiche `git log --oneline --decorate`.

## Notes formateur

- **`main` est figée avant la S1** : une correction apportée après coup ne se propage pas aux dépôts déjà créés depuis le modèle — à traiter comme une release.
- Republier `reference` réécrit son historique (force push des tags) : un étudiant en retard compare deux tags dans l'interface GitHub et refait l'étape dans son dépôt ; si les tags ont bougé entre-temps, il repart du nouvel état.
- `GET /excuses/random` n'est **volontairement pas couvert par les tests** (ni unitaires ni e2e) : c'est le piège 4 du Sabotage — le bug passe le pipeline de bout en bout, la mise en ligne réussit et seul le test de fumée de la S3 l'attrape.
- Les patches du Sabotage ne touchent que `src/` et `package.json` : `publish.sh sabotage` le vérifie (`git apply --check`) sur les états `s2-ch5-discord` et `s3-ch1-security` avant de publier, et refuse si un patch ne s'applique pas.
- L'application tourne avec **Node 24** (`engines`) et exige `DATABASE_URL` (PostgreSQL) ; table et ~20 excuses sont créées par les migrations au démarrage. Les tests e2e ont besoin d'une vraie base — jamais Neon depuis la CI (conteneur de service à la place).
