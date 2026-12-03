# Projeto WebXR — Quadro elétrico em trilho

Oi! Este é o projeto do Grupo 9 para o Módulo 03. A cena representa um quadro elétrico em escala real e permite observar como as peças se organizam numa hierarquia, como se movem quando estão presas a outra peça e como uma troca de pai pode preservar a posição no mundo.

**Repositório:** [github.com/CaiqueAlex/ProjetoWebXR](https://github.com/CaiqueAlex/ProjetoWebXR)

**Entrega:** `modulo-03` · [apresentação do grupo](grupo09_modulo03.pptx)

## Antes de começar

Você vai precisar de:

- Node.js 18 ou superior;
- npm, que normalmente já vem com o Node.js;
- um navegador atualizado.

Para este projeto, a demonstração em modo de tela é o caminho mais simples e não exige visor. VR e AR dependem de um navegador e de um aparelho compatíveis.

Se quiser conferir se o Node e o npm estão instalados, abra um terminal e rode:

```bash
node --version
npm --version
```

## Baixar e abrir o projeto

Se ainda não tem uma cópia do repositório, clone o projeto e entre na pasta:

```bash
git clone https://github.com/CaiqueAlex/ProjetoWebXR.git
cd ProjetoWebXR
```

Na pasta do projeto, instale as dependências e inicie o servidor:

```bash
npm install
npm run dev
```

Na primeira instalação, o npm baixa o Three.js, o Vite e as ferramentas de TypeScript. Essa etapa pode levar alguns minutos. Não é preciso instalar essas bibliotecas uma por uma.

O Vite mostra no terminal os endereços disponíveis. No mesmo computador, abra normalmente:

```text
https://localhost:5173
```

Se a porta 5173 já estiver ocupada, use o endereço que apareceu no terminal. Para parar o servidor, volte ao terminal e pressione `Ctrl+C`.

### Sobre o HTTPS

O projeto usa o certificado de desenvolvimento do Vite para habilitar testes que precisam de um contexto seguro, como WebXR. O navegador pode avisar que esse certificado local não é confiável. Ao testar no próprio computador, confira que o endereço é o servidor local deste projeto antes de continuar.

Para abrir em outro aparelho na mesma rede, use o endereço HTTPS de rede que o Vite mostrar. O aparelho também precisa confiar no certificado e estar na mesma rede. A equipe ainda não registrou testes em celular ou visor, então considere isso uma configuração a verificar, não uma garantia de que o WebXR vai abrir.

## Como usar a cena

O projeto abre no modo de tela. No quadro você verá peças criadas com formas geométricas simples: quatro disjuntores, dois bornes, o trilho, a bandeja e o barramento. A geometria sem modelos externos ou texturas é intencional neste módulo: o foco é entender a estrutura e o movimento dos objetos.

| Ação | Como fazer | O que acontece |
|---|---|---|
| Girar a câmera | Arraste numa área vazia | A câmera orbita o quadro. |
| Aproximar ou afastar | Use a roda do mouse | A câmera muda a distância até a cena. |
| Pegar e mover uma peça | Clique e arraste o disjuntor ou borne | A mão virtual acompanha o movimento. Solte perto do trilho para tentar encaixar. |
| Deslizar uma peça encaixada | Arraste a peça ao longo do trilho | Ela se move pelo comprimento do trilho e respeita os limites e as peças vizinhas. |
| Desencaixar uma peça | Comece o arraste com `Shift` pressionado | A peça se solta do trilho para poder ser movida livremente. |
| Demonstrar a troca de pai | Pressione `Espaço` ou use o botão “Trocar pai do disjuntor” | O disjuntor móvel alterna entre o trilho e a bandeja. A página mostra a posição no mundo antes e depois. |
| Conferir os casos de fronteira | Pressione `T` ou use “Casos de fronteira” | Seis situações são calculadas e mostram os erros de posição e orientação. |
| Balançar o painel | Pressione `B` | Liga ou desliga o movimento suave do painel. |
| Deslizar o disjuntor automaticamente | Pressione `S` | Liga ou desliga o movimento de ida e volta no trilho. |
| Alternar o LED | Pressione `L` | Muda a cor do LED para demonstração. Isso não valida a montagem elétrica. |

Quando uma tentativa de encaixe é recusada, o ambiente informa o motivo e a peça volta à cena. O barramento ainda não tem regra de encaixe nos terminais, e o LED é manual: a validação automática da tarefa pertence a um módulo posterior.

### Um roteiro curto para conferir a entrega

1. Abra o projeto e identifique os objetos prometidos na especificação.
2. Mova uma peça e observe o que acontece quando ela está presa ao trilho.
3. Use `Espaço` para trocar o pai do disjuntor móvel; compare as posições antes e depois no painel de mensagens.
4. Pressione `T` e veja os resultados numéricos dos casos de fronteira.
5. Localize, dentro da cena, o indicador de custo por quadro.

## O relatório WebXR

O painel no canto superior direito mostra o que o navegador declarou: modos de sessão, recursos opcionais, fontes de entrada e informações de rastreamento disponíveis. O relatório distingue um recurso que não existe ou não foi declarado de um recurso cuja permissão foi negada. A sonda não presume que o aparelho tenha controles ou rastreamento sem consultar a sessão.

Os botões de VR e AR só aparecem quando a sonda encontra suporte para o modo correspondente. O código inclui controles para sessões imersivas e, em AR, hit-test para encontrar uma superfície e ancorar o painel. Neste computador, o Edge não declarou suporte a VR ou AR; essa parte ainda precisa ser conferida num aparelho compatível.

## O indicador de desempenho

O painel de custo aparece dentro da própria cena. Ele informa o regime, o tempo médio e o pico de CPU por quadro, a taxa observada e o teto declarado. As metas atuais são 60 FPS para tela, 30 FPS para AR e 72 FPS para VR.

Na medição registrada neste PC Windows com Microsoft Edge, WebGL2 e DPR 1, a CPU ficou em média em 2,20 ms por quadro, com pico de 3,90 ms. A taxa observada foi 40 FPS: abaixo do alvo de 60 FPS, embora o tempo de CPU tenha ficado abaixo do teto de 16,67 ms. A GPU não é medida pelo indicador, e esse resultado descreve apenas aquela máquina e aquela execução.

## Conferir o código

Para verificar os tipos do TypeScript:

```bash
npm run typecheck
```

Para gerar a versão de produção:

```bash
npm run build
```

O build também executa a verificação de tipos. No estado atual, os dois comandos concluem; o Vite ainda mostra um aviso de que o pacote JavaScript principal passa de 500 KB depois da minificação.

## Onde encontrar cada parte

- `src/scene.ts` cria o quadro, seus objetos, a hierarquia, o encaixe e o movimento por tempo.
- `src/reparentar.ts` faz a troca de pai preservando a transformação no mundo.
- `src/sonda.ts` consulta e apresenta as capacidades WebXR.
- `src/custo.ts` calcula e mostra o custo de CPU, a taxa de quadros e os tetos.
- `src/mao.ts` cria a mão virtual e trata a interação por mouse no modo de tela.
- `src/controllers.ts` trata a seleção com controles em sessões XR.
- `src/ar.ts` cuida do hit-test e da âncora da cena em AR.
- `docs/especificacao.md` registra a tarefa, os objetos, as medidas, os regimes e as decisões do projeto.
- `docs/documentacao.md` explica a implementação e como conferir cada etapa.
- `docs/aparelhos.md` lista os aparelhos e regimes que foram observados.
- `docs/medicoes.md` guarda os números medidos e os tetos definidos.
- `grupo09_modulo03.pptx` é a apresentação da entrega.

## O que já foi conferido e o que falta

O modo de tela abriu neste PC. A troca de pai preserva a posição no mundo e os seis casos de fronteira passaram na verificação registrada. O relatório da sonda e o indicador de custo aparecem na cena.

Ainda falta repetir a demonstração em uma segunda máquina e registrar testes em celular e visor VR/AR. Também faltam a validação automática da montagem, o encaixe do barramento e medições de GPU. A cena deste módulo usa primitivas e materiais simples; modelos e texturas ficam para uma etapa posterior.
