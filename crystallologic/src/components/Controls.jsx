import React from 'react';
import { useSimStore } from '../store/useSimStore';

export default function Controls() {
    const { mat, temp, grainSize, alloyConc, stress, isReversible, millerPlane, sigmaA, sigmaM, isFatigueTesting, setParam, setMillerPlane, initAtoms, getPlaneData, startFatigue, stopFatigue, rapidQuench, showPhaseDiagram, togglePhaseDiagram } = useSimStore();
    const planes = getPlaneData();
    const canQuench = mat === 'FCC' && temp >= 1180;

    return (
        <div className="absolute top-5 right-5 w-72 max-h-[90vh] overflow-y-auto bg-white/90 border border-slate-300 rounded-xl backdrop-blur-md shadow-lg p-4 z-10 text-[11px] custom-scrollbar">
            <h2 className="font-extrabold text-slate-500 uppercase border-b border-slate-200 pb-1 mb-2">1. Crystal Structure</h2>
            <div className="grid grid-cols-3 gap-1 mb-3">
                {['FCC', 'BCC', 'HCP'].map(m => ( <button key={m} onClick={() => setParam('mat', m)} className={`p-1 border rounded ${mat === m ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>{m}</button> ))}
            </div>

            <h2 className="font-extrabold text-slate-500 uppercase border-b border-slate-200 pb-1 mb-2 mt-4">Miller Slicer</h2>
            <div className="mb-3 bg-purple-50/50 p-2 rounded border border-purple-200">
                <div className="flex items-center justify-between mb-2 text-purple-700 text-[10px] font-bold">
                    <span>Enable Custom Slicer</span>
                    <input type="checkbox" checked={millerPlane.active} onChange={(e) => setMillerPlane('active', e.target.checked)} className="cursor-pointer accent-purple-600" />
                </div>
                {millerPlane.active && (
                    <div className="flex gap-1">
                        <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-500">h</span><input type="number" value={millerPlane.h} onChange={e => setMillerPlane('h', Number(e.target.value))} className="w-full text-center border rounded p-1 text-[11px]" /></div>
                        <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-500">k</span><input type="number" value={millerPlane.k} onChange={e => setMillerPlane('k', Number(e.target.value))} className="w-full text-center border rounded p-1 text-[11px]" /></div>
                        {mat === 'HCP' && <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-500">i</span><input type="number" value={-(millerPlane.h + millerPlane.k)} disabled className="w-full text-center border border-slate-200 rounded p-1 text-[11px] bg-slate-100 text-slate-400" /></div>}
                        <div className="flex-1 flex flex-col items-center"><span className="text-[9px] text-slate-500">l</span><input type="number" value={millerPlane.l} onChange={e => setMillerPlane('l', Number(e.target.value))} className="w-full text-center border rounded p-1 text-[11px]" /></div>
                    </div>
                )}
            </div>

            <h2 className="font-extrabold text-slate-500 uppercase border-b border-slate-200 pb-1 mb-2">2. Slip Systems</h2>
            <div className="grid grid-cols-3 gap-1 mb-3">
                {planes.map((p, i) => ( <button key={i} onClick={() => setParam('planeIdx', i)} className={`p-1 border rounded ${planes[i]?.label === p.label ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>{p.label}</button> ))}
            </div>

            <h2 className="font-extrabold text-slate-500 uppercase border-b border-slate-200 pb-1 mb-2">3. Variables</h2>
            <div className="mb-3 bg-white/50 p-2 rounded border border-slate-100">
                <div className="flex justify-between mb-1"><span>Grain Size</span> <span>ASTM {grainSize}</span></div>
                <input type="range" min="1" max="12" value={grainSize} onChange={(e) => setParam('grainSize', Number(e.target.value))} className="w-full" disabled={isFatigueTesting} />
            </div>

            <div className="mb-3 bg-white/50 p-2 rounded border border-slate-100">
                <div className="flex justify-between mb-1"><span>Alloying (Solute)</span> <span>{alloyConc}%</span></div>
                <input type="range" min="0" max="10" value={alloyConc} onChange={(e) => setParam('alloyConc', Number(e.target.value))} className="w-full" disabled={isFatigueTesting} />
            </div>

            <div className="mb-4 bg-white/50 p-2 rounded border border-slate-100">
                <div className="flex justify-between mb-1"><span>Temperature</span> <span>{temp} K</span></div>
                <input type="range" min="0" max="1400" step="10" value={temp} onChange={(e) => setParam('temp', Number(e.target.value))} className="w-full" disabled={isFatigueTesting} />
                <div className="flex justify-end mt-1">
                    <button onClick={() => initAtoms()} className="text-[9px] text-emerald-600 hover:underline font-bold pointer-events-auto">⟳ Find / Reset Tracer</button>
                </div>
            </div>

            <h2 className="font-extrabold text-slate-500 uppercase border-b border-slate-200 pb-1 mb-2">4. Tensile Machine</h2>
            <div className="mb-3 bg-blue-50 border border-blue-200 p-2 rounded">
                <div className="flex justify-between text-blue-700 font-bold mb-1"><span>Load (Force)</span> <span>{stress} MPa</span></div>
                <input type="range" min="0" max="600" value={stress} onChange={(e) => setParam('stress', Number(e.target.value))} className="w-full accent-blue-600" disabled={isFatigueTesting} />
            </div>

            <h2 className="font-extrabold text-slate-500 uppercase border-b border-slate-200 pb-1 mb-2 mt-4">5. Fatigue & Heat</h2>
            <div className={`mb-3 p-2 rounded border transition-colors ${isFatigueTesting ? 'bg-red-50 border-red-300' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between text-red-700 font-bold mb-1"><span>Fatigue Test</span></div>
                <div className="mb-1 text-[9px] text-slate-500">Mean: {sigmaM} MPa | Amp: {sigmaA} MPa</div>
                <input type="range" min="0" max="300" value={sigmaA} onChange={(e) => setParam('sigmaA', Number(e.target.value))} className="w-full accent-red-600 mb-1" disabled={isFatigueTesting} />
                <button onClick={isFatigueTesting ? stopFatigue : startFatigue} className={`w-full p-1 text-[10px] font-bold rounded text-white ${isFatigueTesting ? 'bg-slate-500' : 'bg-red-600'}`}>
                    {isFatigueTesting ? '■ STOP' : '▶ RUN'}
                </button>
            </div>

            <button
                onClick={rapidQuench} disabled={!canQuench}
                className={`w-full mb-3 p-2 font-bold rounded text-white ${canQuench ? 'bg-orange-500 hover:bg-orange-600' : 'bg-slate-200 cursor-not-allowed'}`}
            >
                ⚡ RAPID QUENCH
            </button>

            <button
                onClick={togglePhaseDiagram}
                className={`w-full p-2 font-bold rounded border ${showPhaseDiagram ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-blue-600 border-blue-600'}`}
            >
                {showPhaseDiagram ? 'CLOSE PHASE DIAGRAM' : 'OPEN PHASE DIAGRAM'}
            </button>

            <button onClick={() => { setParam('stress', 0); initAtoms(); }} className="w-full mt-4 p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded shadow-sm">Reset Sample</button>
        </div>
    );
}