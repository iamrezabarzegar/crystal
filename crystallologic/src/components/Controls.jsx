import React from 'react';
import { useSimStore } from '../store/useSimStore';

export default function Controls() {
    const { mat, temp, grainSize, alloyConc, stress, millerPlane, sigmaA, sigmaM, isFatigueTesting, setParam, setMillerPlane, initAtoms, getPlaneData, startFatigue, stopFatigue, rapidQuench, showPhaseDiagram, togglePhaseDiagram } = useSimStore();
    const planes = getPlaneData();
    const canQuench = mat === 'FCC' && temp >= 1180;

    return (
        <div className="desktop-side-panel absolute top-5 right-5 w-80 max-h-[90vh] overflow-y-auto rounded-2xl glass-panel p-4 z-10 text-[11px] custom-scrollbar">
            <div className="flex items-center justify-between mb-2">
                <h2 className="panel-title !mb-0 !pb-0 !border-none">Control Center</h2>
                <span className="panel-chip">LIVE</span>
            </div>

            <h2 className="panel-title mt-3">1. Crystal Structure</h2>
            <div className="grid grid-cols-3 gap-2 mb-3">
                {['FCC', 'BCC', 'HCP'].map((m) => (
                    <button key={m} onClick={() => setParam('mat', m)} className={`p-1.5 border rounded-lg transition-all duration-200 font-semibold ${mat === m ? 'bg-sky-500/90 text-white border-sky-300 shadow shadow-sky-500/30' : 'bg-slate-900/70 border-slate-600 text-slate-200 hover:border-slate-400 hover:bg-slate-800'}`}>
                        {m}
                    </button>
                ))}
            </div>

            <h2 className="panel-title mt-4">Miller Slicer</h2>
            <div className="mb-3 bg-fuchsia-500/10 p-2.5 rounded-xl border border-fuchsia-300/30">
                <div className="flex items-center justify-between mb-2 text-fuchsia-200 text-[10px] font-bold tracking-wide">
                    <span>Enable Custom Slicer</span>
                    <input type="checkbox" checked={millerPlane.active} onChange={(e) => setMillerPlane('active', e.target.checked)} className="cursor-pointer accent-fuchsia-500" />
                </div>
                {millerPlane.active && (
                    <div className="flex gap-1.5">
                        <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-300">h</span><input type="number" value={millerPlane.h} onChange={(e) => setMillerPlane('h', Number(e.target.value))} className="w-full text-center rounded-md p-1 text-[11px] luxe-input" /></div>
                        <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-300">k</span><input type="number" value={millerPlane.k} onChange={(e) => setMillerPlane('k', Number(e.target.value))} className="w-full text-center rounded-md p-1 text-[11px] luxe-input" /></div>
                        {mat === 'HCP' && <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-400">i</span><input type="number" value={-(millerPlane.h + millerPlane.k)} disabled className="w-full text-center rounded-md p-1 text-[11px] bg-slate-800/80 text-slate-500 border border-slate-700" /></div>}
                        <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-300">l</span><input type="number" value={millerPlane.l} onChange={(e) => setMillerPlane('l', Number(e.target.value))} className="w-full text-center rounded-md p-1 text-[11px] luxe-input" /></div>
                    </div>
                )}
            </div>

            <h2 className="panel-title">2. Slip Systems</h2>
            <div className="grid grid-cols-3 gap-2 mb-3">
                {planes.map((p, i) => (
                    <button key={i} onClick={() => setParam('planeIdx', i)} className={`p-1.5 border rounded-lg transition-all duration-200 font-semibold ${planes[i]?.label === p.label ? 'bg-cyan-500/90 text-white border-cyan-300 shadow shadow-cyan-500/25' : 'bg-slate-900/70 border-slate-600 text-slate-200 hover:border-slate-400 hover:bg-slate-800'}`}>
                        {p.label}
                    </button>
                ))}
            </div>

            <h2 className="panel-title">3. Variables</h2>
            <div className="mb-3 bg-slate-900/45 p-2.5 rounded-xl border border-slate-700/70">
                <div className="flex justify-between mb-1"><span>Grain Size</span> <span>ASTM {grainSize}</span></div>
                <input type="range" min="1" max="12" value={grainSize} onChange={(e) => setParam('grainSize', Number(e.target.value))} className="w-full accent-sky-400" disabled={isFatigueTesting} />
            </div>

            <div className="mb-3 bg-slate-900/45 p-2.5 rounded-xl border border-slate-700/70">
                <div className="flex justify-between mb-1"><span>Alloying (Solute)</span> <span>{alloyConc}%</span></div>
                <input type="range" min="0" max="10" value={alloyConc} onChange={(e) => setParam('alloyConc', Number(e.target.value))} className="w-full accent-violet-400" disabled={isFatigueTesting} />
            </div>

            <div className="mb-4 bg-slate-900/45 p-2.5 rounded-xl border border-slate-700/70">
                <div className="flex justify-between mb-1"><span>Temperature</span> <span>{temp} K</span></div>
                <input type="range" min="0" max="1400" step="10" value={temp} onChange={(e) => setParam('temp', Number(e.target.value))} className="w-full accent-amber-400" disabled={isFatigueTesting} />
                <div className="flex justify-end mt-1">
                    <button onClick={() => initAtoms()} className="text-[9px] text-emerald-300 hover:text-emerald-200 transition-colors font-bold pointer-events-auto">
                        ⟳ Find / Reset Tracer
                    </button>
                </div>
            </div>

            <h2 className="panel-title">4. Tensile Machine</h2>
            <div className="mb-3 bg-sky-500/10 border border-sky-300/30 p-2.5 rounded-xl">
                <div className="flex justify-between text-sky-200 font-bold mb-1"><span>Load (Force)</span> <span>{stress} MPa</span></div>
                <input type="range" min="0" max="600" value={stress} onChange={(e) => setParam('stress', Number(e.target.value))} className="w-full accent-sky-500" disabled={isFatigueTesting} />
            </div>

            <h2 className="panel-title mt-4">5. Fatigue & Heat</h2>
            <div className={`mb-3 p-2.5 rounded-xl border transition-colors ${isFatigueTesting ? 'bg-rose-500/20 border-rose-300/45' : 'bg-slate-900/45 border-slate-700/70'}`}>
                <div className="flex justify-between text-rose-200 font-bold mb-1"><span>Fatigue Test</span></div>
                <div className="mb-1 text-[9px] text-slate-300/90">Mean: {sigmaM} MPa | Amp: {sigmaA} MPa</div>
                <input type="range" min="0" max="300" value={sigmaA} onChange={(e) => setParam('sigmaA', Number(e.target.value))} className="w-full accent-rose-500 mb-1" disabled={isFatigueTesting} />
                <button onClick={isFatigueTesting ? stopFatigue : startFatigue} className={`w-full p-1.5 text-[10px] font-bold rounded-lg text-white transition-all ${isFatigueTesting ? 'bg-slate-600 hover:bg-slate-500' : 'bg-rose-600 hover:bg-rose-500'}`}>
                    {isFatigueTesting ? '■ STOP' : '▶ RUN'}
                </button>
            </div>

            <button
                onClick={rapidQuench}
                disabled={!canQuench}
                className={`w-full mb-3 p-2 font-bold rounded-lg text-white transition-all ${canQuench ? 'bg-amber-500 hover:bg-amber-400 shadow shadow-amber-500/35' : 'bg-slate-700/60 cursor-not-allowed text-slate-400'}`}
            >
                ⚡ RAPID QUENCH
            </button>

            <button
                onClick={togglePhaseDiagram}
                className={`w-full p-2 font-bold rounded-lg border transition-all ${showPhaseDiagram ? 'bg-sky-500 text-white border-sky-300 shadow shadow-sky-500/30' : 'bg-transparent text-sky-200 border-sky-300/40 hover:bg-sky-500/20'}`}
            >
                {showPhaseDiagram ? 'CLOSE PHASE DIAGRAM' : 'OPEN PHASE DIAGRAM'}
            </button>

            <button onClick={() => { setParam('stress', 0); initAtoms(); }} className="w-full mt-4 p-2 bg-slate-300/10 hover:bg-slate-300/20 border border-slate-500/40 text-slate-100 font-bold rounded-lg shadow-sm transition-all">
                Reset Sample
            </button>
        </div>
    );
}
