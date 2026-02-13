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
        <div className="relative w-screen h-screen bg-slate-50 overflow-hidden font-mono text-slate-900">
            <div className="absolute inset-0 z-0">
                <CrystalCanvas />
            </div>

            <HUD />
            <Controls />

            {showPhaseDiagram ? (
                <>
                    <div className="absolute inset-0 bg-black/20 z-40 pointer-events-none" />
                    <PhaseDiagram />
                </>
            ) : (
                <Graph />
            )}

            <div className="absolute bottom-3 right-5 text-[10px] text-slate-400 pointer-events-none z-10">
                v11.5 MIT SIM ENGINE | R3F
            </div>
        </div>
    );
}