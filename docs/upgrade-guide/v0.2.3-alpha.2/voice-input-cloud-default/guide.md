---
kind: upgrade-guide
description: "The voice input bundle's recognizer default changes from local SenseVoice to Automatic, which uses ss200052 cloud recognition when a ss200052 account or API key is available."
---
# Voice input recognizes in the cloud by default

English | [中文](guide.zh.md)

## Change

The experimental voice input bundle set `speech-to-text.defaultProvider` to `sensevoice-local`, so recordings were recognized on the machine running GENHAI. It now sets `defaultProvider: auto` with `autoOrder: [deepseek-asr, sensevoice-local]` and adds the ss200052 cloud provider: while a ss200052 account is signed in or a ss200052 API key is configured, recordings are sent to the ss200052 speech recognition API and billed to that credential; otherwise the local SenseVoice provider is used. This affects users who enabled the bundle without choosing a recognizer in its details, have a ss200052 credential, and expect recordings to stay on that machine. A recognizer chosen in the bundle details is kept.

## Migration

1. To keep local recognition, open Plugins, open the Voice input details, and choose SenseVoiceSmall (INT8) local recognition under the recognizer setting. This writes `defaultProvider: sensevoice-local` into the `speech-to-text` entry of the profile patch, `$GENHAI_HOME/profiles/<profile>/cordis.patch.yml`.
2. To confirm, hover the microphone in the composer: the tooltip reads Dictate without cloud recognition, and the details name the local recognizer as the one in use.
