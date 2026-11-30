import * as THREE from 'three';
import { createDieMesh } from '../geometry/pieceGeometry.js';

/**
 * Exact target Euler rotations so face `value` (1..6) points straight UP (+Y)
 * for our 20mm printable die (+Y=1, -Y=6, +Z=2, -Z=5, +X=3, -X=4).
 */
const FACE_UP_EULER = {
  1: new THREE.Euler(0, 0, 0),
  2: new THREE.Euler(-Math.PI / 2, 0, 0),
  3: new THREE.Euler(0, 0, Math.PI / 2),
  4: new THREE.Euler(0, 0, -Math.PI / 2),
  5: new THREE.Euler(Math.PI / 2, 0, 0),
  6: new THREE.Euler(Math.PI, 0, 0),
};

export class DiceRoller3D {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'DiceRollerGroup';
    scene.add(this.group);

    this.activeDice = [];
    this.hideTimer = 0;
  }

  /**
   * Launch animated 3D attacker (red) and defender (white) dice right above the board!
   */
  roll(atkValues, defValues) {
    this.clear();

    const allDice = [
      ...atkValues.map((val, i) => ({
        val,
        color: 0xf43f5e,
        pipColor: 0xffffff,
        targetX: -24 - i * 26,
        targetZ: 96,
      })),
      ...defValues.map((val, i) => ({
        val,
        color: 0xf8fafc,
        pipColor: 0x0f172a,
        targetX: 26 + i * 26,
        targetZ: 96,
      })),
    ];

    allDice.forEach((cfg, idx) => {
      const mesh = createDieMesh(cfg.color, cfg.pipColor, 20);

      // Compute final resting quaternion (exact face up + slight natural yaw)
      const faceQuat = new THREE.Quaternion().setFromEuler(FACE_UP_EULER[cfg.val]);
      const yawQuat = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        (Math.random() - 0.5) * 0.5
      );
      const endQuat = yawQuat.multiply(faceQuat);

      const startPos = new THREE.Vector3(cfg.targetX * 0.6, 130 + idx * 14, cfg.targetZ + 40);
      const endPos = new THREE.Vector3(cfg.targetX, 20, cfg.targetZ);

      mesh.position.copy(startPos);
      this.group.add(mesh);

      this.activeDice.push({
        mesh,
        startPos,
        endPos,
        endQuat,
        spinAxis: new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          Math.random() - 0.5
        ).normalize(),
        elapsed: 0,
        duration: 0.68 + idx * 0.06,
      });
    });

    this.hideTimer = 3.2;
  }

  clear() {
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    this.activeDice = [];
    this.hideTimer = 0;
  }

  update(dt) {
    if (this.activeDice.length === 0) return;

    for (const d of this.activeDice) {
      d.elapsed += dt;
      const t = Math.min(1, d.elapsed / d.duration);

      // Horizontal smooth glide
      const easeOut = 1 - Math.pow(1 - t, 3);
      d.mesh.position.x = THREE.MathUtils.lerp(d.startPos.x, d.endPos.x, easeOut);
      d.mesh.position.z = THREE.MathUtils.lerp(d.startPos.z, d.endPos.z, easeOut);

      // Vertical parabolic drop + 2 crisp tabletop bounces
      let y;
      if (t < 0.62) {
        const u = t / 0.62;
        y = THREE.MathUtils.lerp(d.startPos.y, d.endPos.y, u * u);
      } else if (t < 0.84) {
        const u = (t - 0.62) / 0.22;
        y = d.endPos.y + Math.sin(u * Math.PI) * 24;
      } else {
        const u = (t - 0.84) / 0.16;
        y = d.endPos.y + Math.sin(u * Math.PI) * 8;
      }
      d.mesh.position.y = y;

      // Spin rapidly in air, then slerp cleanly to exact winning face on landing
      if (t < 0.72) {
        d.mesh.rotateOnAxis(d.spinAxis, dt * 15);
      } else {
        const s = (t - 0.72) / 0.28;
        d.mesh.quaternion.slerp(d.endQuat, Math.min(1, s * 0.45 + 0.15));
      }
    }

    if (this.hideTimer > 0) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) {
        this.clear();
      }
    }
  }
}
