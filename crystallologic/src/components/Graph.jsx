import React, { useState } from 'react';
import { useSimStore } from '../store/useSimStore';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, LogarithmicScale } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, LogarithmicScale);

export default function Graph() {
    const { history, isBrittle, isYielding, showTrueStress, toggleTrueStress, fatigueHistory, uts, endurance, cycles, sigmaA, isFatigueTesting } = useSimStore();
    const [graphMode, setGraphMode] = useState('static');

    const plotData = history.map((p) => {
        if (showTrueStress) {
            let e_frac = p.e / 100;
            return { x: Math.log(1 + e_frac) * 100, y: p.s * (1 + e_frac) };
        }
        return { x: p.e, y: p.s };
    });

    const staticData = {
        datasets: [{
            label: showTrueStress ? 'True Stress-Strain' : 'Eng Stress-Strain',
            data: plotData,
            borderColor: (isBrittle && isYielding) ? '#fb7185' : (showTrueStress ? '#c084fc' : '#38bdf8'),
            borderWidth: 3,
            pointRadius: 0,
            tension: 0.15
        }]
    };

    const axisStyle = {
        color: '#cbd5e1',
        grid: { color: 'rgba(148, 163, 184, 0.22)' }
    };

    const staticOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
            x: {
                type: 'linear',
                min: 0,
                max: 6,
                ticks: { color: axisStyle.color, font: { size: 10 } },
                grid: axisStyle.grid,
                title: { display: true, text: showTrueStress ? 'True Strain ε_T (%)' : 'Eng Strain ε (%)', color: axisStyle.color, font: { size: 10 } }
            },
            y: {
                min: 0,
                max: showTrueStress ? 700 : 600,
                ticks: { color: axisStyle.color, font: { size: 10 } },
                grid: axisStyle.grid,
                title: { display: true, text: showTrueStress ? 'True Stress σ_T (MPa)' : 'Eng Stress σ (MPa)', color: axisStyle.color, font: { size: 10 } }
            }
        },
        plugins: { legend: { display: false } }
    };

    const snLineData = [{ x: 1, y: uts }, { x: 1e8, y: endurance }];
    const snData = {
        datasets: [
            { label: 'Theoretical Limit', data: snLineData, borderColor: '#94a3b8', borderWidth: 2, borderDash: [5, 5], pointRadius: 0 },
            { label: 'Past Failures', data: fatigueHistory, backgroundColor: '#fb7185', pointStyle: 'crossRot', pointRadius: 6, pointBorderWidth: 2, showLine: false },
            { label: 'Current Test', data: isFatigueTesting ? [{ x: Math.max(1, cycles), y: sigmaA }] : [], backgroundColor: '#f59e0b', pointRadius: 5, showLine: false }
        ]
    };

    const snOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
            x: {
                type: 'logarithmic',
                min: 1,
                max: 1e8,
                ticks: { color: axisStyle.color, font: { size: 10 } },
                grid: axisStyle.grid,
                title: { display: true, text: 'Cycles to Failure (Log N)', color: axisStyle.color, font: { size: 10 } }
            },
            y: {
                type: 'linear',
                min: 0,
                max: 300,
                ticks: { color: axisStyle.color, font: { size: 10 } },
                grid: axisStyle.grid,
                title: { display: true, text: 'Stress Amplitude σ_a (MPa)', color: axisStyle.color, font: { size: 10 } }
            }
        },
        plugins: { legend: { display: false } }
    };

    return (
        <div className="absolute bottom-5 left-5 xl:left-[22rem] w-[400px] max-w-[calc(100vw-2.5rem)] h-[292px] rounded-2xl glass-panel p-3 z-10 pointer-events-none">
            <div className="flex justify-between items-center border-b border-slate-500/35 pb-1.5 mb-2">
                <div className="pointer-events-auto flex gap-2">
                    <button onClick={() => setGraphMode('static')} className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all ${graphMode === 'static' ? 'bg-sky-500/25 text-sky-100 border border-sky-300/40' : 'text-slate-300 hover:bg-slate-700/40'}`}>STATIC σ-ε</button>
                    <button onClick={() => setGraphMode('fatigue')} className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all ${graphMode === 'fatigue' ? 'bg-rose-500/25 text-rose-100 border border-rose-300/40' : 'text-slate-300 hover:bg-slate-700/40'}`}>FATIGUE S-N</button>
                </div>
                {graphMode === 'static' && (
                    <div className="pointer-events-auto flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-md text-[9px] font-bold cursor-pointer border border-slate-600/70 hover:border-sky-300/60" onClick={toggleTrueStress}>
                        <span className={showTrueStress ? 'text-slate-400' : 'text-sky-300'}>ENG</span>
                        <div className={`w-6 h-3 rounded-full relative transition-colors ${showTrueStress ? 'bg-violet-500' : 'bg-sky-500'}`}>
                            <div className={`absolute top-0.5 w-2 h-2 rounded-full bg-white transition-transform ${showTrueStress ? 'left-3.5' : 'left-0.5'}`}></div>
                        </div>
                        <span className={showTrueStress ? 'text-violet-300' : 'text-slate-400'}>TRUE</span>
                    </div>
                )}
            </div>
            <div className="w-full h-[214px] bg-slate-950/55 rounded-lg border border-slate-600/40">
                {graphMode === 'static' ? <Line data={staticData} options={staticOptions} /> : <Line data={snData} options={snOptions} />}
            </div>
        </div>
    );
}
