# Medições de desempenho

O indicador usa uma janela móvel dos últimos 120 quadros. A leitura abaixo foi feita na cena parada após 11 segundos.
É um registro desta máquina e deste navegador, não uma estimativa para outros aparelhos.

## Registro usado no slide 7

- Máquina: PC Windows; Microsoft Edge; WebGL2; `Win32`; DPR 1; `http://localhost:4173`
- Regime: tela (`inline`)
- CPU média: 2,20 ms
- CPU pico: 3,90 ms
- Taxa observada: 40,0 FPS
- Data: 02/12/2026
- Resultado: CPU abaixo do teto de 16,67 ms; a taxa observada ficou abaixo do alvo de 60 FPS.
- Limite: mede CPU e taxa entre quadros; o tempo de GPU não é consultado.

## Tetos declarados

- Tela: 16,67 ms por quadro (60 FPS)
- AR: 33,33 ms por quadro (30 FPS)
- VR: 13,89 ms por quadro (72 FPS)

O valor médio e o pico vêm do painel de custo dentro da cena. A máquina aparece no mesmo painel. Em apresentações,
use este registro no slide 7 e mantenha a ressalva sobre a taxa de 40 FPS.
