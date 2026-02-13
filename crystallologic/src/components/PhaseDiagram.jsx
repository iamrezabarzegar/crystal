import React, { useRef, useEffect } from 'react';
import { useSimStore } from '../store/useSimStore';

export default function PhaseDiagram() {
    const { temp, alloyConc, phaseStats, setParam } = useSimStore();
    const diagramRef = useRef(null);
    const microRef = useRef(null);

    // DRAW PHASE DIAGRAM
    useEffect(() => {
        const canvas = diagramRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const pad = 30;

        ctx.clearRect(0, 0, w, h);

        ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, h - pad); ctx.lineTo(w - pad, h - pad);
        ctx.moveTo(pad, h - pad); ctx.lineTo(pad, pad);
        ctx.stroke();

        ctx.fillStyle = "#64748b"; ctx.font = "10px monospace";
        ctx.textAlign = "center"; ctx.fillText("Composition (% Ni)", w/2, h - 5);
        ctx.save(); ctx.translate(10, h/2); ctx.rotate(-Math.PI/2); ctx.textAlign = "center"; ctx.fillText("Temp (K)", 0, 0); ctx.restore();

        const xToC = (x) => ((x - pad) / (w - 2*pad)) * 100;
        const cToX = (c) => pad + (c/100) * (w - 2*pad);
        const yToT = (y) => 1000 + ((h - pad - y) / (h - 2*pad)) * 1000;
        const tToY = (t) => (h - pad) - ((t - 1000) / 1000) * (h - 2*pad);

        ctx.lineWidth = 2;
        ctx.beginPath();
        for(let c=0; c<=100; c++) {
            let x = c/100;
            let T = 1358 + 370*x + 50*x*(1-x);
            if (c===0) ctx.moveTo(cToX(c), tToY(T));
            else ctx.lineTo(cToX(c), tToY(T));
        }
        ctx.strokeStyle = "#ef4444"; ctx.stroke();

        ctx.beginPath();
        for(let c=0; c<=100; c++) {
            let x = c/100;
            let T = 1358 + 370*x - 50*x*(1-x);
            if (c===0) ctx.moveTo(cToX(c), tToY(T));
            else ctx.lineTo(cToX(c), tToY(T));
        }
        ctx.strokeStyle = "#3b82f6"; ctx.stroke();

        let cx = cToX(alloyConc);
        let cy = tToY(temp);

        ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(cx, pad); ctx.lineTo(cx, h-pad); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pad, cy); ctx.lineTo(w-pad, cy); ctx.stroke();
        ctx.setLineDash([]);

        if (phaseStats.phase === 'mixed') {
            let clX = cToX(phaseStats.CL);
            let caX = cToX(phaseStats.Ca);
            ctx.strokeStyle = "#10b981"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(clX, cy); ctx.lineTo(caX, cy); ctx.stroke();
            ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(clX, cy, 3, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = "#3b82f6"; ctx.beginPath(); ctx.arc(caX, cy, 3, 0, Math.PI*2); ctx.fill();
        }

        ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI*2); ctx.fill();

    }, [temp, alloyConc, phaseStats]);

    // DRAW MICROSTRUCTURE
    useEffect(() => {
        const canvas = microRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width; const h = canvas.height;

        if (phaseStats.phase === 'liquid') ctx.fillStyle = "#bfdbfe";
        else if (phaseStats.phase === 'solid') ctx.fillStyle = "#cbd5e1";
        else ctx.fillStyle = "#bfdbfe";
        ctx.fillRect(0,0,w,h);

        if (phaseStats.phase === 'solid') {
             ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1;
             for(let i=0; i<10; i++) {
                 ctx.beginPath(); ctx.arc(Math.random()*w, Math.random()*h, 20 + Math.random()*30, 0, Math.PI*2); ctx.stroke();
             }
        } else if (phaseStats.phase === 'mixed') {
            let area = w * h * phaseStats.Wa;
            let radius = Math.sqrt(area / (Math.PI * 6));

            ctx.fillStyle = "#94a3b8"; ctx.strokeStyle = "#475569";
            const seeds = [[0.2,0.2], [0.8,0.3], [0.5,0.5], [0.3,0.7], [0.7,0.8], [0.9,0.5]];
            seeds.forEach(([sx, sy]) => {
                ctx.beginPath(); ctx.arc(sx*w, sy*h, radius, 0, Math.PI*2); ctx.fill(); ctx.stroke();
            });
        }
    }, [phaseStats]);

    const handleDrag = (e) => {
        const rect = diagramRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const w = rect.width; const h = rect.height; const pad = 30;

        let newC = ((x - pad) / (w - 2*pad)) * 100;
        let newT = 2000 - ((y - pad) / (h - 2*pad)) * 1000;

        newC = Math.max(0, Math.min(100, newC));
        newT = Math.max(1000, Math.min(2000, newT));

        setParam('alloyConc', Math.round(newC));
        setParam('temp', Math.round(newT));
    };

    return (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/95 border border-slate-300 rounded-xl shadow-2xl p-4 z-50 flex gap-4 w-[600px]">
            <div className="flex-1">
                <h3 className="font-bold text-slate-700 mb-2 border-b">Binary Isomorphous (Cu-Ni)</h3>
                <canvas
                    ref={diagramRef} width={280} height={280}
                    className="cursor-crosshair border border-slate-200 rounded"
                    onMouseDown={(e) => { if(e.buttons===1) handleDrag(e); }}
                    onMouseMove={(e) => { if(e.buttons===1) handleDrag(e); }}
                />
                <div className="text-[10px] text-slate-500 mt-2 flex justify-between">
                    <span>Temp: {temp} K</span>
                    <span>Comp: {alloyConc}% Ni</span>
                </div>
            </div>

            <div className="w-[200px] flex flex-col">
                <h3 className="font-bold text-slate-700 mb-2 border-b">Microstructure</h3>
                <canvas ref={microRef} width={200} height={200} className="border border-slate-400 rounded mb-4" />

                <div className="bg-slate-100 p-2 rounded text-[11px] font-mono">
                    <div className="font-bold border-b pb-1 mb-1">Lever Rule Calc</div>
                    <div className="flex justify-between"><span>Region:</span> <span className="uppercase font-bold">{phaseStats.phase}</span></div>
                    <div className="flex justify-between text-red-600"><span>C_Liquid:</span> <span>{phaseStats.CL.toFixed(1)}%</span></div>
                    <div className="flex justify-between text-blue-600"><span>C_Solid:</span> <span>{phaseStats.Ca.toFixed(1)}%</span></div>
                    <div className="mt-2 pt-1 border-t border-slate-300">
                        <div className="flex justify-between"><span>Wt% Liquid:</span> <span>{(phaseStats.WL * 100).toFixed(1)}%</span></div>
                        <div className="flex justify-between"><span>Wt% Solid:</span> <span>{(phaseStats.Wa * 100).toFixed(1)}%</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
}