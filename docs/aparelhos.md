# Aparelhos testados

Cada linha registra somente uma abertura observada. `localhost` conta como contexto seguro para o navegador.

| Aparelho | Regime que abriu | O que não abriu |
|---|---|---|
| PC Windows, Microsoft Edge, WebGL2, DPR 1, teste em `http://localhost:4173` | Tela (`inline`) | VR e AR: `isSessionSupported()` respondeu `nao-suportado`. Visor, controles e celular não foram testados. |
