# Projeto WebXR — Quadro elétrico em trilho

Grupo 9 · Módulo 03 · etiqueta `modulo-03`

Repositório: [github.com/CaiqueAlex/ProjetoWebXR](https://github.com/CaiqueAlex/ProjetoWebXR)

Aplicação em Three.js e TypeScript para montar componentes de um quadro elétrico. A cena demonstra hierarquia de objetos, movimento por relação entre pai e filho, troca de pai preservando a transformação no mundo, animação por tempo e consulta das capacidades WebXR.

## Executar

Requer Node.js 18 ou superior.

```bash
npm install
npm run dev
```

Abra o endereço HTTPS informado pelo Vite, normalmente `https://localhost:5173`. Para testar em outro aparelho na mesma rede, use o endereço de rede HTTPS exibido pelo Vite.

```bash
npm run typecheck
npm run build
```

## Interação no modo de tela

- Arraste no espaço vazio para orbitar a câmera.
- Arraste um componente para movê-lo; sobre o trilho, ele desliza ao longo dele.
- Use `Shift` ao pegar uma peça no trilho para soltá-la.
- `Espaço` troca o pai do disjuntor móvel entre o trilho e a bandeja.
- `T` executa os casos de fronteira da troca de pai e mostra os erros numéricos.
- `B` liga ou desliga o balanço do painel.
- `S` liga ou desliga o deslize automático do disjuntor.
- `L` liga ou desliga o LED.

## Regimes e capacidades

O regime de tela (`inline`) foi aberto neste PC. A sonda consulta o navegador e mostra na página os regimes declarados, recursos opcionais, fontes de entrada e graus de liberdade. Uma capacidade ausente é registrada separadamente de uma capacidade negada.

O código também implementa pedidos de sessão VR e AR, controles, hit-test e âncora. Neste teste, o Edge não declarou suporte a VR ou AR. Nenhum celular ou visor físico foi testado; não há registro de funcionamento nesses aparelhos.

## Desempenho observado

Registro em PC Windows com Microsoft Edge, WebGL2 e DPR 1, no modo de tela: CPU média de 2,20 ms, pico de 3,90 ms e taxa observada de 40 FPS. O custo de CPU ficou abaixo do teto de 16,67 ms; a taxa ficou abaixo do alvo de 60 FPS. A GPU não foi medida. O resultado pertence a essa máquina e a essa execução.

Consulte [docs/aparelhos.md](docs/aparelhos.md) e [docs/medicoes.md](docs/medicoes.md) para o registro observado e os regimes ainda não verificados.

## Apresentação

O deck da entrega está em [`grupo09_modulo03.pptx`](grupo09_modulo03.pptx). Ele apresenta a tarefa, os regimes, a sonda, a árvore de cena, a prova numérica do reparenting e a medição de desempenho.

## Código e documentação

- `src/scene.ts` — objetos, hierarquia, encaixe, queda e estado da montagem.
- `src/reparentar.ts` — troca de pai preservando a transformação no mundo.
- `src/sonda.ts` — consulta e relatório das capacidades WebXR.
- `src/custo.ts` — custo de CPU, taxa de quadros e tetos por regime.
- `src/mao.ts` — mão virtual e interação por mouse no modo de tela.
- `src/controllers.ts` — controles de VR e AR.
- `src/ar.ts` — hit-test e âncora para AR.
- `docs/especificacao.md` — tarefa, dimensões, regras, regimes, orçamento e decisões.
- `docs/documentacao.md` — estrutura interna, verificações e origem dos slides.
- `docs/aparelhos.md` — tabela dos aparelhos e regimes observados.
- `docs/medicoes.md` — medição registrada e tetos declarados.

## Limites atuais

A demonstração verificada foi no modo de tela deste PC. A execução em uma segunda máquina, em celular e em visor VR/AR ainda precisa ser registrada pela equipe. A cena usa formas primitivas sem texturas, conforme o escopo do Módulo 03. O indicador mede CPU e taxa de quadros; não mede GPU.
