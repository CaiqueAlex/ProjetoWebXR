# Especificação do Projeto: Quadro Elétrico em Trilho

## Bloco A — A cena

### Seção 1. Identificação do grupo e da cena
* **Nome do grupo:** Grupo 9
* **Integrantes:** Emerson Caique, Hugo Pacheco, Caua dos Santos, José Victor
* **Cena escolhida:** Quadro elétrico em trilho.
* **Resumo em uma frase:** Um painel elétrico onde a pessoa ajusta e encaixa componentes sobre um trilho metálico para completar a montagem e energizar o circuito.
* **Justificativa da escolha:** O trilho reduz o movimento de cada peça encaixada a um eixo, o que limita o custo da manipulação. A parte mais trabalhosa passa a ser manter a peça presa ao trilho, permitir o deslizamento e preservar sua pose ao trocar de pai.
* **Armadilha da cena e mitigação:** Caixas simples podem não deixar claro por que um objeto pertence ao painel, ao trilho ou à bandeja. No Módulo 03, a equipe usa formas primitivas em escala real e parentescos com razão física; ativos externos ficam para um módulo posterior e só entram com fonte e licença conferidas.

### Seção 2. O que a pessoa faz ali
A pessoa organiza disjuntores e bornes no trilho DIN, desliza as peças presas ao longo dele e coloca o barramento sobre os terminais. A tarefa estará concluída quando as peças estiverem alinhadas, o barramento cobrir os terminais previstos e o LED indicar o resultado. No Módulo 03, o ambiente demonstra a hierarquia, a movimentação e o reparenting; a validação completa da montagem ainda não está implementada.

* **O que faz com as mãos:** A pessoa segura, orienta e desliza componentes. Na demonstração de tela, o mouse representa esse movimento.
* **O que muda com o visor:** A pessoa pode olhar para o painel de outros ângulos e apontar com controles rastreados. A inspeção angular é uma hipótese da experiência; precisa ser confirmada no visor.
* **O que a câmera prova na mesa de verdade (AR):** O hit-test encontra uma superfície e ancora o painel nela. Ao mover o aparelho, a equipe confere se a cena permanece registrada à mesa; este estágio não mede nivelamento nem colisão física.
* **Que número pode variar:** O painel mostra o custo médio/pico de CPU por quadro e a taxa observada, comparados ao teto declarado para o regime. Se o laço contasse quadros em vez de segundos, a mesma ação avançaria mais em 144 Hz do que em 30 Hz.

### Seção 3. Inventário de objetos

| Objeto | Quantos | Origem | Move? | Observação |
| :--- | :--- | :--- | :--- | :--- |
| **Painel** | 1 | Forma primitiva criada por código | Não | Placa de suporte vertical. |
| **Trilho DIN** | 1 | Forma primitiva criada por código | Não | Filho do painel; recebe as peças encaixadas. |
| **Disjuntor** | 4 | Formas primitivas criadas por código | Sim | Compartilham a mesma geometria base; detalhes simples também são primitivas. |
| **Borne** | 2 | Formas primitivas criadas por código | Sim | Compartilham a mesma geometria base. |
| **Barramento** | 1 | Forma primitiva criada por código | Sim | Começa na bandeja; o encaixe nos terminais ainda não está implementado. |
| **LED da tarefa** | 1 | Esfera criada por código | Não | Muda de cor pela tecla `L`; ainda não valida a montagem. |
| **Bancada** | 1 | Forma primitiva criada por código | Não | Apoio fixo, ocultado durante AR. |
| **Bandeja** | 1 | Formas primitivas criadas por código | Não | Apoia o barramento e serve como destino do reparenting. |
| **Cenografia fixa** | 1 grupo | Instâncias de formas primitivas criadas por código | Não | Moldura, segunda fila e canaletas; não são peças da tarefa. |
| **Indicador de custo** | 1 | Texto desenhado em canvas durante a execução | Não | Painel técnico dentro da cena; não é textura de um componente. |

O inventário contém 10 objetos do domínio (painel, trilho, quatro disjuntores, dois bornes, barramento e LED), além dos apoios, da cenografia e do indicador. Não há modelos ou imagens de terceiros no repositório nesta etapa.

### Seção 4. O espaço e as escalas
* **Dimensões do ambiente:** O painel mede $0,60\text{ m} \times 0,40\text{ m} \times 0,05\text{ m}$ e o trilho mede $0,50\text{ m}$ de comprimento.
* **Dimensões dos objetos:** Cada disjuntor mede $0,018\text{ m} \times 0,085\text{ m} \times 0,065\text{ m}$. Cada borne mede $0,012\text{ m} \times 0,060\text{ m} \times 0,045\text{ m}$.
* **Local de apoio:** O painel começa apoiado verticalmente na bancada; a bandeja fica ao lado. No AR, a bancada virtual some e o painel é ancorado sobre uma superfície detectada.
* **Duas escalas legítimas:** Sim, ambas usam escala 1:1. O AR não oferece ajuste de tamanho. O painel fica com a base a $0,90\text{ m}$ e o centro a $1,10\text{ m}$ do piso virtual.

---

## Bloco B — As regras

### Seção 5. As ações do usuário

| Ação | O que a pessoa faz | O que o sistema faz | Se não puder |
| :--- | :--- | :--- | :--- |
| **Apontar** | Passa o mouse ou aponta o controle para uma peça. | A peça recebe realce amarelo. | O cursor não muda; nenhum objeto é selecionado. |
| **Apanhar** | Arrasta a peça com o mouse ou aperta o gatilho do controle. | A peça muda de pai para a mão virtual ou para o controle. | A peça permanece no lugar; o relatório da sonda indica se existe fonte de entrada. |
| **Deslizar** | Arrasta uma peça que já está no trilho. | A posição muda apenas no eixo longitudinal do trilho e respeita as peças vizinhas. | O limite do trilho ou outra peça bloqueia o movimento. `Shift` e arraste desencaixa a peça no modo de tela. |
| **Encaixar** | Solta um disjuntor ou borne perto do trilho, na orientação correta. | A peça vira filha do trilho e é alinhada ao ponto de encaixe. | O sistema informa o motivo e a peça cai até a bancada ou bandeja. O barramento ainda não encaixa. |

### Seção 6. A tarefa e sua validação
* **Estado inicial observado no Módulo 03:** Os quatro disjuntores e os dois bornes começam no trilho; o barramento começa na bandeja; o LED começa apagado. A cena é preparada assim para demonstrar os parentescos e o movimento.
* **Estado final desejado para a tarefa:** Quatro disjuntores e dois bornes encaixados sem sobreposição; barramento cobrindo os terminais previstos; LED verde após validação.
* **Ordem das etapas:** Semi-rígida. 
  1. Os disjuntores e bornes podem ser encaixados no trilho em qualquer ordem lateral.
  2. O barramento **só pode** ser encaixado após ao menos 2 disjuntores estarem alinhados lado a lado no trilho.
* **Validação do sistema:** Ainda não implementada. No Módulo 03, a tecla `L` liga o LED manualmente; ela não confirma a tarefa. O encaixe do barramento e a verificação do estado final ficam para um módulo posterior.

### Seção 7. Regras de encaixe e tolerâncias
* **Tolerância de posição:** A distância entre a peça e o eixo central do trilho precisa ser de no máximo $3\text{ cm}$; a peça também precisa caber no comprimento disponível.
* **Tolerância angular:** O desvio em relação à orientação do trilho precisa ser de no máximo $10^\circ$.
* **Espaço entre peças:** O código recusa sobreposição e deixa ao menos $0,5\text{ mm}$ entre peças vizinhas.
* **Raciocínio e teste:** $3\text{ cm}$ e $10^\circ$ são limites iniciais explícitos. O código testa distância e orientação; a equipe ainda precisa calibrá-los em aparelhos reais. A folga de $2\text{ mm}$ entre peças alinhadas é usada na disposição inicial.

### Seção 8. Retorno ao usuário
* **Objeto mirado:** O material recebe um realce amarelo.
* **Objeto apanhado:** O material recebe um realce azul; a mão virtual fecha.
* **Encaixe aceito:** A peça encaixa e uma mensagem informa `Encaixe aceito`.
* **Encaixe recusado:** A mensagem informa o motivo; a peça volta à cena e cai até um apoio.
* **Tarefa concluída:** Ainda não há validação automática. `L` alterna a cor do LED para demonstração.
* **O que falta:** Não há sons, vibração, contorno dedicado, partículas ou indicador de conclusão automática nesta etapa.

---

## Bloco C — A máquina

### Seção 9. Os três regimes

| Aspecto | Na tela (janela) | No visor (VR) | Pela câmera (AR) |
| :--- | :--- | :--- | :--- |
| **Espaço de referência** | Câmera orbital em torno da origem virtual. | Espaço XR local do visor, com referência ao piso quando concedida. | Espaço local da sessão AR. |
| **O que é rastreado** | Mouse e teclado; sem rastreamento da cabeça. | Pose do visor e fontes de entrada que a sessão declarar. | Pose do aparelho e superfícies que o hit-test encontrar. |
| **Como a cena é registrada** | Em coordenadas fixas da janela; a câmera orbita o painel. | O ambiente virtual ocupa a visão do visor. | O primeiro toque coloca a raiz do painel no ponto encontrado na mesa real. |
| **Como se age** | Arraste com mouse; o clique em área vazia orbita a câmera. | Raio e gatilho de controle; a peça segue o controle e volta à bandeja ao soltar. | O primeiro toque ancora; os toques seguintes usam a fonte de entrada da sessão. |
| **Escala** | 1:1 no mundo virtual. | 1:1; painel entre $0,90$ e $1,30\text{ m}$ do piso virtual. | 1:1 sobre a superfície; sem ajuste de tamanho. |
| **O que não existe** | Rastreamento espacial real. | Cursor de mouse e enquadramento orbital. | Fundo virtual opaco e detecção de colisão entre a cena e objetos reais. |

Na tela, o mundo de quem observa não muda. VR substitui o campo de visão pelo ambiente virtual. AR mantém a imagem da câmera e coloca o painel sobre uma superfície detectada. As sessões são opcionais; somente o modo de tela foi observado até agora.

### Seção 10. Orçamento e desempenho
* **Contagem do domínio:** 10 objetos (1 painel, 1 trilho, 4 disjuntores, 2 bornes, 1 barramento e 1 LED). A cena ainda contém bancada, bandeja, cenografia fixa, mão ou controles e o indicador de custo.
* **Meta de fluidez:** 
  * *Desktop:* 60 FPS estáveis.
  * *AR (Celular):* 30 FPS estáveis.
  * *VR (Visor):* 72 FPS mínimos para evitar enjoo (*motion sickness*).
* **Repetição e geometria:** Os quatro disjuntores compartilham a mesma geometria `BoxGeometry`; os dois bornes também. Não há modelos importados nem texturas nos componentes. As peças usam cores simples; a cenografia repete primitivas com `InstancedMesh`. O canvas do indicador de custo é gerado durante a execução.
* **Ordem de degradação se a taxa cair:**
  1. Reduzir primeiro os detalhes da cenografia fixa.
  2. Diminuir a resolução de renderização do monitor.
  3. Reduzir ou ocultar luzes auxiliares.

Essa ordem está declarada, mas a degradação ainda não é automática.

### Seção 11. Erros, limites e degradação
* **Aparelho não suporta uma sessão:** A sonda não cria o botão daquele regime; o modo de tela continua disponível e o relatório mostra `nao-suportado` ou `ausente`.
* **Permissão de AR negada:** O botão registra a falha no relatório. A pessoa pode tentar novamente ou continuar no modo de tela.
* **Perda de rastreamento:** Se o hit-test deixa de encontrar uma superfície, o retículo some. A cena permanece na última âncora; ainda não há aviso de busca nem redução de opacidade.
* **Pessoa sai do espaço útil:** Não há limite de alcance nem retorno automático implementado nesta etapa. A peça pode ser solta pelo controle ou pelo mouse.

---

## Bloco D — O trabalho

### Seção 12. Ativos, formatos e licenças

| Arquivo | Origem | Licença | Endereço / Fonte |
| :--- | :--- | :--- | :--- |
| `src/scene.ts` | Formas primitivas e cores criadas pelo Grupo 9 | Autoria do grupo; sem ativo de terceiro | Código do repositório |
| `src/custo.ts` | Texto do indicador desenhado em canvas durante a execução | Autoria do grupo; sem arquivo externo | Código do repositório |
| Geometrias e controles Three.js | Biblioteca Three.js | MIT | `https://github.com/mrdoob/three.js` |

Nenhum arquivo `.gltf`, `.glb`, textura ou áudio externo está incluído ou carregado no Módulo 03. A equipe escolherá e registrará ativos externos antes de usá-los em um módulo posterior.

### Seção 13. Plano de construção por blocos
* **Módulo 01 — decisão e especificação:** Cena, tarefa, inventário, medidas, regras e regimes registrados neste documento.
* **Módulo 02 — sonda:** Consulta dos modos de sessão, recursos opcionais, entradas e posição rastreada; relatório mostrado no próprio aparelho.
* **Módulo 03 — estrutura:** Formas primitivas em escala real, hierarquia de objetos, reparenting, atualização por tempo e indicador de custo. A troca de pai e os casos de fronteira podem ser conferidos no modo de tela.
* **Módulo posterior — montagem completa:** Validação final, encaixe do barramento, retorno sonoro e háptico, recuperação de rastreamento e otimização após medições.

### Seção 14. Riscos e decisões em aberto
* **Riscos mapeados:**
  * *Peça oscilar no trilho:* O código fixa as coordenadas transversais ao encaixar; a equipe ainda deve conferir o arraste em tela e em visor.
  * *Taxa abaixo do alvo:* No PC Windows usado na revisão foram observados 40 FPS, abaixo do alvo de 60, embora o custo médio de CPU tenha ficado em 2,20 ms. A medição não separa o tempo de GPU. Celular e visor ainda não têm medições.
  * *Perda de rastreamento em AR:* A âncora permanece na última posição, mas não há aviso para a pessoa.
* **Decisões alteradas desde o Módulo 01:**

  | Decisão anterior | Decisão atual | Motivo e efeito |
  | :--- | :--- | :--- |
  | Usar modelos externos para disjuntores e bornes. | No Módulo 03, usar formas primitivas criadas por código, sem texturas ou materiais trabalhados. | O objetivo deste módulo é conferir a árvore e as transformações; modelos externos esconderiam essa estrutura e antecipariam o módulo de ativos. |
  | Colocar o painel com a base a $1,50\text{ m}$ e permitir escala de AR ajustável. | Usar escala 1:1 nos três regimes e colocar a base a $0,90\text{ m}$. O AR ancora a raiz sem fator de escala. | A bancada tem topo a $0,90\text{ m}$; a altura atual alinha o painel ao apoio sem transformação extra. |
  | Iniciar com as peças espalhadas na bancada. | Iniciar os disjuntores e bornes no trilho; manter o barramento na bandeja. | Assim o primeiro estado mostra parentescos reais e a troca de pai. A tarefa completa continua descrita, mas sua validação fica para um módulo posterior. |
* **Decisões em aberto:** Confirmar as tolerâncias de $3\text{ cm}$ e $10^\circ$ com usuários; escolher e registrar ativos com licença se o próximo módulo exigir modelos; verificar VR e AR em aparelhos reais e investigar a taxa de 40 FPS observada em tela.
* **Uso de inteligência artificial:** Uma ferramenta de IA foi usada para revisar inconsistências entre o código, a especificação e o roteiro, e para apoiar a revisão textual. O Grupo 9 deve conferir as mudanças, explicar cada decisão e registrar as medições feitas nos próprios aparelhos.
