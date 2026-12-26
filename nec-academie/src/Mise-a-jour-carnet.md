# Mise à jour NEC Académie — carnet de natation

Cette archive contient la mise à jour du carnet de natation et la grille de planning approuvée. Elle ne remplace pas l’ensemble du projet.

## Fichiers à mettre à jour dans le dépôt GitHub

Copiez les fichiers de l’archive en conservant leur arborescence, puis remplacez les fichiers correspondants dans votre dépôt :

- `src/App.jsx`
- `src/Planning.jsx`
- `src/SwimBook.jsx` (nouveau fichier)
- `firestore.rules` (copie de référence des règles)

Téléversez ces changements dans la branche utilisée par Vercel (actuellement `main`). Le déploiement Vercel existant se déclenchera automatiquement après l’envoi sur GitHub. Ne remplacez pas les autres fichiers du projet.

## Étape indispensable dans Firebase

Le fichier `firestore.rules` du dépôt ne modifie pas les règles en ligne à lui seul. Dans Firebase Console, ouvrez le projet concerné, puis **Firestore Database → Règles**. Remplacez le contenu par celui du fichier `firestore.rules`, vérifiez que le projet est le bon, puis cliquez sur **Publier**. Gardez une copie des règles actuelles avant de les remplacer.

Le carnet enregistre les validations dans `necAcademie/swimBook`. Les utilisateurs connectés peuvent consulter le carnet ; les rôles `Éducateur`, `Administrateur` et `Administrateur général` peuvent le modifier ; seul l’administrateur général peut supprimer ce document. Les règles de planning et des comptes conservent leurs droits actuels.

Les indicateurs du carnet sont des tridents, pas des gouttes : les compétences acquises et les niveaux validés sont signalés par un trident vert.

La liste des compétences provient du PDF corrigé `MonCarnetdenatation.pdf` : 72 compétences au total (Jardin Aquatique 8, Boutchou 9, Dragon Blanc 9, Dragon Jaune 11, Dragon Rouge 11, Dragon Argent 12, Dragon Or 12). Chaque nageur peut être évalué directement dans chacun des sept niveaux, sans blocage par la validation du niveau précédent. Le carnet affiche un récapitulatif individuel par enfant ; les encadrants voient celui des nageurs de leurs groupes et l’administrateur général celui de tous les nageurs, avec les statuts et le détail par compétence.

## Limite de sécurité à connaître

L’interface ne montre à un encadrant que ses groupes, mais les règles proposées vérifient le rôle d’encadrant et ne vérifient pas l’appartenance à un groupe côté serveur. Pour une restriction de sécurité forte par groupe, il faudra faire évoluer le modèle de données et les règles avant de donner un accès large aux encadrants.
