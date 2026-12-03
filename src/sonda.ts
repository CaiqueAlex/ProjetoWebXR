export type EstadoSonda = 'suportado' | 'nao-suportado' | 'ausente' | 'negado' | 'erro' | 'nao-consultado';
export type EstadoRecurso = 'suportado' | 'ausente' | 'negado' | 'pendente' | 'nao-concedido' | 'erro' | 'nao-consultado';
export type ModoImersivo = 'immersive-vr' | 'immersive-ar';
export type GrausLiberdade = '3DoF' | '6DoF' | 'indeterminado';

export interface FonteEntrada {
  mao: string;
  apontamento: string;
  perfis: string[];
  temPegada: boolean;
}

export interface RelatorioSonda {
  sessoes: Record<'inline' | ModoImersivo, EstadoSonda>;
  recursos: Record<string, EstadoRecurso>;
  entradas: FonteEntrada[];
  grausLiberdade: GrausLiberdade;
  mensagem: string;
}

const OPCIONAIS: Record<ModoImersivo, string[]> = {
  'immersive-vr': ['local-floor', 'bounded-floor'],
  'immersive-ar': ['hit-test', 'local-floor', 'bounded-floor', 'dom-overlay'],
};

const chaveRecurso = (modo: ModoImersivo, recurso: string): string => `${modo}:${recurso}`;

export const relatorioVazio = (): RelatorioSonda => ({
  sessoes: { inline: 'nao-consultado', 'immersive-vr': 'nao-consultado', 'immersive-ar': 'nao-consultado' },
  recursos: Object.fromEntries(
    (Object.entries(OPCIONAIS) as [ModoImersivo, string[]][])
      .flatMap(([modo, recursos]) => recursos.map((recurso) => [chaveRecurso(modo, recurso), 'nao-consultado'])),
  ),
  entradas: [],
  grausLiberdade: 'indeterminado',
  mensagem: 'Aguardando consulta.',
});

async function consultarRecursos(modo: ModoImersivo, relatorio: RelatorioSonda): Promise<void> {
  const recursos = OPCIONAIS[modo];
  try {
    const permissao = await navigator.permissions.query({
      name: 'xr',
      mode: modo,
      requiredFeatures: [],
      optionalFeatures: recursos,
    } as unknown as PermissionDescriptor) as PermissionStatus & { granted?: readonly string[] };

    for (const recurso of recursos) {
      const chave = chaveRecurso(modo, recurso);
      if (permissao.state === 'denied') relatorio.recursos[chave] = 'negado';
      else if (permissao.granted?.includes(recurso)) relatorio.recursos[chave] = 'suportado';
      else if (permissao.state === 'granted') relatorio.recursos[chave] = 'ausente';
      else if (permissao.state === 'prompt') relatorio.recursos[chave] = 'pendente';
    }
  } catch {
    for (const recurso of recursos) relatorio.recursos[chaveRecurso(modo, recurso)] = 'nao-consultado';
  }
}

export async function executarSondaCapacidades(): Promise<RelatorioSonda> {
  const relatorio = relatorioVazio();
  if (!window.isSecureContext) {
    relatorio.sessoes.inline = 'ausente';
    relatorio.sessoes['immersive-vr'] = 'ausente';
    relatorio.sessoes['immersive-ar'] = 'ausente';
    relatorio.mensagem = 'HTTPS: não. O WebXR exige um contexto seguro.';
    return relatorio;
  }
  if (!navigator.xr) {
    relatorio.sessoes.inline = 'ausente';
    relatorio.sessoes['immersive-vr'] = 'ausente';
    relatorio.sessoes['immersive-ar'] = 'ausente';
    relatorio.mensagem = 'A API WebXR não existe neste navegador.';
    return relatorio;
  }

  for (const modo of ['inline', 'immersive-vr', 'immersive-ar'] as const) {
    try {
      const suporta = await navigator.xr.isSessionSupported(modo);
      relatorio.sessoes[modo] = suporta ? 'suportado' : 'nao-suportado';
    } catch (erro) {
      relatorio.sessoes[modo] = erro instanceof DOMException && erro.name === 'SecurityError' ? 'negado' : 'erro';
    }
  }

  await Promise.all((Object.keys(OPCIONAIS) as ModoImersivo[]).map(async (modo) => {
    if (relatorio.sessoes[modo] === 'nao-suportado') {
      for (const recurso of OPCIONAIS[modo]) relatorio.recursos[chaveRecurso(modo, recurso)] = 'ausente';
      return;
    }
    await consultarRecursos(modo, relatorio);
  }));
  relatorio.mensagem = 'A fase 1 consultou os modos e os recursos opcionais. Entre em VR ou AR para ler entradas e rastreamento.';
  return relatorio;
}

export function sondarSessaoAtiva(
  relatorio: RelatorioSonda,
  sessao: XRSession,
  modo: ModoImersivo,
  obterEspaco: () => XRReferenceSpace | null,
  atualizar: () => void,
): (quadro?: XRFrame) => void {
  const observarEntradas = (): void => {
    relatorio.entradas = Array.from(sessao.inputSources, (fonte) => ({
      mao: fonte.handedness,
      apontamento: fonte.targetRayMode,
      perfis: [...fonte.profiles],
      temPegada: fonte.gripSpace !== null,
    }));
  };

  observarEntradas();
  const atualizarSessao = (quadro?: XRFrame): void => {
    const ativos = new Set(Array.from(sessao.enabledFeatures ?? []));
    for (const recurso of OPCIONAIS[modo]) {
      const chave = chaveRecurso(modo, recurso);
      if (ativos.has(recurso)) relatorio.recursos[chave] = 'suportado';
      else if (relatorio.recursos[chave] !== 'ausente' && relatorio.recursos[chave] !== 'negado') {
        relatorio.recursos[chave] = 'nao-concedido';
      }
    }

    const espaco = obterEspaco();
    const pose = quadro && espaco ? quadro.getViewerPose(espaco) : null;
    relatorio.grausLiberdade = !pose ? 'indeterminado' : pose.emulatedPosition ? '3DoF' : '6DoF';
    const entradas = relatorio.entradas.length;
    const estadoPosicao = relatorio.grausLiberdade === 'indeterminado'
      ? 'posição ainda não observada'
      : `posição ${relatorio.grausLiberdade} (${pose?.emulatedPosition ? 'emulada' : 'rastreada'})`;
    relatorio.mensagem = `${entradas} fonte(s) de entrada · ${espaco ? 'espaço de referência disponível' : 'espaço de referência ausente'} · ${estadoPosicao}`;
    atualizar();
  };

  const aoMudarEntradas = (): void => {
    observarEntradas();
    atualizarSessao();
  };
  sessao.addEventListener('inputsourceschange', aoMudarEntradas);
  sessao.addEventListener('end', () => sessao.removeEventListener('inputsourceschange', aoMudarEntradas), { once: true });
  atualizarSessao();

  return (quadro?: XRFrame): void => atualizarSessao(quadro);
}

export function registrarFalhaSessao(relatorio: RelatorioSonda, modo: ModoImersivo, erro: unknown): void {
  const nome = erro instanceof DOMException ? erro.name : 'Erro';
  const recursos = OPCIONAIS[modo].map((recurso) => relatorio.recursos[chaveRecurso(modo, recurso)]);
  if (nome === 'SecurityError' || nome === 'NotAllowedError' || recursos.includes('negado')) {
    relatorio.sessoes[modo] = 'negado';
    relatorio.mensagem = `A permissão para abrir ${modo === 'immersive-ar' ? 'AR' : 'VR'} foi negada.`;
  } else if (nome === 'NotSupportedError' && recursos.includes('ausente')) {
    relatorio.sessoes[modo] = 'nao-suportado';
    relatorio.mensagem = `O aparelho não oferece os recursos necessários para ${modo === 'immersive-ar' ? 'AR' : 'VR'}.`;
  } else {
    relatorio.sessoes[modo] = 'erro';
    relatorio.mensagem = `Não foi possível abrir ${modo === 'immersive-ar' ? 'AR' : 'VR'} (${nome}).`;
  }
}

export function criarPainelRelatorio() {
  const div = document.createElement('div');
  Object.assign(div.style, {
    position: 'fixed', bottom: '10px', left: '10px', width: 'min(430px, 62vw)',
    maxHeight: '38vh', overflowY: 'auto', padding: '10px 14px',
    background: 'rgba(0,0,0,.88)', color: '#b8f5ee', fontFamily: 'system-ui, sans-serif',
    fontSize: '12px', lineHeight: '1.45', borderRadius: '4px', zIndex: '9999',
    pointerEvents: 'none', whiteSpace: 'pre-wrap',
  } as Partial<CSSStyleDeclaration>);
  div.setAttribute('aria-label', 'Relatório de capacidades WebXR');
  div.setAttribute('aria-live', 'polite');
  document.body.appendChild(div);

  return {
    atualizar(relatorio: RelatorioSonda): void {
      const linhas = [
        'SONDA WEBXR · FASES 1 E 2',
        `HTTPS: ${window.isSecureContext ? 'sim' : 'não'}`,
        `Sessões: inline ${relatorio.sessoes.inline} | VR ${relatorio.sessoes['immersive-vr']} | AR ${relatorio.sessoes['immersive-ar']}`,
        'Recursos opcionais:',
        ...Object.entries(relatorio.recursos).map(([nome, estado]) => `${nome.replace('immersive-', '').replace(':', ' / ')}: ${estado}`),
        `Entradas (${relatorio.entradas.length}):`,
        ...(relatorio.entradas.length
          ? relatorio.entradas.map((entrada, i) => `${i + 1}. ${entrada.mao}, ${entrada.apontamento}, pegada ${entrada.temPegada ? 'sim' : 'não'}${entrada.perfis.length ? `, perfis ${entrada.perfis.join(', ')}` : ''}`)
          : ['Ainda não consultadas.']),
        `Graus de liberdade: ${relatorio.grausLiberdade}`,
        relatorio.mensagem,
      ];
      div.textContent = linhas.join('\n');
    },
  };
}
