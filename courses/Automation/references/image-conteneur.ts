// Étapes de la slide « Une image, des conteneurs » (<ModelInstances>).
// Chaque étape = un clic Slidev ; `message` et `cmd` alimentent la légende.
export default [
  {
    op: 'run',
    name: 'alice',
    message: 'On lance une copie pour Alice. Elle démarre vide.',
    cmd: 'docker run --name alice serveur-minecraft'
  },
  {
    op: 'run',
    name: 'bob',
    message: 'On lance une copie pour Bob. Elle démarre vide.',
    cmd: 'docker run --name bob serveur-minecraft'
  },
  {
    op: 'write',
    name: 'alice',
    item: 'monde.dat',
    message: 'Alice crée monde.dat. Il reste chez Alice : l\'image ne change pas.',
    cmd: 'docker exec alice touch monde.dat'
  },
  {
    op: 'write',
    name: 'bob',
    item: 'chat.log',
    message: 'Bob crée chat.log. Il reste chez Bob : l\'image ne change pas.',
    cmd: 'docker exec bob touch chat.log'
  },
  {
    op: 'stop',
    name: 'alice',
    message: 'On arrête Alice. Le conteneur existe toujours, avec ses fichiers.',
    cmd: 'docker stop alice'
  },
  {
    op: 'start',
    name: 'alice',
    message: 'On relance Alice : ses fichiers sont toujours là.',
    cmd: 'docker start alice'
  },
  {
    op: 'rm',
    name: 'bob',
    message: 'On supprime Bob : ses fichiers disparaissent. L\'image, elle, est intacte.',
    cmd: 'docker rm bob'
  },
  {
    op: 'run',
    name: 'chloe',
    message: 'On relance une copie pour Chloe : elle repart de zéro, comme Alice et Bob au début.',
    cmd: 'docker run --name chloe serveur-minecraft'
  }
]
