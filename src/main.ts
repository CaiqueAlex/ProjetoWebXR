import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { XRScene, M } from './scene';
import { MaoVirtual } from './mao';
import { setupControllers } from './controllers';
import { setupARHitTest } from './ar';
import { rodarCasosDeFronteira } from './reparentar';
import { IndicadorCusto, TETOS_MS, regimeAtual } from './custo';
import {
  executarSondaCapacidades,
  sondarSessaoAtiva,
  criarPainelRelatorio,
  relatorioVazio,
  registrarFalhaSessao,
  type RelatorioSonda,
} from './sonda';
const container = document.getElementById('app') as HTMLDivElement;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
container.appendChild(renderer.domElement);

const xrScene = new XRScene();

const orbit = new OrbitControls(xrScene.camera, renderer.domElement);
orbit.target.set(0.08, 1.04, -0.5);
orbit.minDistance = 0.25;
orbit.maxDistance = 4;
orbit.update();

window.addEventListener('resize', () => {
  xrScene.camera.aspect = window.innerWidth / window.innerHeight;
  xrScene.camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
const indicador = new IndicadorCusto(renderer);
indicador.mesh.position.set(0, 1.40, -0.55);
xrScene.raiz.add(indicador.mesh);
const ar = setupARHitTest(renderer, xrScene.scene, (ponto) => {
  xrScene.raiz.position.set(ponto.x, ponto.y - M.bancada.a, ponto.z + 0.5);
});
let modoDaSessao: 'immersive-vr' | 'immersive-ar' | null = null;

const controles = setupControllers(
  renderer,
  xrScene.scene,
  xrScene.apanhaveis,
  xrScene.bandeja,
  () => regimeAtual(renderer, modoDaSessao) !== 'ar' || ar.ancorada,
);
const painelSonda = criarPainelRelatorio();
let relatorio: RelatorioSonda = relatorioVazio();
painelSonda.atualizar(relatorio);
let atualizarSondaAtiva: ((quadro?: XRFrame) => void) | null = null;

function criarBotaoSessao(rotulo: string, modo: 'immersive-vr' | 'immersive-ar', esquerda: string): HTMLButtonElement {
  const botao = document.createElement('button');
  botao.textContent = rotulo;
  Object.assign(botao.style, {
    position: 'fixed', bottom: '18px', left: esquerda, width: '150px', padding: '12px 8px',
    border: '1px solid #fff', borderRadius: '4px', background: 'rgba(0,0,0,.72)',
    color: '#fff', font: '600 13px system-ui, sans-serif', cursor: 'pointer', zIndex: '9999',
  } as Partial<CSSStyleDeclaration>);

  let sessaoAtual: XRSession | null = null;
  botao.addEventListener('click', async () => {
    if (sessaoAtual) {
      await sessaoAtual.end();
      return;
    }

    let novaSessao: XRSession | null = null;
    try {
      const opcoes: XRSessionInit = modo === 'immersive-ar'
        ? {
            requiredFeatures: ['hit-test'],
            optionalFeatures: ['local-floor', 'bounded-floor', 'dom-overlay'],
            domOverlay: { root: document.body },
          }
        : { optionalFeatures: ['local-floor', 'bounded-floor'] };
      modoDaSessao = modo;
      novaSessao = await navigator.xr!.requestSession(modo, opcoes);
      novaSessao.addEventListener('end', () => {
        sessaoAtual = null;
        botao.textContent = rotulo;
      }, { once: true });
      renderer.xr.setReferenceSpaceType(modo === 'immersive-ar' ? 'local' : 'local-floor');
      await renderer.xr.setSession(novaSessao);
      sessaoAtual = novaSessao;
      botao.textContent = modo === 'immersive-ar' ? 'PARAR AR' : 'SAIR DA VR';
    } catch (erro) {
      modoDaSessao = null;
      if (novaSessao) void novaSessao.end();
      registrarFalhaSessao(relatorio, modo, erro);
      painelSonda.atualizar(relatorio);
    }
  });

  return botao;
}

executarSondaCapacidades().then((rel) => {
  relatorio = rel;
  painelSonda.atualizar(relatorio);
  if (rel.sessoes['immersive-vr'] === 'suportado') {
    document.body.appendChild(criarBotaoSessao('ENTRAR EM VR', 'immersive-vr', 'calc(50% - 165px)'));
  }
  if (rel.sessoes['immersive-ar'] === 'suportado') {
    document.body.appendChild(criarBotaoSessao('INICIAR AR', 'immersive-ar', 'calc(50% + 15px)'));
  }
});

let fundoOriginal = xrScene.scene.background;
renderer.xr.addEventListener('sessionstart', () => {
  const session = renderer.xr.getSession()!;
  const modo = modoDaSessao ?? (session.environmentBlendMode === 'opaque' ? 'immersive-vr' : 'immersive-ar');
  atualizarSondaAtiva = sondarSessaoAtiva(relatorio, session, modo, () => renderer.xr.getReferenceSpace(), () =>
    painelSonda.atualizar(relatorio),
  );
  if (modo === 'immersive-ar') {
    fundoOriginal = xrScene.scene.background;
    xrScene.scene.background = null;
    xrScene.bancada.visible = false;
    ar.reiniciar();
  }
});
renderer.xr.addEventListener('sessionend', () => {
  atualizarSondaAtiva = null;
  modoDaSessao = null;
  xrScene.scene.background = fundoOriginal;
  xrScene.bancada.visible = true;
  xrScene.raiz.position.set(0, 0, 0);
});
const saida = document.createElement('pre');
Object.assign(saida.style, {
  position: 'fixed', top: '10px', right: '10px', margin: '0', maxWidth: '34vw',
  padding: '8px 12px', background: 'rgba(15,15,25,0.9)', color: '#ddd',
  fontFamily: 'monospace', fontSize: '11px', borderRadius: '4px',
  zIndex: '9999', pointerEvents: 'none', whiteSpace: 'pre-wrap',
} as Partial<CSSStyleDeclaration>);
saida.textContent =
  'MÃO: arraste uma peça para pegá-la e solte perto do trilho · peça no trilho desliza; Shift+arrastar desencaixa\n' +
  'Espaço: trocar pai · T: casos de fronteira · L: LED · B: balanço do painel · S: deslize automático';
document.body.appendChild(saida);

const mao = new MaoVirtual(xrScene.camera, renderer.domElement, orbit, xrScene, renderer, (t) => {
  saida.textContent = t;
  console.log(t);
});
xrScene.scene.add(mao.grupo);

const fmt = (v: THREE.Vector3) => `(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`;

function disparaTrocaDePai(): void {
  const r = xrScene.trocarPaiDoDisjuntor();
  const texto =
    `PASSO 8 — novo pai: ${r.pai}\n` +
    `mundo ANTES : ${fmt(r.posAntes)} m\n` +
    `mundo DEPOIS: ${fmt(r.posDepois)} m\n` +
    `erro: ${r.erroMetros.toExponential(2)} m | ${r.erroGraus.toExponential(2)}°`;
  saida.textContent = texto;
  console.log(texto);
}

function disparaCasosDeFronteira(): void {
  const casos = rodarCasosDeFronteira();
  const linhas = casos.map(
    (c) => `${c.passou ? 'OK   ' : 'FALHA'} ${c.nome}  (${c.erroMetros.toExponential(1)} m, ${c.erroGraus.toExponential(1)}°)`,
  );
  saida.textContent = 'PASSO 8 — casos de fronteira\n' + linhas.join('\n');
  console.table(casos);
}

function botao(rotulo: string, bottom: string, acao: () => void): void {
  const b = document.createElement('button');
  b.innerText = rotulo;
  Object.assign(b.style, {
    position: 'fixed', bottom, right: '10px', padding: '10px 16px',
    background: '#00ffcc', color: '#000', fontWeight: 'bold', border: 'none',
    borderRadius: '4px', cursor: 'pointer', zIndex: '9999',
  } as Partial<CSSStyleDeclaration>);
  b.addEventListener('click', acao);
  document.body.appendChild(b);
}
botao('Trocar pai do disjuntor (Passo 8)', '10px', disparaTrocaDePai);
botao('Casos de fronteira (Passo 8)', '58px', disparaCasosDeFronteira);

let ledLigado = false;
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); disparaTrocaDePai(); }
  if (e.code === 'KeyT') disparaCasosDeFronteira();
  if (e.code === 'KeyL') { ledLigado = !ledLigado; xrScene.setEnergizado(ledLigado); }
  if (e.code === 'KeyB') xrScene.alternarBalanco();
  if (e.code === 'KeyS') xrScene.alternarDeslize();
});
const DELTA_MAX_S = 0.1;
let ultimo = 0;

renderer.setAnimationLoop((tempo: number, frame?: XRFrame) => {
  const t0 = performance.now();
  const intervalo = ultimo === 0 ? 0 : (tempo - ultimo) / 1000;
  ultimo = tempo;

  xrScene.update(Math.min(intervalo, DELTA_MAX_S));
  if (frame) {
    ar.update(frame);
    atualizarSondaAtiva?.(frame);
  }
  controles.update();
  mao.update(Math.min(intervalo, DELTA_MAX_S));
  renderer.render(xrScene.scene, xrScene.camera);

  const cpuMs = performance.now() - t0;
  const regime = regimeAtual(renderer, modoDaSessao);
  if (intervalo > 0) indicador.registrar(cpuMs, intervalo, regime);
});

console.log(
  `[PROJETO XR] Máquina: ${indicador.maquina}\n` +
  `Tetos por regime (ms): tela ${TETOS_MS.tela.toFixed(2)} · AR ${TETOS_MS.ar.toFixed(2)} · VR ${TETOS_MS.vr.toFixed(2)}`,
);
