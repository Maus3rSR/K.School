<!-- evalmee
random_sections: true
random_questions: true
random_exercises: true
random_choices: true
grade_scale: 20
time_limit: null
grading_mode: global
-->

# QCM — React · TypeScript · Hooks · API · React Router

1. Dans quel fichier JSX une expression JavaScript peut-elle être insérée dans le markup ?
::single
- Entre des balises HTML classiques, sans syntaxe particulière
+ Entre accolades, par exemple `{user.name}`
- Entre crochets, par exemple `[user.name]`
- Dans un attribut `javascript`, par exemple `javascript={user.name}`
====
Les accolades permettent de repasser du JSX vers JavaScript. Elles servent aussi dans les attributs JSX, par exemple `src={user.imageUrl}`.

2. Que se passe-t-il si on écrit `<userCard />` au lieu de `<UserCard />` dans le JSX ?
::single
+ React traite `userCard` comme une balise HTML native inconnue, pas comme le composant.
- React affiche quand même le composant `UserCard`, la casse n'a pas d'importance.
- Une erreur de compilation TypeScript bloque systématiquement le build.
- `userCard` devient automatiquement un alias de `UserCard`.
====
JSX utilise la casse pour distinguer les composants (majuscule) des balises HTML natives (minuscule). Écrire `<userCard />` fait chercher à React une balise HTML `usercard`, pas votre composant.

3. Quel attribut permet d'appliquer une classe CSS à un élément JSX ?
::single
- `class`
+ `className`
- `cssClass`
- `styleClass`
====
En JSX, l'attribut `class` du HTML s'écrit `className`, par exemple `<button className="primary">`.

4. Quel code déclare un state numérique initialisé à zéro ?
```tsx
import { useState } from 'react'
```
::single
- `const count = useState<number>(0)`
+ `const [count, setCount] = useState<number>(0)`
- `const { count, setCount } = useState<number>(0)`
- `const [count] = setState<number>(0)`
====
`useState` retourne un tableau contenant la valeur actuelle et sa fonction de mise à jour. La déstructuration `[count, setCount]` est la convention attendue.

5. Quelle propriété est indispensable pour rendre une liste de composants avec `map()` ?
```tsx
const colors = ['red', 'blue']

return colors.map((color) => (
  <li key={/* ... */}>{color}</li>
))
```
::single
- `id`, avec une valeur identique pour chaque élément
+ `key`, avec une valeur stable et unique parmi les frères
- `index`, obligatoirement transmis comme prop
- `name`, avec le nom du tableau
====
`key` aide React à identifier chaque élément entre deux rendus. Elle doit être stable et unique dans la liste concernée.

6. Que se passe-t-il si `<Routes>` est utilisé sans être enveloppé par `<BrowserRouter>` ?
```tsx
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  )
}
```
::single
+ React Router lève une erreur, car `Routes` a besoin du contexte de navigation fourni par `BrowserRouter`.
- Rien ne change : `BrowserRouter` ne sert qu'à styliser les liens actifs.
- L'application affiche une page blanche, sans aucun message d'erreur.
- `Route` fonctionne seul, mais uniquement pour la route `/`.
====
`BrowserRouter` doit envelopper toute l'application, une seule fois, pour fournir le contexte de navigation dont `Routes` et `Route` ont besoin. Sans lui, React Router lève une erreur explicite plutôt que d'échouer silencieusement.

7. Quelles affirmations décrivent correctement le passage de données entre composants ? (plusieurs réponses possibles)
```tsx
type ProductCardProps = {
  name: string
  price?: number
  children?: React.ReactNode
}

function ProductCard({ name, price = 0, children }: ProductCardProps) {
  return <article>{children}<h2>{name}</h2><p>{price} €</p></article>
}
```
+ Les props descendent du composant parent vers le composant enfant.
+ `price` est optionnelle et prend `0` par défaut dans ce composant.
- `children` est toujours obligatoire dans un composant qui accepte des props.
- L'enfant peut modifier directement l'objet `props` reçu.
====
Les props sont en lecture seule et suivent un flux unidirectionnel parent → enfant. Le destructuring permet ici de définir une valeur par défaut, tandis que `children` reçoit le contenu imbriqué.

8. Ce compteur ne fonctionne pas comme prévu : un seul clic ne donne que `+1` au lieu de `+3`. Quelle correction règle le problème ?
```tsx
const [score, setScore] = useState(0)

function handleTripleClick() {
  setScore(score + 1) // score vaut 0 → devient 1
  setScore(score + 1) // score vaut encore 0 ici → redevient 1
  setScore(score + 1) // score vaut encore 0 ici → redevient 1
  // résultat obtenu : 1 (au lieu de 3 attendu)
}
```
::single
- Remplacer `useState(0)` par `useState(3)`.
+ Remplacer chaque appel par `setScore((current) => current + 1)`.
- Ajouter `score += 1` avant chaque `setScore(score + 1)`.
- Appeler `setScore(score + 3)`.
====
`score` reste figé à sa valeur du dernier rendu pendant toute l'exécution de `handleTripleClick` : les trois appels utilisent la même valeur `0`. La forme fonctionnelle `(current) => current + 1` reçoit à chaque fois la valeur la plus récente, même au sein du même clic, ce qui permet de cumuler correctement les trois incréments.

9. Quelles pratiques sont adaptées à un formulaire contrôlé React ? (plusieurs réponses possibles)
- Mettre à jour le state uniquement dans `onBlur`.
- Lire systématiquement la valeur avec `document.querySelector()` après chaque frappe.
+ Stocker la valeur de l'input dans un state.
+ Relier `value` à la valeur du state.
====
Un input contrôlé a une source de vérité dans le state React : `value={email}` et `onChange={(event) => setEmail(event.target.value)}`. La lecture directe du DOM contourne ce modèle.

10. Lesquels sont des usages corrects de `useEffect` et de son cleanup ? (plusieurs réponses possibles)
```tsx
function CountdownTimer({ duration }: { duration: number }) {
  useEffect(() => {
    const intervalId = setInterval(() => {
      console.log('tic')
    }, 1000)
    return () => clearInterval(intervalId)
  }, [duration])

  return <p>Compte à rebours : {duration}s</p>
}
```
- Le cleanup est exécuté uniquement lorsque le composant est démonté.
+ La fonction retournée sert à nettoyer l'intervalle précédent.
+ L'effet est relancé lorsque `duration` change.
- Le tableau de dépendances signifie que l'effet ne s'exécute jamais.
====
React exécute le cleanup avant de rejouer l'effet pour de nouvelles dépendances, et aussi lors du démontage. Un tableau `[duration]` décrit la valeur dont l'effet dépend — ici, il faut relancer le minuteur si la durée change.

11. Quelles affirmations sont exactes à propos de `fetch` dans un composant React ? (plusieurs réponses possibles)
```tsx
useEffect(() => {
  fetch('/api/reviews')
    .then((response) => {
      if (!response.ok) throw new Error('HTTP error')
      return response.json() as Promise<Review[]>
    })
    .then(setReviews)
    .catch(() => setError(true))
}, [])
```
+ `response.json()` doit être attendu ou retourné dans la chaîne de promesses.
- Le type `Review[]` valide automatiquement les données reçues à l'exécution.
- Le tableau vide des dépendances de `useEffect` garantit que la requête sera exécutée côté serveur avant le premier rendu.
+ Un statut HTTP en erreur ne rejette pas automatiquement la promesse de `fetch`.
====
`fetch` rejette surtout en cas d'erreur réseau ; il faut donc tester `response.ok`. TypeScript aide au développement, mais ne remplace pas une validation runtime des données reçues.

12. Quelles associations React Router sont correctes pour une route dynamique ? (plusieurs réponses possibles)
```tsx
<Routes>
  <Route path="/books/:bookId" element={<BookDetail />} />
</Routes>
```
+ `useParams()` permet de lire `bookId` dans `BookDetail`.
- `useSearchParams()` permet de lire `bookId` dans `BookDetail`.
+ `/books/42` correspond à cette route et fournit `"42"` comme paramètre.
- La route `/books/:bookId` correspond aussi à `/books`, sans paramètre.
====
Les paramètres d'URL sont des chaînes et peuvent être indéfinis selon le typage utilisé. Il faut convertir explicitement la valeur si le domaine attend un nombre. Un segment dynamique comme `:bookId` est obligatoire par défaut : `/books` seul ne correspond pas à cette route.

13. Quelles affirmations décrivent correctement un hook personnalisé ? (plusieurs réponses possibles)
```tsx
function useToggle(initial = false) {
  const [enabled, setEnabled] = useState(initial)
  const toggle = () => setEnabled((value) => !value)
  return { enabled, toggle }
}
```
+ Son nom commence par `use`.
+ Chaque composant qui appelle `useToggle()` possède son propre state.
- Il ne peut jamais composer d'autres hooks React.
- Deux appels dans deux composants partagent automatiquement la même valeur `enabled`.
====
Un hook personnalisé réutilise de la logique, mais ne partage pas automatiquement l'état. Chaque appel du hook crée sa propre instance de state, indépendante des autres composants qui l'utilisent.

14. Quel appel de Hook respecte les règles à suivre dans un composant ou un hook personnalisé ?
```tsx
function ProductPanel({ isOpen }: { isOpen: boolean }) {
  if (isOpen) {
    const [count, setCount] = useState(0)
  }
  return <p>Panneau</p>
}
```
::single
- Le code ci-dessus est valide car `useState` peut s'appeler n'importe où.
+ `useState` doit être appelé au niveau racine du composant, jamais dans une condition.
- Cette règle ne s'applique qu'aux hooks personnalisés, pas aux hooks natifs comme `useState`.
- Il suffit de renommer `count` pour rendre cet appel valide.
====
Les Hooks doivent toujours être appelés au niveau racine, dans le même ordre à chaque rendu — jamais dans une condition, une boucle ou après un retour anticipé. Cette règle s'applique aussi bien aux hooks natifs (`useState`, `useEffect`) qu'aux hooks personnalisés.

15. Quelle clé est la plus adaptée à une liste dont l'ordre peut changer ?
```tsx
type Ticket = { id: string; title: string }
const tickets: Ticket[] = getTickets()

return tickets.map((ticket) => (
  <TicketRow key={/* choix */} ticket={ticket} />
))
```
::single
+ `key={ticket.id}` si `id` est stable et unique.
- `key={ticket.title}`, même si deux tickets peuvent partager le même titre.
- `key={tickets.indexOf(ticket)}` si des tickets peuvent être insérés ou supprimés.
- `key={Math.random()}` pour éviter les collisions.
====
La clé représente l'identité logique de l'élément, pas sa position actuelle. Un titre non garanti unique, un index qui bouge à chaque insertion/suppression, ou une valeur aléatoire régénérée à chaque rendu sont tous instables — seul un identifiant stable et unique comme `id` convient.

16. Quelle transformation marque la tâche d'id `2` comme terminée sans muter le state existant ?
```tsx
type Task = { id: number; done: boolean }
const [tasks, setTasks] = useState<Task[]>(initialTasks)
```
::single
+ `setTasks((current) => current.map((task) => task.id === 2 ? { ...task, done: true } : task))`
- `setTasks((current) => [...current, { id: 3, done: false }])`
- `tasks[0].done = true; setTasks(tasks)`
- `tasks.push({ id: 3, done: false }); setTasks(tasks)`
====
Seule la première option cible la tâche 2 et produit un nouveau tableau sans muter l'existant. La deuxième option ajoute une tâche différente (elle ne répond pas à l'objectif), tandis que les deux dernières mutent directement `tasks`, ce que React ne détecte pas comme un changement d'état.

17. Quelles affirmations sont exactes à propos du tableau de dépendances de cet effet ? (plusieurs réponses possibles)
```tsx
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    async function loadUser() {
      const res = await fetch(`/api/users/${userId}`)
      const data: User = await res.json()
      setUser(data)
    }
    loadUser()
  }, [userId])

  return user ? <p>{user.name}</p> : <p>Chargement…</p>
}
```
+ Sans tableau de dépendances du tout, l'effet s'exécuterait à chaque rendu et déclencherait un fetch en boucle.
+ Si le composant se re-rend pour une autre raison, sans que `userId` ne change, l'effet ne relance pas le fetch.
- Puisque `userId` est une prop et non un state, il n'a pas besoin de figurer dans les dépendances.
+ L'effet utilise `userId` : il doit être relancé si sa valeur change.
====
Toute valeur réactive utilisée dans un effet — y compris une prop comme `userId` — doit figurer dans son tableau de dépendances. Sans tableau du tout, l'effet tournerait à chaque rendu ; avec `[userId]`, il ne se relance que lorsque l'identifiant change réellement, pas à chaque re-rendu du composant.

18. Dans cet arbre de routes, quelles affirmations sont exactes ? (plusieurs réponses possibles)
```tsx
function Layout() {
  return (
    <>
      <nav>Menu</nav>
      <Outlet />
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<Layout />}>
        <Route path="reports" element={<Reports />} />
      </Route>
    </Routes>
  )
}
```
- Le menu de `Layout` est remplacé par chaque route enfant rendue dans cet `Outlet`.
+ La route complète de `Reports` est `/admin/reports`.
+ `Outlet` rend le composant de la route enfant correspondante.
- La route enfant doit obligatoirement commencer par `/admin/reports`.
====
Une route enfant relative s'ajoute au chemin parent. `Outlet` est l'emplacement de rendu des enfants imbriqués ; le layout peut donc conserver une structure commune.

19. Quelle stratégie produit une navigation programmée après validation d'un formulaire ?
::single
+ Utiliser `useNavigate()` puis appeler la fonction retournée après le succès de la validation.
- Rappeler `useNavigate()` juste avant chaque navigation, pour obtenir une fonction à jour.
- Modifier directement `window.location.href` pour toute navigation interne afin de conserver l'état SPA.
- Appeler `useNavigate()` à l'intérieur du gestionnaire `onSubmit`.
====
`useNavigate()` se déclare une seule fois, au niveau supérieur du composant ; la fonction qu'il retourne reste valable pour toute navigation ultérieure. Elle ne doit être ni rappelée à chaque navigation, ni invoquée depuis l'intérieur d'un gestionnaire d'événement.

20. Quel style est appliqué par ce composant selon la prop `variant` ?
```tsx
type ButtonProps = {
  variant: 'primary' | 'danger'
}

function Button({ variant }: ButtonProps) {
  return (
    <button className={variant === 'danger' ? 'btn-danger' : 'btn-primary'}>
      Valider
    </button>
  )
}
```
::single
+ La classe appliquée dépend directement de la valeur reçue dans le paramètre `variant`.
- `className` doit obligatoirement être calculé dans un `useEffect`.
- Deux valeurs de classe ne peuvent jamais être choisies dans un même composant.
- La prop `variant` doit être modifiée directement pour changer le style affiché.
====
La `className` peut être calculée directement pendant le rendu à partir des props, ici avec un ternaire. Les props sont en lecture seule : on ne les modifie jamais directement pour changer l'affichage.

21. Pourquoi ce composant provoque-t-il une erreur de compilation ?
```tsx
function Header() {
  return (
    <h1>Titre</h1>
    <p>Sous-titre</p>
  )
}
```
::single
+ Un composant ne peut retourner qu'un seul élément racine.
- `<h1>` et `<p>` ne peuvent jamais être utilisés dans le même composant.
- Il manque un point-virgule entre les deux balises.
- Ce code ne provoque pas d'erreur de compilation.
====
JSX exige un seul élément racine. Le fragment court `<>...</>` permet de regrouper plusieurs éléments sans ajouter de balise superflue au DOM.

22. Quelle syntaxe importe correctement ce composant exporté nommément ?
```tsx
// Button.tsx
export function Button() {
  return <button>Valider</button>
}
```
::single
+ `import { Button } from './Button'`
- `import Button from './Button'`
- `import * as Button from './Button'`
- `import './Button'` puis utiliser `<Button />` sans l'avoir importé.
====
Un export nommé (`export function Button`) s'importe avec des accolades reprenant exactement le nom exporté. `import Button from './Button'` chercherait un export par défaut, qui n'existe pas dans ce fichier.

23. Quel gestionnaire est adapté à un clic sur un bouton React ?
::single
- `<button click={handleClick}>Ajouter</button>`
+ `<button onClick={handleClick}>Ajouter</button>`
- `<button on-click={handleClick}>Ajouter</button>`
- `<button onclick="handleClick">Ajouter</button>`
====
Les événements JSX utilisent la convention camelCase, notamment `onClick`, et reçoivent une fonction plutôt qu'une chaîne de caractères.

24. Quelle expression affiche `Bienvenue` uniquement lorsque `isConnected` vaut `true` dans un template JSX ?
::single
- `{if (isConnected) <p>Bienvenue</p>}`
- `{isConnected ? return <p>Bienvenue</p> : return null}`
- `{isConnected.show(<p>Bienvenue</p>)}`
+ `{isConnected && <p>Bienvenue</p>}`
====
L'opérateur `&&` permet un rendu conditionnel simple dans une expression JSX. Un `if` est une instruction et ne peut pas être placé directement entre accolades de cette manière.

25. Quelle est la différence de comportement entre `<Link>` et `<NavLink>` ?
::single
- `<NavLink>` recharge la page à chaque clic, contrairement à `<Link>`.
+ `<NavLink>` permet d'appliquer un style particulier lorsque sa route correspond à l'URL actuelle.
- `<Link>` ne fonctionne qu'à l'intérieur d'un `<NavLink>`.
- Les deux composants sont strictement interchangeables, sans aucune différence.
====
`<NavLink>` étend `<Link>` en exposant l'état "actif" (via une classe ou une fonction de style), ce qui permet par exemple de mettre en évidence l'élément de menu correspondant à la page affichée.

26. Quelles affirmations sont correctes à propos d'une ternaire ? (plusieurs réponses possibles)
```tsx
return isLoading
  ? <p>Chargement…</p>
  : <ProductGrid products={products} />
```
+ La branche de gauche est rendue lorsque `isLoading` est vraie.
- La branche de droite est rendue lorsque `isLoading` est vraie.
+ La branche de droite est rendue lorsque `isLoading` est fausse.
- La branche de gauche est rendue lorsque `isLoading` est fausse.
====
Le ternaire est une expression : `condition ? valeur si vraie : valeur si fausse`.

27. Que se passe-t-il si `event.preventDefault()` n'est pas appelé dans ce gestionnaire ?
```tsx
function ContactForm() {
  function handleSubmit(event) {
    console.log('Envoi du formulaire')
  }
  return (
    <form onSubmit={handleSubmit}>
      <button type="submit">Envoyer</button>
    </form>
  )
}
```
::single
+ Le navigateur recharge la page, car le comportement natif du formulaire n'est pas empêché.
- React empêche automatiquement le rechargement de la page.
- `handleSubmit` ne peut jamais être appelé sans `event.preventDefault()`.
- Le formulaire disparaît définitivement après la soumission.
====
Sans `event.preventDefault()`, le comportement natif du navigateur reprend le dessus et recharge la page. C'est pourquoi cet appel est quasi systématique dans un gestionnaire `onSubmit` d'une SPA.

28. Quelles affirmations sont exactes pour cet effet ? (plusieurs réponses possibles)
```tsx
useEffect(() => {
  document.title = `Panier (${itemCount})`
}, [itemCount])
```
+ Le titre est synchronisé après le rendu lorsque `itemCount` change.
+ L'effet est rejoué si `itemCount` reçoit une nouvelle valeur.
- Le code doit appeler `setItemCount` dans cet effet pour éviter une boucle inutile.
- L'effet s'exécute avant que React ne rende le composant.
====
`useEffect` synchronise le composant avec un système externe après le rendu. La dépendance décrit la donnée qui déclenche une nouvelle synchronisation.

29. Quel est l'intérêt de séparer `isLoading`, `error` et `books` en trois states distincts ?
```tsx
function BookList() {
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  if (isLoading) return <p>Chargement…</p>
  if (error) return <p>{error}</p>
  return <ul>{books.map((b) => <li key={b.id}>{b.title}</li>)}</ul>
}
```
::single
+ Chaque état de l'interface (chargement, erreur, données) peut être affiché indépendamment.
- Un seul `useState` combinant les trois serait toujours plus simple à utiliser.
- `isLoading` doit obligatoirement rester à `true` après la réponse de l'API.
- `error` et `books` ne peuvent jamais être définis dans le même composant.
====
Séparer les états rend chaque cas d'affichage explicite (chargement, erreur, succès) et évite des combinaisons incohérentes. C'est le pattern recommandé pour tout appel d'API dans un composant React.

30. Combien de fois ce composant se re-rend-il après un clic sur le bouton, et que va afficher `console.log(likes)` ?
```tsx
function LikeButton() {
  const [likes, setLikes] = useState(0)
  const [isLiked, setIsLiked] = useState(false)

  function handleClick() {
    setLikes(likes + 1)
    setIsLiked(!isLiked)
    console.log(likes)
  }

  return (
    <button onClick={handleClick}>
      {isLiked ? '❤️' : '🤍'} {likes}
    </button>
  )
}
```
::single
- Deux re-rendus (un par appel de setState), et `console.log(likes)` affiche `1`.
+ Un seul re-rendu, et `console.log(likes)` affiche `0`.
- Un seul re-rendu, et `console.log(likes)` affiche `1`.
- Aucun re-rendu tant que le composant n'est pas remonté.
====
React regroupe (« batch ») les mises à jour de state déclenchées dans un même gestionnaire d'événement en un seul re-rendu, même si `setLikes` et `setIsLiked` concernent deux states différents. Comme pour le compteur vu en cours, `likes` reste figé à sa valeur du rendu en cours (`0`) pendant toute l'exécution de `handleClick` : `console.log(likes)` affiche donc `0`, pas la nouvelle valeur.

31. Pourquoi ce composant ne doit-il pas calculer `fullName` avec un `useEffect` ? (plusieurs réponses possibles)
```tsx
function Profile({ firstName, lastName }: Props) {
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    setFullName(`${firstName} ${lastName}`)
  }, [firstName, lastName])

  return <h1>{fullName}</h1>
}
```
+ `fullName` est une valeur dérivée calculable directement pendant le rendu.
+ Le state et l'effet ajoutent un rendu intermédiaire inutile.
- `` `const fullName = `${firstName} ${lastName}`` est plus complexe qu'un effet.
- Tout calcul basé sur des props doit obligatoirement passer par `useEffect`.
====
La documentation React recommande de ne pas utiliser un effet pour transformer des données destinées au rendu. Un effet sert à synchroniser avec un système externe, pas à fabriquer une valeur dérivée locale.

32. Quelle méthode de tableau permet de transformer une liste de données en liste d'éléments JSX ?
```tsx
const people = ['Alice', 'Bob', 'Chloé']
```
::single
- `people.forEach((name) => <li key={name}>{name}</li>)`
- `people.push((name) => <li key={name}>{name}</li>)`
- `people.transform((name) => <li key={name}>{name}</li>)`
+ `people.map((name) => <li key={name}>{name}</li>)`
====
`map()` retourne un nouveau tableau à partir des données, ce qui convient pour produire un tableau d'éléments JSX. `forEach()` ne retourne rien (`undefined`) et ne peut donc pas être utilisé directement dans le JSX.

33. Quelles affirmations sont exactes pour lire un paramètre de route et gérer son absence ? (plusieurs réponses possibles)
```tsx
function InvoiceDetail() {
  const { invoiceId } = useParams<{ invoiceId: string }>()
  if (!invoiceId) return <p>Facture introuvable</p>
  return <Invoice id={invoiceId} />
}
```
+ Le paramètre est lu depuis le segment dynamique de l'URL.
+ La condition évite de transmettre une valeur potentiellement absente à `<Invoice id={invoiceId} />`.
- La condition est inutile car `useParams` retourne toujours une chaîne non vide.
- Il faut utiliser `useSearchParams` pour lire `invoiceId` depuis l'URL.
====
`useParams` peut retourner `undefined` si le segment n'est pas présent dans l'URL actuelle. Sans guard, TypeScript signale que `invoiceId` pourrait être absent au moment de le transmettre à `Invoice` ; le retour anticipé lève cette ambiguïté avant le rendu.

34. Quelles affirmations sont correctes à propos de cette ref ? (plusieurs réponses possibles)
```tsx
function SearchBox() {
  const inputRef = useRef(null)

  function focusInput() {
    inputRef.current?.focus()
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={focusInput}>Rechercher</button>
    </>
  )
}
```
+ `inputRef.current` peut valoir `null` avant que l'input soit monté.
+ Modifier `inputRef.current` ne déclenche pas de nouveau rendu, contrairement à un state.
- La ref doit être déclarée à l'intérieur de `focusInput` pour être utilisée par le bouton.
- `useRef` provoque un re-rendu à chaque frappe dans l'input.
====
Une ref se déclare au niveau supérieur du composant et conserve une valeur mutable entre les rendus sans provoquer de re-rendu. `current` peut être `null` tant que l'élément n'est pas monté, d'où l'utilité de l'opérateur `?.`.

35. Quel hook permet de conserver l'identifiant d'un `setInterval` entre deux rendus sans provoquer de re-rendu inutile ?
```tsx
function Chrono() {
  // On veut démarrer/arrêter un minuteur avec deux boutons
  function start() {
    /* setInterval(...) — où stocker son id ? */
  }
  function stop() {
    /* clearInterval(...) — avec quel id ? */
  }
  return (
    <>
      <button onClick={start}>▶ Démarrer</button>
      <button onClick={stop}>⏹ Stopper</button>
    </>
  )
}
```
::single
- Une variable locale `let timerId`, déclarée directement dans le composant.
+ `useRef<number | null>(null)`, pour garder la valeur sans redéclencher de rendu.
- `useState<number | null>(null)`, pour que l'identifiant soit toujours à jour à l'écran.
- Une variable globale déclarée en dehors du composant.
====
Une variable locale est réinitialisée à chaque rendu : l'id du timer serait perdu entre `start` et `stop`. `useState` fonctionnerait mais déclencherait un re-rendu à chaque écriture, inutile puisque l'id n'a pas besoin d'être affiché. `useRef` est fait pour ce cas précis : une valeur qui doit survivre aux rendus sans en provoquer de nouveaux.

36. Quelles affirmations sont exactes à propos de cette fonction utilisant async/await ? (plusieurs réponses possibles)
```tsx
async function loadPosts() {
  try {
    const res = await fetch('/posts')
    const data = await res.json()
    setPosts(data)
  } catch (err) {
    setError('Erreur chargement')
  } finally {
    setIsLoading(false)
  }
}
```
+ `await` met en pause uniquement l'exécution de `loadPosts`, pas le reste de l'application.
+ Le bloc `catch` joue le même rôle que `.catch()` avec la syntaxe Promesse.
- `await` ne peut être utilisé qu'en dehors d'une fonction déclarée `async`.
- `finally` ne s'exécute que si une erreur survient dans le `try`.
====
`async/await` est une écriture différente des Promises, pas un concept séparé : `await` ne bloque que la fonction où il est écrit. `catch` et `finally` reprennent les rôles de `.catch()` et `.finally()` — `finally` s'exécute systématiquement, qu'il y ait eu une erreur ou non.

37. Une interface de props définit `title: string` (sans `?`). Que se passe-t-il si le composant parent oublie de la fournir ?
```tsx
interface CardProps {
  title: string
  subtitle?: string
}

function Card({ title, subtitle }: CardProps) {
  return <h2>{title} — {subtitle}</h2>
}

// Utilisation
<Card />
```
::single
- Rien : `title` vaudra `undefined` et l'application fonctionne normalement.
+ L'IDE signale une erreur de compilation : `title` est obligatoire et n'a pas de valeur par défaut.
- React affiche automatiquement une chaîne vide à la place de `title`.
- L'erreur n'apparaît qu'au moment de l'exécution dans le navigateur, jamais à la compilation.
====
Sans `?` dans l'interface, une prop est obligatoire : TypeScript détecte l'oubli dès la compilation (ou directement dans l'éditeur), avant même d'exécuter le code. C'est tout l'intérêt de typer les props — contrairement à `subtitle`, optionnelle grâce au `?`.

38. Pourquoi préférer `<Link to="/about">` à `<a href="/about">` pour un lien interne dans une application React Router ?
```tsx
<a href="/about">À propos</a>
<Link to="/about">À propos</Link>
```
::single
+ `<a href>` recharge toute l'application, alors que `<Link>` change l'URL sans recharger la page.
- `<a href>` ne fonctionne que sur les routes dynamiques (`:id`).
- `<Link>` désactive les boutons précédent/suivant du navigateur, contrairement à `<a href>`.
- Les deux ont un comportement strictement identique dans une SPA.
====
`<a href>` déclenche une navigation navigateur classique, avec rechargement complet de la page et perte du state React. `<Link>` intercepte le clic pour ne changer que l'URL et le contenu affiché, ce qui est tout l'intérêt d'une SPA.

39. Sur l'URL `/products/42?source=newsletter`, quelle association est correcte ? (plusieurs réponses possibles)
```tsx
<Route path="/products/:id" element={<ProductPage />} />
```

```tsx
function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const source = searchParams.get('source')
  // ...
}
```
+ `useParams` lit `42`, la ressource ciblée par l'URL.
+ `useSearchParams` lit `newsletter` via la clé `source`.
- `useParams` et `useSearchParams` lisent tous les deux la même valeur.
- Il faut choisir l'un ou l'autre : les deux ne peuvent pas être utilisés dans le même composant.
====
Un paramètre de route (`:id`) identifie une ressource précise et fait partie du chemin ; une query string (`?source=...`) précise ou filtre l'affichage sans changer de ressource. Les deux peuvent coexister sur la même URL et être lus dans le même composant.

40. Quel est l'intérêt d'extraire la logique de `PostList` dans un hook personnalisé `useFetch` plutôt que de la dupliquer dans chaque composant qui appelle une API ? (plusieurs réponses possibles)
```tsx
function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(url)
        setData(await res.json())
      } catch {
        setError('Erreur chargement')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [url])

  return { data, isLoading, error }
}

function PostList() {
  const { data: posts, isLoading, error } = useFetch<Post[]>('/posts')
  // ...
}

function UserList() {
  const { data: users, isLoading, error } = useFetch<User[]>('/users')
  // ...
}
```
+ Corriger un bug dans la gestion loading/error/data ne demande qu'une seule modification, dans `useFetch`.
+ `PostList` et `UserList` restent courts et lisibles, sans répéter le pattern try/catch/finally.
- `PostList` et `UserList` partagent automatiquement les mêmes données, puisqu'ils utilisent le même hook.
- Sans ce hook, il serait impossible de typer les données reçues avec un générique comme `Post[]`.
====
Un hook personnalisé factorise une logique déjà écrite (ici le pattern loading/error/data vu avec `fetch`) pour éviter de la dupliquer dans chaque composant qui en a besoin : une seule source à corriger ou faire évoluer, et des composants plus lisibles. Chaque appel du hook reste néanmoins indépendant — `PostList` et `UserList` obtiennent chacun leur propre state, comme n'importe quel hook personnalisé.
