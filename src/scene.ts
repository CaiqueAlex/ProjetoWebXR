import * as THREE from 'three';

export class XRScene {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;

  readonly bancada: THREE.Mesh;
  readonly painelSuporte: THREE.Group;
  readonly trilhoDIN: THREE.Mesh;
  readonly disjuntor: THREE.Mesh;
  readonly suporteAlternativo: THREE.Group;

  constructor() {
    this.scene.background = new THREE.Color(0x101015);

    this.camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.01,
      100
    );
    this.camera.position.set(0, 1.5, 1.2);

    this.addLights();

    const geoBancada = new THREE.BoxGeometry(1.20, 0.80, 0.60);
    const matBancada = new THREE.MeshBasicMaterial({ color: 0x2a2a35, wireframe: false });
    this.bancada = new THREE.Mesh(geoBancada, matBancada);
    this.bancada.position.set(0, 0.40, -0.50);
    this.scene.add(this.bancada);

    this.painelSuporte = new THREE.Group();
    this.painelSuporte.position.set(0, 1.10, -0.60);
    this.scene.add(this.painelSuporte);

    const geoPainel = new THREE.BoxGeometry(0.60, 0.40, 0.05);
    const matPainel = new THREE.MeshBasicMaterial({ color: 0x4a4d52 });
    const painelMesh = new THREE.Mesh(geoPainel, matPainel);
    this.painelSuporte.add(painelMesh);

    const geoTrilho = new THREE.BoxGeometry(0.50, 0.035, 0.01);
    const matTrilho = new THREE.MeshBasicMaterial({ color: 0xaaaaaa });
    this.trilhoDIN = new THREE.Mesh(geoTrilho, matTrilho);
    this.trilhoDIN.position.set(0, 0, 0.03); 
    this.painelSuporte.add(this.trilhoDIN); 

    const geoDisjuntor = new THREE.BoxGeometry(0.018, 0.085, 0.065);
    const matDisjuntor = new THREE.MeshBasicMaterial({ color: 0xef4444 }); 
    this.disjuntor = new THREE.Mesh(geoDisjuntor, matDisjuntor);
    this.disjuntor.position.set(-0.15, 0, 0.035); 
    this.trilhoDIN.add(this.disjuntor); 

    this.suporteAlternativo = new THREE.Group();
    this.suporteAlternativo.position.set(0.30, 0.82, -0.40);
    this.scene.add(this.suporteAlternativo);

    const geoApoio = new THREE.BoxGeometry(0.15, 0.02, 0.15);
    const matApoio = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    this.suporteAlternativo.add(new THREE.Mesh(geoApoio, matApoio));
  }

  private addLights(): void {
    const dir = new THREE.DirectionalLight(0xffffff, 1.0);
    dir.position.set(1, 3, 2);
    this.scene.add(dir);
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  }

  trocarPaiDoDisjuntor(): { posAntes: THREE.Vector3; posDepois: THREE.Vector3 } {
  const posAntes = new THREE.Vector3();
  const posDepois = new THREE.Vector3();

  this.disjuntor.getWorldPosition(posAntes);

  if (this.disjuntor.parent === this.trilhoDIN) {
    this.suporteAlternativo.attach(this.disjuntor);
  } else {
    this.trilhoDIN.attach(this.disjuntor);
  }

  this.disjuntor.getWorldPosition(posDepois);

  return { posAntes, posDepois };
  }

  update(delta: number): void {
    this.painelSuporte.rotation.y = Math.sin(performance.now() / 1500) * 0.1;

    if (this.disjuntor.parent === this.trilhoDIN) {
      this.disjuntor.position.x = Math.sin(performance.now() / 1000) * 0.18;
    }
  }
}
