export default [
  { name: 'docker/login-action@<sha>', desc: 'Action officielle : login GHCR/Docker Hub avec secrets', group: 'Actions', seen: 's3-ch1' },
  { name: 'registry: / username: / password:', desc: 'Paramètres du login (ghcr.io, github.actor, GITHUB_TOKEN)', group: 'Actions', seen: 's3-ch1' },
  { name: 'docker/build-push-action@<sha>', desc: 'Action officielle : build et push d’image', group: 'Actions', seen: 's3-ch1' },
  { name: 'context: .', desc: 'Répertoire de contexte du build (racine du dépôt)', group: 'Build', seen: 's3-ch1' },
  { name: 'load: true', desc: 'Charge l’image dans le daemon sans la pousser', group: 'Build', seen: 's3-ch1' },
  { name: 'tags: excuses:ci', desc: 'Nom local de l’image pour le scan et le test', group: 'Build', seen: 's3-ch1' },
  { name: 'build-args: |', desc: 'Arguments ARG du Dockerfile (GIT_SHA, BUILD_DATE)', group: 'Build', seen: 's3-ch1' },
  { name: 'aquasec/trivy image --severity HIGH,CRITICAL --exit-code 1', desc: 'Scan de l’image ; exit 1 si CVE haute/critique', group: 'Inspection', seen: 's3-ch1' },
  { name: 'gitleaks dir /repo', desc: 'Scan des secrets dans l’arbre des fichiers', group: 'Inspection', seen: 's3-ch1' },
  { name: 'needs: [test, security]', desc: 'Le job image attend les tests ET le scan de secrets', group: 'Enchaînement', seen: 's3-ch1' },
  { name: 'docker network create smoke', desc: 'Réseau dédié pour lancer image + Postgres ensemble', group: 'Smoke test', seen: 's3-ch2' },
  { name: 'curl -f …/excuses/random', desc: 'Test de fumée : -f fait échouer sur HTTP ≥ 400', group: 'Smoke test', seen: 's3-ch2' },
]
