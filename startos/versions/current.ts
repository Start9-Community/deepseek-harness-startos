import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { dshHome } from '../utils'

export const current = VersionInfo.of({
  version: '0.4.0-rc.2:0',
  releaseNotes: {
    en_US: `Updates dsh to 0.4.0-rc.2. Search now covers the text of your conversations, a workspace can hold several folders, and long conversations respond faster. The workflow and Ralph tools were removed upstream.

This package turns off the usage analytics that dsh now sends to DeepSeek by default. Titles and other tasks that use the automatic auxiliary model stay with the conversation's model unless you choose another.

**Back up the service before updating.** This release changes the workspace format. Returning to 0.3 requires a backup taken before the update.

[Full upstream release notes](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    es_ES: `Actualiza dsh a 0.4.0-rc.2. La búsqueda abarca ahora el texto de tus conversaciones, un espacio de trabajo puede tener varias carpetas y las conversaciones largas responden más rápido. El proyecto original eliminó las herramientas workflow y Ralph.

Este paquete desactiva las analíticas de uso que dsh ahora envía a DeepSeek de forma predeterminada. Los títulos y las demás tareas que usan el modelo auxiliar automático conservan el modelo de la conversación, salvo que elijas otro.

**Haz una copia de seguridad del servicio antes de actualizar.** Esta versión cambia el formato de los espacios de trabajo. Para volver a la versión 0.3 necesitas una copia anterior a la actualización.

[Notas de la versión completas del proyecto original](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    de_DE: `Aktualisiert dsh auf 0.4.0-rc.2. Die Suche umfasst jetzt den Text deiner Unterhaltungen, ein Arbeitsbereich kann mehrere Ordner enthalten, und lange Unterhaltungen reagieren schneller. Die Werkzeuge Workflow und Ralph wurden vom Upstream-Projekt entfernt.

Dieses Paket schaltet die Nutzungsanalysen ab, die dsh jetzt standardmäßig an DeepSeek sendet. Titel und andere Aufgaben mit automatischer Hilfsmodellauswahl verwenden das Modell der Unterhaltung, sofern du kein anderes wählst.

**Sichere den Dienst vor dem Update.** Diese Version ändert das Format der Arbeitsbereiche. Für die Rückkehr zu 0.3 brauchst du eine Sicherung von vor dem Update.

[Vollständige Versionshinweise des Upstream-Projekts](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    pl_PL: `Aktualizuje dsh do 0.4.0-rc.2. Wyszukiwanie obejmuje teraz treść rozmów, obszar roboczy może zawierać kilka folderów, a długie rozmowy działają szybciej. Narzędzia workflow i Ralph zostały usunięte w projekcie źródłowym.

Ten pakiet wyłącza analitykę użycia, którą dsh domyślnie wysyła teraz do DeepSeek. Tytuły i inne zadania korzystające z automatycznego wyboru modelu pomocniczego używają modelu rozmowy, chyba że wybierzesz inny.

**Utwórz kopię zapasową usługi przed aktualizacją.** Ta wersja zmienia format obszarów roboczych. Powrót do wersji 0.3 wymaga kopii sprzed aktualizacji.

[Pełne informacje o wydaniach projektu źródłowego](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    fr_FR: `Met à jour dsh vers 0.4.0-rc.2. La recherche couvre désormais le texte de vos conversations, un espace de travail peut contenir plusieurs dossiers et les longues conversations sont plus réactives. Les outils workflow et Ralph ont été supprimés par le projet d’origine.

Ce paquet désactive les statistiques d’utilisation que dsh envoie désormais à DeepSeek par défaut. Les titres et les autres tâches qui utilisent le modèle auxiliaire automatique conservent le modèle de la conversation, sauf si vous en choisissez un autre.

**Sauvegardez le service avant la mise à jour.** Cette version modifie le format des espaces de travail. Revenir à la version 0.3 nécessite une sauvegarde antérieure à la mise à jour.

[Notes de version complètes du projet d’origine](https://github.com/deepseek-ai/deepseek-harness/releases)`,
  },
  migrations: {
    up: async ({ effects }) => {
      await sdk.SubContainer.withTemp(
        effects,
        { imageId: 'main' },
        sdk.Mounts.of().mountVolume({
          volume: sdk.volumes.main,
          subpath: null,
          mountpoint: '/data',
          readonly: false,
        }),
        'migrate-profile-v0-4',
        async (sub) => {
          await sub.execFail(['node', '/app/migrate-profile-v0.4.mjs', dshHome])
        },
      )
    },
    down: IMPOSSIBLE,
  },
})
