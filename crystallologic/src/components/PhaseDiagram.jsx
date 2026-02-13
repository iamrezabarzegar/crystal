import React, { useRef, useEffect } from 'react';
import { useSimStore } from '../store/useSimStore';

const DIAGRAM_SIZE = 300;
const MICRO_SIZE = 220;

const setupHiDPICanvas = (canvas, cssWidth, cssHeight) => {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    return ctx;
};

export default function PhaseDiagram() {
    const { temp, alloyConc, phaseStats, setParam } = useSimStore();
    const diagramRef = useRef(null);
    const microRef = useRef(null);

    useEffect(() => {
        const canvas = diagramRef.current;
        if (!canvas) return;
        const ctx = setupHiDPICanvas(canvas, DIAGRAM_SIZE, DIAGRAM_SIZE);
        const w = DIAGRAM_SIZE;
        const h = DIAGRAM_SIZE;
        const pad = 30;

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, h - pad);
        ctx.lineTo(w - pad, h - pad);
        ctx.moveTo(pad, h - pad);
        ctx.lineTo(pad, pad);
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Composition (% Ni)', w / 2, h - 7);
        ctx.save();
        ctx.translate(10, h / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText('Temp (K)', 0, 0);
        ctx.restore();

        const cToX = (c) => pad + (c / 100) * (w - 2 * pad);
        const tToY = (t) => (h - pad) - ((t - 1000) / 1000) * (h - 2 * pad);

        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let c = 0; c <= 100; c++) {
            const x = c / 100;
            const T = 1358 + 370 * x + 50 * x * (1 - x);
            if (c === 0) ctx.moveTo(cToX(c), tToY(T));
            else ctx.lineTo(cToX(c), tToY(T));
        }
        ctx.strokeStyle = '#fb7185';
        ctx.stroke();

        ctx.beginPath();
        for (let c = 0; c <= 100; c++) {
            const x = c / 100;
            const T = 1358 + 370 * x - 50 * x * (1 - x);
            if (c === 0) ctx.moveTo(cToX(c), tToY(T));
            else ctx.lineTo(cToX(c), tToY(T));
        }
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        const cx = cToX(alloyConc);
        const cy = tToY(temp);

        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, pad);
        ctx.lineTo(cx, h - pad);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pad, cy);
        ctx.lineTo(w - pad, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        if (phaseStats.phase === 'mixed') {
            const clX = cToX(phaseStats.CL);
            const caX = cToX(phaseStats.Ca);
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(clX, cy);
            ctx.lineTo(caX, cy);
            ctx.stroke();
            ctx.fillStyle = '#fb7185';
            ctx.beginPath();
            ctx.arc(clX, cy, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(caX, cy, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
    }, [temp, alloyConc, phaseStats]);

    useEffect(() => {
        const canvas = microRef.current;
        if (!canvas) return;
        const ctx = setupHiDPICanvas(canvas, MICRO_SIZE, MICRO_SIZE);
        const w = MICRO_SIZE;
        const h = MICRO_SIZE;

        if (phaseStats.phase === 'liquid') ctx.fillStyle = '#1e3a8a';
        else if (phaseStats.phase === 'solid') ctx.fillStyle = '#334155';
        else ctx.fillStyle = '#0f766e';
        ctx.fillRect(0, 0, w, h);

        if (phaseStats.phase === 'solid') {
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1;
            for (let i = 0; i < 10; i++) {
                ctx.beginPath();
                ctx.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 30, 0, Math.PI * 2);
                ctx.stroke();
            }
        } else if (phaseStats.phase === 'mixed') {
            const area = w * h * phaseStats.Wa;
            const radius = Math.sqrt(area / (Math.PI * 6));

            ctx.fillStyle = '#94a3b8';
            ctx.strokeStyle = '#e2e8f0';
            const seeds = [[0.2, 0.2], [0.8, 0.3], [0.5, 0.5], [0.3, 0.7], [0.7, 0.8], [0.9, 0.5]];
            seeds.forEach(([sx, sy]) => {
                ctx.beginPath();
                ctx.arc(sx * w, sy * h, radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });
        }
    }, [phaseStats]);

    const handleDrag = (e) => {
        const rect = diagramRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const w = rect.width;
        const h = rect.height;
        const pad = 30;

        let newC = ((x - pad) / (w - 2 * pad)) * 100;
        let newT = 2000 - ((y - pad) / (h - 2 * pad)) * 1000;

        newC = Math.max(0, Math.min(100, newC));
        newT = Math.max(1000, Math.min(2000, newT));

        setParam('alloyConc', Math.round(newC));
        setParam('temp', Math.round(newT));
    };

    return (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 glass-panel border-slate-400/30 rounded-2xl shadow-2xl p-5 z-50 flex gap-4 w-[650px] max-w-[95vw]">
            <div className="flex-1 min-w-0">
                <h3 className="font-semibold tracking-wide text-slate-100 mb-2 border-b border-slate-500/30 pb-1">Binary Isomorphous (Cu-Ni)</h3>
                <canvas
                    ref={diagramRef}

                    className="cursor-crosshair border border-slate-500/40 rounded-lg max-w-full"
                    onMouseDown={(e) => { if (e.buttons === 1) handleDrag(e); }}
                    onMouseMove={(e) => { if (e.buttons === 1) handleDrag(e); }}
                />
                <div className="text-[10px] text-slate-300 mt-2 flex justify-between">
                    <span>Temp: {temp} K</span>
                    <span>Comp: {alloyConc}% Ni</span>
                </div>
            </div>

            <div className="w-[220px] max-w-[36%] flex flex-col">
                <h3 className="font-semibold tracking-wide text-slate-100 mb-2 border-b border-slate-500/30 pb-1">Microstructure</h3>
                <canvas ref={microRef} className="border border-slate-500/40 rounded-lg mb-4 max-w-full h-auto" />

                <div className="bg-slate-900/60 border border-slate-600/40 p-2.5 rounded-lg text-[11px] text-slate-100">
                    <div className="font-bold border-b border-slate-600/60 pb-1 mb-1">Lever Rule Calc</div>
                    <div className="flex justify-between"><span>Region:</span> <span className="uppercase font-bold">{phaseStats.phase}</span></div>
                    <div className="flex justify-between text-rose-300"><span>C_Liquid:</span> <span>{phaseStats.CL.toFixed(1)}%</span></div>
                    <div className="flex justify-between text-sky-300"><span>C_Solid:</span> <span>{phaseStats.Ca.toFixed(1)}%</span></div>
                    <div className="mt-2 pt-1 border-t border-slate-600/60">
                        <div className="flex justify-between"><span>Wt% Liquid:</span> <span>{(phaseStats.WL * 100).toFixed(1)}%</span></div>
                        <div className="flex justify-between"><span>Wt% Solid:</span> <span>{(phaseStats.Wa * 100).toFixed(1)}%</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
