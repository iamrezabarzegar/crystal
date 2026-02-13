import { create } from 'zustand';

const CONSTANTS = {
    BASE_YIELD: 50, HP_K: 120, ALLOY_K: 25,
    WORK_HARD_K: 150, WORK_HARD_N: 0.5,
    MELT_T: 1800, DBTT: 100, MODULUS: 2000,
    GAS_R: 8.314, Q_D: 110000, D_0: 5e-5,
    DIFFUSION_T: 800
};

const normalize = (v) => {
    let m = Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]);
    return m === 0 ? [0,0,0] : [v[0]/m, v[1]/m, v[2]/m];
};

const DB = {
    'FCC': {
        apf: 0.74,
        gen: (s=1.5) => {
            let p = [];
            for(let x=-s; x<=s; x++) for(let y=-s; y<=s; y++) for(let z=-s; z<=s; z++) {
                p.push({x,y,z, t:0});
                if(x<s && y<s) p.push({x:x+.5, y:y+.5, z, t:1});
                if(x<s && z<s) p.push({x:x+.5, y, z:z+.5, t:1});
                if(y<s && z<s) p.push({x, y:y+.5, z:z+.5, t:1});
            }
            return p;
        },
        planes: [
            {label: '(111)', n:[1,1,1], u:[1,-1,0]},
            {label: '(100)', n:[1,0,0], u:[0,1,0]},
            {label: '(110)', n:[1,1,0], u:[0,0,1]}
        ]
    },
    'BCC': {
        apf: 0.68,
        gen: (s=1.5) => {
            let p = [];
            for(let x=-s; x<=s; x++) for(let y=-s; y<=s; y++) for(let z=-s; z<=s; z++) {
                p.push({x,y,z, t:0});
                if(x<s && y<s && z<s) p.push({x:x+.5, y:y+.5, z:z+.5, t:2});
            }
            return p;
        },
        planes: [
            {label: '(110)', n:[1,1,0], u:[1,-1,1]},
            {label: '(100)', n:[1,0,0], u:[0,1,0]}
        ]
    },
    'HCP': {
        apf: 0.74,
        gen: (s=1.5) => {
            let p = [];
            for(let k=-s; k<=s; k++) {
                let z = k * 1.6;
                for(let i=-s; i<=s; i++) for(let j=-s; j<=s; j++) {
                    let x = i + j/2; let y = j * 0.866;
                    if(x*x + y*y < s*s*1.8) {
                        p.push({x,y,z, t:0});
                        p.push({x, y:y+0.577, z:z+0.8, t:3});
                    }
                }
            }
            return p;
        },
        planes: [{label: '(0001)', n:[0,0,1], u:[1,0,0]}]
    },
    'BCT': {
        apf: 0.72,
        gen: (s=1.5) => {
            let p = [];
            // BCT is BCC with elongated Z-axis (c/a > 1). Using 1.2 for visual emphasis.
            for(let x=-s; x<=s; x++) for(let y=-s; y<=s; y++) for(let z=-s; z<=s; z++) {
                p.push({x,y,z: z*1.2, t:0});
                if(x<s && y<s && z<s) p.push({x:x+.5, y:y+.5, z:(z+.5)*1.2, t:2});
            }
            return p;
        },
        planes: [
            {label: '(101)', n:[1,0,1], u:[1,0,-1]},
            {label: '(110)', n:[1,1,0], u:[0,0,1]}
        ]
    }
};

export const useSimStore = create((set, get) => ({
    // Core State
    mat: 'FCC', mode: 'slip', planeIdx: 0,
    stress: 0, grainSize: 5, alloyConc: 0, temp: 298,
    isReversible: false, apf: 0.74,

    // Feature States
    millerPlane: { active: false, h: 1, k: 1, l: 1 },
    showTrueStress: false,
    toughness: 0,

    // Fatigue State
    isFatigueTesting: false, sigmaA: 150, sigmaM: 0, cycles: 0, fatigueLife: 1e7, damage: 0, fatigueHistory: [], uts: 75, endurance: 25,

    // Thermodynamics State
    diffCoeff: 0, tracerIndex: -1, tracerDist: 0,

    // Quench State
    isMartensite: false,

    // Phase Diagram State
    showPhaseDiagram: false,
    phaseStats: { WL: 0, Wa: 1, CL: 0, Ca: 0, phase: 'solid' },

    // Physics Data
    atoms: [], history: [{s:0, e:0}],
    elasticStrain: 0, plasticStrain: 0, totalStrain: 0,
    yieldStrength: 50, tau: 0, schmidM: 0, phiDeg: 0, lambdaDeg: 0,
    isYielding: false, isBrittle: false, isDiffusing: false,

    initAtoms: () => {
        const { mat, alloyConc } = get();
        let rawAtoms = DB[mat].gen().filter(() => Math.random() > 0.02);

        const processedAtoms = rawAtoms.map(a => ({
            ox: a.x, oy: a.y, oz: a.z,
            startX: a.x, startY: a.y, startZ: a.z,
            phase: Math.random() * Math.PI * 2,
            isSolute: Math.random() < (alloyConc / 100),
            t: a.t
        }));

        let tIndex = Math.floor(Math.random() * processedAtoms.length);

        set({
            atoms: processedAtoms,
            tracerIndex: tIndex,
            tracerDist: 0,
            apf: DB[mat].apf,
            plasticStrain: 0,
            elasticStrain: 0,
            totalStrain: 0,
            stress: 0,
            history: [{s:0, e:0}],
            toughness: 0,
            isFatigueTesting: false,
            cycles: 0,
            damage: 0
        });
        get().calcPhysics();
    },

    setParam: (key, value) => {
        if (key === 'mat') set({ isMartensite: false });
        set({ [key]: value });
        if (key === 'mat' || key === 'alloyConc') get().initAtoms();
        get().calcPhysics();
    },

    setMillerPlane: (key, value) => set(state => ({ millerPlane: { ...state.millerPlane, [key]: value } })),
    toggleTrueStress: () => set(state => ({ showTrueStress: !state.showTrueStress })),
    togglePhaseDiagram: () => set(state => ({ showPhaseDiagram: !state.showPhaseDiagram })),

    rapidQuench: () => {
        const state = get();
        if (state.mat === 'FCC' && state.temp >= 1180) {
            set({ mat: 'BCT', temp: 298, isMartensite: true, planeIdx: 0 });
            get().initAtoms();
        }
    },

    calcPhaseDiagram: () => {
        const { temp, alloyConc } = get();
        // Cu-Ni Constants
        // Approximate Liquidus (Concave Down Lens)
        // Approximate Solidus (Concave Up Lens)
        // Inverse Solver for CL and Ca at Temperature T
        // We need C where T_Curve(C) = T
        // This is a quadratic equation: A*x^2 + B*x + C - T = 0

        const solveQuad = (A, B, C_val) => {
            let det = B*B - 4*A*C_val;
            if (det < 0) return null;
            return (-B + Math.sqrt(det)) / (2*A) * 100; // Return %
        };

        // Coefficients derived for Cu-Ni curve approximation
        const CL_calc = solveQuad(-50, 420, 1358 - temp);
        const Ca_calc = solveQuad(50, 320, 1358 - temp);

        let WL = 0, Wa = 1;
        let phase = 'solid';

        if (temp >= 1728 || (CL_calc !== null && alloyConc < CL_calc && temp > 1358)) {
             WL = 1; Wa = 0; phase = 'liquid';
        } else if (temp <= 1358 || (Ca_calc !== null && alloyConc > Ca_calc && temp < 1728)) {
             let x = alloyConc / 100;
             let T_Liq = 1358 + 370*x + 50*x*(1-x);
             let T_Sol = 1358 + 370*x - 50*x*(1-x);

             if (temp > T_Liq) { WL = 1; Wa = 0; phase = 'liquid'; }
             else if (temp < T_Sol) { WL = 0; Wa = 1; phase = 'solid'; }
             else {
                 phase = 'mixed';
                 if (CL_calc !== null && Ca_calc !== null) {
                     let C_L = CL_calc;
                     let C_a = Ca_calc;
                     WL = (C_a - alloyConc) / (C_a - C_L);
                     WL = Math.max(0, Math.min(1, WL));
                     Wa = 1 - WL;
                 }
             }
        }

        set({ phaseStats: { WL, Wa, CL: CL_calc || 0, Ca: Ca_calc || 100, phase } });
    },

    calcPhysics: () => {
        const state = get();
        get().calcPhaseDiagram();

        let sys = DB[state.mat].planes[state.planeIdx];
        let n0 = normalize(sys.n); let u0 = normalize(sys.u);
        let m = Math.min(Math.abs(n0[1]) * Math.abs(u0[1]), 0.5);

        let d_eff = 14 - state.grainSize;
        let hp_stress = CONSTANTS.HP_K / Math.sqrt(d_eff);
        let ss_stress = CONSTANTS.ALLOY_K * Math.sqrt(state.alloyConc);
        let wh_stress = state.plasticStrain > 0 ? CONSTANTS.WORK_HARD_K * Math.pow(state.plasticStrain, CONSTANTS.WORK_HARD_N) : 0;
        let thermal_factor = 1 - (state.temp / CONSTANTS.MELT_T);

        let yieldStr = (CONSTANTS.BASE_YIELD + hp_stress + ss_stress + wh_stress) * thermal_factor;

        if (state.isMartensite) {
            yieldStr = 800 + (CONSTANTS.ALLOY_K * state.alloyConc * 15);
        }

        let dVal = state.temp > 0 ? CONSTANTS.D_0 * Math.exp(-CONSTANTS.Q_D / (CONSTANTS.GAS_R * state.temp)) : 0;

        set({
            yieldStrength: yieldStr, tau: state.stress * m, schmidM: m,
            phiDeg: Math.acos(Math.abs(n0[1]))*57.29, lambdaDeg: Math.acos(Math.abs(u0[1]))*57.29,
            isBrittle: (state.mat === 'BCC' && state.temp < CONSTANTS.DBTT) || state.isMartensite,
            isDiffusing: (state.temp > CONSTANTS.DIFFUSION_T) && !state.isMartensite,
            diffCoeff: state.isMartensite ? 0 : dVal,
            uts: yieldStr * 1.5,
            endurance: yieldStr * (state.mat === 'FCC' ? 0.25 : 0.35)
        });
    },

    startFatigue: () => {
        get().calcPhysics();
        const state = get();

        let sigmaA_eq = state.sigmaA / (1 - (state.sigmaM / state.uts));
        if (state.sigmaM >= state.uts) sigmaA_eq = Infinity;

        let Nf = (sigmaA_eq >= state.uts) ? 1 : ((sigmaA_eq <= state.endurance) ? 1e8 : Math.pow(10, 7 * ((state.uts - sigmaA_eq) / (state.uts - state.endurance))));
        set({ isFatigueTesting: true, cycles: 0, damage: 0, fatigueLife: Nf, isYielding: false, plasticStrain: 0 });
    },
    stopFatigue: () => set({ isFatigueTesting: false, stress: 0, damage: 0, cycles: 0 }),

    updateFrame: () => {
        const state = get();
        if (state.isFatigueTesting) {
            let cycleStep = Math.max(1, state.fatigueLife / 300);
            if (state.fatigueLife >= 1e8) cycleStep = 100000;
            let newCycles = state.cycles + cycleStep;
            let currentDamage = newCycles / state.fatigueLife;
            let currentStress = state.sigmaM + state.sigmaA * Math.sin(Date.now() / 150);
            if (currentDamage >= 1.0) {
                let newHistory = [...state.fatigueHistory, { x: state.fatigueLife, y: state.sigmaA }];
                set({ isFatigueTesting: false, isYielding: true, isBrittle: true, plasticStrain: 0.5, damage: 1.0, cycles: state.fatigueLife, fatigueHistory: newHistory, stress: 0, elasticStrain: 0 });
                return;
            }
            set({ cycles: newCycles, damage: currentDamage, stress: Math.round(currentStress), elasticStrain: currentStress / CONSTANTS.MODULUS });
            return;
        }

        let newPlastic = state.plasticStrain;
        let isYielding = state.tau > state.yieldStrength;
        let elasticStrain = state.stress / CONSTANTS.MODULUS;
        if (isYielding) {
            if (state.isBrittle) newPlastic = 0.5;
            else if (newPlastic < 3.0) newPlastic += 0.04;
        } else if (state.isReversible && newPlastic > 0) {
            newPlastic *= 0.9;
            if (newPlastic < 0.01) newPlastic = 0;
        }
        let totalStrain = elasticStrain * 10 + newPlastic;
        let history = [...state.history];
        let newToughness = state.toughness;
        if (Math.abs(history[history.length - 1].s - state.stress) > 1 || isYielding || (state.isReversible && newPlastic > 0)) {
            let deltaE = (totalStrain - history[history.length - 1].e) / 100;
            if (deltaE > 0) newToughness += 0.5 * (state.stress + history[history.length - 1].s) * deltaE;
            history.push({ s: state.stress, e: totalStrain });
            if(history.length > 200) history.shift();
        }
        set({ plasticStrain: newPlastic, elasticStrain, totalStrain, isYielding, history, toughness: newToughness });
    },

    getPlaneData: () => DB[get().mat].planes,
}));