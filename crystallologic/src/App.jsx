import React, { useEffect } from 'react';
import CrystalCanvas from './components/CrystalCanvas';
import HUD from './components/HUD';
import Controls from './components/Controls';
import Graph from './components/Graph';
import PhaseDiagram from './components/PhaseDiagram';
import { useSimStore } from './store/useSimStore';

export default function App() {
    const { initAtoms, showPhaseDiagram } = useSimStore();

    useEffect(() => { initAtoms(); }, [initAtoms]);

    return (
        <div className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100">
            <div className="absolute inset-0 aurora-bg" />
            <div className="absolute inset-0 dot-grid opacity-50" />
            <div className="absolute inset-0 noise-overlay" />

            <div className="absolute inset-0 z-0">
                <CrystalCanvas />
            </div>

            <div className="absolute inset-0 z-[1] pointer-events-none cinematic-vignette" />

            <HUD />
            <Controls />

            {showPhaseDiagram ? (
                <>
                    <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm z-40 pointer-events-none" />
                    <PhaseDiagram />
                </>
            ) : (
                <Graph />
            )}

            <div className="absolute bottom-4 right-6 text-[10px] tracking-[0.2em] uppercase text-slate-300/60 pointer-events-none z-10">
                crystallologic v12.2 • advanced material simulation studio
            </div>
        </div>
    );
}
