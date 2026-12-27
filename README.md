# Houdhoud

Application gratuite pour apprendre l'arabe en partant de zéro (littéraire et coranique) et écouter le Coran verset par verset.

Ouvrir l'appli : https://moradgh486-ops.github.io/houdhoud/

## Sources
- Récitation : Saad Al-Ghamdi, lue depuis mp3quran.net
- Texte coranique : Noble Qur'an Encyclopedia, via quran-json
- Traduction : Muhammad Hamidullah, via tanzil.net
- Explications : Al-Mukhtasar (tafsir abrégé), traduction française, QuranEnc.com, version 1.0.0, texte non modifié
- Sens lu en français : Youssouf Leclerc, via Islamic Network
- Voix des lettres et des mots : voix de synthèse

Ces contenus appartiennent à leurs auteurs.

## Modifier l'appli
Après chaque changement, lancer `python3 outils/version.py` pour que les téléphones reçoivent la mise à jour.

## Tri photos
Le dossier `tri-photos/` est une appli indépendante : elle repère les doublons, les photos ressemblantes, floues ou ratées. Tout se passe sur l'appareil, aucune photo n'est envoyée. La suppression directe demande Chrome (Android ou ordinateur) et l'adresse `…/houdhoud/tri-photos/`.
