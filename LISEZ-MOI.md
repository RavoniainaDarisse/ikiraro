# Reçu Ikiraro Tsara — version Android (APK)

## Obtenir l'APK sans rien installer (GitHub)
1. Créez un dépôt GitHub et envoyez-y tout ce dossier.
2. Onglet **Actions** > **Build APK** > **Run workflow**.
3. Quand c'est vert, téléchargez l'artefact **recu-ikiraro-apk** (zip contenant app-debug.apk).
4. Copiez l'APK sur le téléphone et installez-le (autoriser les sources inconnues).

## Ou construire sur votre PC
Prérequis : Node 20+, JDK 21, Android Studio (SDK).
    npm run build:apk
APK : android/app/build/outputs/apk/debug/app-debug.apk

## Imprimer sur mini imprimante 58 mm (Bluetooth)
Le bouton Imprimer ouvre la boîte d'impression Android. Pour que votre
imprimante y apparaisse, installez son application / service d'impression
(ex. "RawBT" ou l'app du fabricant), appairez-la en Bluetooth, puis choisissez-la
dans la boîte d'impression. Le papier est réglé sur 58 ou 80 mm automatiquement.

## Modifier l'app
Éditez les fichiers dans www/ puis relancez le build.
