import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { useSimStore } from '../store/useSimStore';
import * as THREE from 'three';

const normalize = (v) => {
    let m = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return m === 0 ? [0, 0, 0] : [v[0] / m, v[1] / m, v[2] / m];
};

const MillerPlaneRenderer = () => {
    const { millerPlane, mat } = useSimStore();

    if (!millerPlane.active) return null;

    let n;
    if (mat === 'HCP') {
        n = normalize([millerPlane.h, (millerPlane.h + 2 * millerPlane.k) / Math.sqrt(3), millerPlane.l * (1 / 1.633)]);
    } else if (mat === 'BCT') {
        n = normalize([millerPlane.h, millerPlane.k, millerPlane.l / 1.2]);
    } else {
        n = normalize([millerPlane.h, millerPlane.k, millerPlane.l]);
    }

    if (n[0] === 0 && n[1] === 0 && n[2] === 0) n = [0, 1, 0];

    const quaternion = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(n[0], n[1], n[2])
    );

    return (
        <mesh quaternion={quaternion}>
            <planeGeometry args={[8, 8]} />
            <meshStandardMaterial color="#a855f7" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} roughness={0.35} metalness={0.15} />
        </mesh>
    );
};

const AtomInstanced = () => {
    const store = useSimStore();
    const meshRef = useRef();
    const dummy = new THREE.Object3D();

    useFrame(({ clock }) => {
        store.updateFrame();
        const time = clock.getElapsedTime();
        const vibAmp = (store.temp / 1800) * 0.15;

        const planes = store.getPlaneData();
        const sys = planes[store.planeIdx];
        const n = normalize(sys.n);
        const u = normalize(sys.u);

        let customN = [0, 0, 0];
        if (store.millerPlane.active) {
            if (store.mat === 'HCP') customN = normalize([store.millerPlane.h, (store.millerPlane.h + 2 * store.millerPlane.k) / Math.sqrt(3), store.millerPlane.l * (1 / 1.633)]);
            else if (store.mat === 'BCT') customN = normalize([store.millerPlane.h, store.millerPlane.k, store.millerPlane.l / 1.2]);
            else customN = normalize([store.millerPlane.h, store.millerPlane.k, store.millerPlane.l]);
        }

        let visualD = store.diffCoeff * 2e7;
        let jumpProb = Math.min(visualD, 0.8);
        let stepSize = Math.sqrt(visualD) * 0.1;

        let currentTracerDist = store.tracerDist;

        store.atoms.forEach((atom, i) => {
            if (visualD > 0.001 && Math.random() < jumpProb) {
                atom.ox += (Math.random() - 0.5) * stepSize;
                atom.oy += (Math.random() - 0.5) * stepSize;
                atom.oz += (Math.random() - 0.5) * stepSize;
            }

            let vx = Math.sin(time * 5 + atom.phase) * vibAmp;
            let vy = Math.cos(time * 5 + atom.phase) * vibAmp;
            let vz = Math.sin(time * 10 + atom.phase) * vibAmp;

            let wx = atom.ox + vx;
            let wy = atom.oy + vy + (store.elasticStrain * 2.5 * atom.oy);
            let wz = atom.oz + vz;

            let dist = atom.ox * n[0] + atom.oy * n[1] + atom.oz * n[2];
            let isOnPlane = Math.abs(dist) < 0.15;

            let isCustomSlice = false;
            if (store.millerPlane.active) {
                let distCustom = atom.ox * customN[0] + atom.oy * customN[1] + atom.oz * customN[2];
                isCustomSlice = Math.abs(distCustom) < 0.2;
            }

            if (store.isBrittle && store.isYielding && dist > 0.05) {
                wx += n[0] * store.plasticStrain * 2; wy += n[1] * store.plasticStrain * 2; wz += n[2] * store.plasticStrain * 2;
            } else if (store.mode === 'twin' && store.isYielding && dist > 0) {
                wx += u[0] * store.plasticStrain * dist * 1.5; wy += u[1] * store.plasticStrain * dist * 1.5; wz += u[2] * store.plasticStrain * dist * 1.5;
            } else if (dist > 0.05) {
                wx += u[0] * store.plasticStrain; wy += u[1] * store.plasticStrain; wz += u[2] * store.plasticStrain;
            }

            let isTracer = (i === store.tracerIndex);

            dummy.position.set(wx, wy, wz);
            dummy.scale.setScalar(isTracer ? 0.35 : (atom.t === 0 ? 0.2 : 0.15));
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);

            if (isTracer) {
                currentTracerDist = Math.sqrt(Math.pow(atom.ox - atom.startX, 2) + Math.pow(atom.oy - atom.startY, 2) + Math.pow(atom.oz - atom.startZ, 2));
            }

            let color = new THREE.Color('#60a5fa');
            if (isTracer) color.set('#34d399');
            else if (atom.isSolute) color.set('#f59e0b');
            else if (dist > 0.05) color.set('#f43f5e');

            if (isCustomSlice && !isTracer) color.set('#c084fc');
            else if (isOnPlane && !atom.isSolute && !store.millerPlane.active && !isTracer) color.set('#22d3ee');

            meshRef.current.setColorAt(i, color);
        });

        meshRef.current.instanceMatrix.needsUpdate = true;
        meshRef.current.instanceColor.needsUpdate = true;

        if (Math.abs(currentTracerDist - store.tracerDist) > 0.1) {
            useSimStore.setState({ tracerDist: currentTracerDist });
        }
    });

    if (store.atoms.length === 0) return null;

    return (
        <instancedMesh ref={meshRef} args={[null, null, store.atoms.length]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial roughness={0.16} metalness={0.82} envMapIntensity={1.28} />
        </instancedMesh>
    );
};

export default function CrystalCanvas() {
    return (
        <Canvas camera={{ position: [5.8, 4.8, 5.8], fov: 42 }} dpr={[1, 2]}>
            <color attach="background" args={['#020617']} />
            <fog attach="fog" args={['#020617', 8, 22]} />
            <ambientLight intensity={0.45} />
            <directionalLight position={[10, 10, 5]} intensity={1.35} color="#bae6fd" />
            <directionalLight position={[-6, 2, -4]} intensity={0.52} color="#c4b5fd" />
            <Environment preset="night" />
            <MillerPlaneRenderer />
            <AtomInstanced />
            <OrbitControls makeDefault enableDamping dampingFactor={0.055} maxDistance={16} minDistance={3} />
        </Canvas>
    );
}
