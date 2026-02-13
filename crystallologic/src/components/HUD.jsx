import React from 'react';
import { useSimStore } from '../store/useSimStore';

export default function HUD() {
    const { stress, temp, grainSize, alloyConc, apf, phiDeg, lambdaDeg, schmidM, yieldStrength, tau, isYielding, isBrittle, mode, toughness, isFatigueTesting, cycles, damage, diffCoeff, tracerDist, isMartensite } = useSimStore();

    let status = "ELASTIC REGION";
    let statusClass = "bg-slate-100 text-slate-500";
    if (isMartensite) { status = "⚡ MARTENSITIC TRANSFORMATION ⚡"; statusClass = "bg-purple-100 text-purple-700 font-black animate-pulse border-purple-300"; }
    else if (isBrittle && isYielding) { status = "⚠ BRITTLE FAILURE ⚠"; statusClass = "bg-red-100 text-red-600 animate-pulse"; }
    else if (isYielding) { status = mode === 'twin' ? ">> TWINNING <<" : ">> PLASTIC SLIP <<"; statusClass = "bg-green-100 text-green-600"; }
    else if (isFatigueTesting) { status = ">> CYCLIC LOAD ACTIVE <<"; statusClass = "bg-orange-100 text-orange-600 animate-pulse"; }

    return (
        <div className="absolute top-5 left-5 w-72 max-h-[90vh] overflow-y-auto bg-white/90 border border-slate-300 rounded-xl backdrop-blur-md shadow-lg p-4 z-10 pointer-events-none text-[11px] custom-scrollbar">
            <h2 className="font-extrabold text-slate-500 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">Micro-Mechanics</h2>
            <div className="flex justify-between mb-1"><span>Applied Stress (σ):</span> <span className="font-bold text-blue-600">{stress} MPa</span></div>
            <div className="flex justify-between mb-1"><span>Toughness (U_T):</span> <span className="font-bold text-emerald-600">{toughness.toFixed(2)} MJ/m³</span></div>
            <div className="flex justify-between mb-1"><span>Temperature (T):</span> <span className="font-bold">{temp} K</span></div>
            <div className="flex justify-between mb-1"><span>Grain Size (d):</span> <span className="font-bold">ASTM {grainSize}</span></div>
            <div className="flex justify-between mb-1"><span>Packing Factor (APF):</span> <span className="font-bold text-blue-600">{apf.toFixed(2)}</span></div>
            <div className="flex justify-between mb-2"><span>Alloy Content (C):</span> <span className="font-bold">{alloyConc}%</span></div>

            {(damage > 0 || isFatigueTesting) && (
                <div className="mt-3 mb-3 p-2 bg-red-50 border border-red-200 rounded">
                    <div className="flex justify-between mb-1 text-red-700"><span>Cycles (N):</span> <span className="font-bold">{Math.floor(cycles).toLocaleString()}</span></div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 mb-1 overflow-hidden">
                        <div className="bg-red-500 h-1.5 transition-all duration-75" style={{ width: `${Math.min(damage * 100, 100)}%` }}></div>
                    </div>
                    <div className="text-right text-[9px] text-red-500">Damage: {(damage * 100).toFixed(1)}%</div>
                </div>
            )}

            <h2 className="font-extrabold text-slate-500 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2 mt-4">Thermodynamics</h2>
            <div className="italic text-slate-500 text-center bg-black/5 p-1 rounded mb-2 text-[10px]">D = D₀ · exp(-Qd / RT)</div>
            <div className="flex justify-between mb-1"><span>Diff Coeff (D):</span> <span className="font-bold text-orange-600">{diffCoeff < 1e-20 ? '~ 0' : diffCoeff.toExponential(2)} m²/s</span></div>
            <div className="flex justify-between mb-2"><span>Tracer Disp (Δr):</span> <span className="font-bold text-emerald-600">{tracerDist.toFixed(2)} nm</span></div>

            <h2 className="font-extrabold text-slate-500 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2 mt-4">Schmid's Law</h2>
            <div className="italic text-slate-500 text-center bg-black/5 p-1 rounded mb-2 text-[10px]">τᵣ = σ · cos(φ) · cos(λ)</div>
            <div className="flex justify-between mb-1"><span>Angle φ (Normal):</span> <span className="font-bold">{phiDeg.toFixed(1)}°</span></div>
            <div className="flex justify-between mb-1"><span>Angle λ (Slip):</span> <span className="font-bold">{lambdaDeg.toFixed(1)}°</span></div>
            <div className="flex justify-between mb-2"><span>Schmid Factor (m):</span> <span className="font-bold">{schmidM.toFixed(3)}</span></div>

            <div className="flex justify-between mb-1 mt-4"><span>Yield Strength (σᵧ):</span> <span className="font-bold">{Math.round(yieldStrength)} MPa</span></div>
            <div className="flex justify-between mb-2"><span>Resolved Shear (τ):</span> <span className="font-bold">{tau.toFixed(1)} MPa</span></div>

            <div className={`text-center font-extrabold p-2 rounded mt-3 uppercase border border-slate-200 ${statusClass}`}>{status}</div>
        </div>
    );
}