import React from 'react';
import { useSimStore } from '../store/useSimStore';

export default function HUD() {
    const { stress, temp, grainSize, alloyConc, apf, phiDeg, lambdaDeg, schmidM, yieldStrength, tau, isYielding, isBrittle, mode, toughness, isFatigueTesting, cycles, damage, diffCoeff, tracerDist, isMartensite } = useSimStore();

    let status = 'ELASTIC REGION';
    let statusClass = 'bg-slate-800/70 text-slate-300 border-slate-600/50';
    if (isMartensite) { status = '⚡ MARTENSITIC TRANSFORMATION ⚡'; statusClass = 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-300/40 animate-pulse'; }
    else if (isBrittle && isYielding) { status = '⚠ BRITTLE FAILURE ⚠'; statusClass = 'bg-rose-500/20 text-rose-200 border-rose-300/50 animate-pulse'; }
    else if (isYielding) { status = mode === 'twin' ? '>> TWINNING <<' : '>> PLASTIC SLIP <<'; statusClass = 'bg-emerald-500/20 text-emerald-200 border-emerald-300/40'; }
    else if (isFatigueTesting) { status = '>> CYCLIC LOAD ACTIVE <<'; statusClass = 'bg-amber-500/20 text-amber-100 border-amber-300/40 animate-pulse'; }

    return (
        <div className="desktop-side-panel absolute top-5 left-5 w-80 max-h-[90vh] overflow-y-auto rounded-2xl glass-panel p-4 z-10 pointer-events-none text-[11px] custom-scrollbar">
            <div className="flex items-center justify-between mb-2">
                <h2 className="panel-title !mb-0 !pb-0 !border-none">Diagnostics</h2>
                <span className="panel-chip">REALTIME</span>
            </div>

            <h2 className="panel-title mt-3">Micro-Mechanics</h2>
            <div className="space-y-1.5 text-slate-200/92">
                <div className="flex justify-between"><span>Applied Stress (σ):</span> <span className="font-semibold text-sky-300">{stress} MPa</span></div>
                <div className="flex justify-between"><span>Toughness (U<sub>T</sub>):</span> <span className="font-semibold text-emerald-300">{toughness.toFixed(2)} MJ/m³</span></div>
                <div className="flex justify-between"><span>Temperature (T):</span> <span className="font-semibold">{temp} K</span></div>
                <div className="flex justify-between"><span>Grain Size (d):</span> <span className="font-semibold">ASTM {grainSize}</span></div>
                <div className="flex justify-between"><span>Packing Factor (APF):</span> <span className="font-semibold text-sky-300">{apf.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Alloy Content (C):</span> <span className="font-semibold">{alloyConc}%</span></div>
            </div>

            {(damage > 0 || isFatigueTesting) && (
                <div className="mt-3 mb-3 p-2.5 bg-rose-500/10 border border-rose-300/30 rounded-xl">
                    <div className="flex justify-between mb-1 text-rose-200"><span>Cycles (N):</span> <span className="font-bold">{Math.floor(cycles).toLocaleString()}</span></div>
                    <div className="w-full bg-slate-800/70 rounded-full h-1.5 mb-1 overflow-hidden">
                        <div className="bg-rose-400 h-1.5 transition-all duration-75" style={{ width: `${Math.min(damage * 100, 100)}%` }}></div>
                    </div>
                    <div className="text-right text-[9px] text-rose-200/80">Damage: {(damage * 100).toFixed(1)}%</div>
                </div>
            )}

            <h2 className="panel-title mt-4">Thermodynamics</h2>
            <div className="italic text-slate-300/80 text-center bg-slate-900/60 p-1 rounded-md mb-2 text-[10px] border border-slate-700/60">D = D₀ · exp(-Qd / RT)</div>
            <div className="flex justify-between mb-1"><span>Diff Coeff (D):</span> <span className="font-semibold text-amber-200">{diffCoeff < 1e-20 ? '~ 0' : diffCoeff.toExponential(2)} m²/s</span></div>
            <div className="flex justify-between mb-2"><span>Tracer Disp (Δr):</span> <span className="font-semibold text-emerald-300">{tracerDist.toFixed(2)} nm</span></div>

            <h2 className="panel-title mt-4">Schmid’s Law</h2>
            <div className="italic text-slate-300/80 text-center bg-slate-900/60 p-1 rounded-md mb-2 text-[10px] border border-slate-700/60">τᵣ = σ · cos(φ) · cos(λ)</div>
            <div className="flex justify-between mb-1"><span>Angle φ (Normal):</span> <span className="font-semibold">{phiDeg.toFixed(1)}°</span></div>
            <div className="flex justify-between mb-1"><span>Angle λ (Slip):</span> <span className="font-semibold">{lambdaDeg.toFixed(1)}°</span></div>
            <div className="flex justify-between mb-2"><span>Schmid Factor (m):</span> <span className="font-semibold">{schmidM.toFixed(3)}</span></div>

            <div className="flex justify-between mb-1 mt-4"><span>Yield Strength (σᵧ):</span> <span className="font-semibold">{Math.round(yieldStrength)} MPa</span></div>
            <div className="flex justify-between mb-2"><span>Resolved Shear (τ):</span> <span className="font-semibold">{tau.toFixed(1)} MPa</span></div>

            <div className={`text-center font-bold tracking-wide p-2 rounded-lg mt-3 uppercase border ${statusClass}`}>{status}</div>
        </div>
    );
}
