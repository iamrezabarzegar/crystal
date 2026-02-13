import React, { useState } from 'react';
import { useSimStore } from '../store/useSimStore';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, LogarithmicScale } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, LogarithmicScale);

export default function Graph() {
    const { history, isBrittle, isYielding, showTrueStress, toggleTrueStress, fatigueHistory, uts, endurance, cycles, sigmaA, isFatigueTesting } = useSimStore();
    const [graphMode, setGraphMode] = useState('static');

    const plotData = history.map(p => {
        if (showTrueStress) {
            let e_frac = p.e / 100; return { x: Math.log(1 + e_frac) * 100, y: p.s * (1 + e_frac) };
        }
        return { x: p.e, y: p.s };
    });

    const staticData = {
        datasets: [{
            label: showTrueStress ? 'True Stress-Strain' : 'Eng Stress-Strain', data: plotData,
            borderColor: (isBrittle && isYielding) ? '#ef4444' : (showTrueStress ? '#a855f7' : '#2563eb'),
            borderWidth: 3, pointRadius: 0, tension: 0.1
        }]
    };

    const staticOptions = {
        responsive: true, maintainAspectRatio: false, animation: false,
        scales: {
            x: { type: 'linear', min: 0, max: 6, title: { display: true, text: showTrueStress ? 'True Strain ε_T (%)' : 'Eng Strain ε (%)', color: '#64748b', font: {size: 10} } },
            y: { min: 0, max: showTrueStress ? 700 : 600, title: { display: true, text: showTrueStress ? 'True Stress σ_T (MPa)' : 'Eng Stress σ (MPa)', color: '#64748b', font: {size: 10} } }
        },
        plugins: { legend: { display: false } }
    };

    const snLineData = [{x: 1, y: uts}, {x: 1e8, y: endurance}];
    const snData = {
        datasets: [
            { label: 'Theoretical Limit', data: snLineData, borderColor: '#94a3b8', borderWidth: 2, borderDash: [5, 5], pointRadius: 0 },
            { label: 'Past Failures', data: fatigueHistory, backgroundColor: '#ef4444', pointStyle: 'crossRot', pointRadius: 6, pointBorderWidth: 2, showLine: false },
            { label: 'Current Test', data: isFatigueTesting ? [{x: Math.max(1, cycles), y: sigmaA}] : [], backgroundColor: '#f59e0b', pointRadius: 5, showLine: false }
        ]
    };

    const snOptions = {
        responsive: true, maintainAspectRatio: false, animation: false,
        scales: {
            x: { type: 'logarithmic', min: 1, max: 1e8, title: { display: true, text: 'Cycles to Failure (Log N)', color: '#64748b', font: {size: 10} } },
            y: { type: 'linear', min: 0, max: 300, title: { display: true, text: 'Stress Amplitude σ_a (MPa)', color: '#64748b', font: {size: 10} } }
        },
        plugins: { legend: { display: false } }
    };

    return (
        <div className="absolute bottom-5 left-5 w-[360px] h-[280px] bg-white/90 border border-slate-300 rounded-xl backdrop-blur-md shadow-lg p-3 z-10 pointer-events-none">
            <div className="flex justify-between items-center border-b border-slate-200 pb-1 mb-2">
                <div className="pointer-events-auto flex gap-2">
                    <button onClick={() => setGraphMode('static')} className={`text-[10px] font-bold px-2 py-1 rounded ${graphMode === 'static' ? 'bg-blue-100 text-blue-700' : 'text-slate-400 hover:bg-slate-100'}`}>STATIC σ-ε</button>
                    <button onClick={() => setGraphMode('fatigue')} className={`text-[10px] font-bold px-2 py-1 rounded ${graphMode === 'fatigue' ? 'bg-red-100 text-red-700' : 'text-slate-400 hover:bg-slate-100'}`}>FATIGUE S-N</button>
                </div>
                {graphMode === 'static' && (
                    <div className="pointer-events-auto flex items-center gap-1 bg-slate-100 px-2 py-1 rounded text-[9px] font-bold cursor-pointer border hover:border-blue-400" onClick={toggleTrueStress}>
                        <span className={showTrueStress ? "text-slate-400" : "text-blue-600"}>ENG</span>
                        <div className={`w-6 h-3 rounded-full relative transition-colors ${showTrueStress ? 'bg-purple-500' : 'bg-blue-500'}`}>
                            <div className={`absolute top-0.5 w-2 h-2 rounded-full bg-white transition-transform ${showTrueStress ? 'left-3.5' : 'left-0.5'}`}></div>
                        </div>
                        <span className={showTrueStress ? "text-purple-600" : "text-slate-400"}>TRUE</span>
                    </div>
                )}
            </div>
            <div className="w-full h-[200px] bg-white rounded border border-slate-200">
                {graphMode === 'static' ? <Line data={staticData} options={staticOptions} /> : <Line data={snData} options={snOptions} />}
            </div>
        </div>
    );
}