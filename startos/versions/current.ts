import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.4.0-rc.2:0',
  releaseNotes: {
    en_US: `Updates dsh to 0.4.0-rc.2. Search now covers the text of your conversations, a workspace can hold several folders, and long conversations respond faster. The workflow and Ralph tools were removed upstream.

This package turns off the usage analytics that dsh now sends to DeepSeek by default, and titles are written by the model you chat with unless you choose another.

[Full upstream release notes](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    es_ES: `Actualiza dsh a 0.4.0-rc.2. La búsqueda abarca ahora el texto de tus conversaciones, un espacio de trabajo puede tener varias carpetas y las conversaciones largas responden más rápido. El proyecto original eliminó las herramientas workflow y Ralph.

Este paquete desactiva las analíticas de uso que dsh ahora envía a DeepSeek de forma predeterminada, y los títulos los escribe el modelo con el que chateas, salvo que elijas otro.

[Notas de la versión completas del proyecto original](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    de_DE: `Aktualisiert dsh auf 0.4.0-rc.2. Die Suche umfasst jetzt den Text deiner Unterhaltungen, ein Arbeitsbereich kann mehrere Ordner enthalten, und lange Unterhaltungen reagieren schneller. Die Werkzeuge Workflow und Ralph wurden vom Upstream-Projekt entfernt.

Dieses Paket schaltet die Nutzungsanalysen ab, die dsh jetzt standardmäßig an DeepSeek sendet, und Titel schreibt das Modell, mit dem du chattest, sofern du kein anderes wählst.

[Vollständige Versionshinweise des Upstream-Projekts](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    pl_PL: `Aktualizuje dsh do 0.4.0-rc.2. Wyszukiwanie obejmuje teraz treść rozmów, obszar roboczy może zawierać kilka folderów, a długie rozmowy działają szybciej. Narzędzia workflow i Ralph zostały usunięte w projekcie źródłowym.

Ten pakiet wyłącza analitykę użycia, którą dsh domyślnie wysyła teraz do DeepSeek, a tytuły tworzy model, z którym rozmawiasz, chyba że wybierzesz inny.

[Pełne informacje o wydaniach projektu źródłowego](https://github.com/deepseek-ai/deepseek-harness/releases)`,
    fr_FR: `Met à jour dsh vers 0.4.0-rc.2. La recherche couvre désormais le texte de vos conversations, un espace de travail peut contenir plusieurs dossiers et les longues conversations sont plus réactives. Les outils workflow et Ralph ont été supprimés par le projet d’origine.

Ce paquet désactive les statistiques d’utilisation que dsh envoie désormais à DeepSeek par défaut, et les titres sont rédigés par le modèle avec lequel vous discutez, sauf si vous en choisissez un autre.

[Notes de version complètes du projet d’origine](https://github.com/deepseek-ai/deepseek-harness/releases)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
