# CrystalloLogic

An interactive browser simulator for a Materials Science course: four crystal lattices, Schmid-law slip, strengthening, stress-strain and fatigue response, diffusion, and a copper-nickel phase diagram, all driven by one shared model state.

![CrystalloLogic with an FCC lattice slipping on the (111) plane at 368 MPa, the diagnostics panel on the left, the stress-strain chart at the bottom and the control panel on the right](docs/images/fcc-slip-at-368-mpa.png)

*FCC lattice at 298 K, ASTM grain size 5 and no solute, with the tensile load raised in 6 MPa steps to 368 MPa. Atoms above the (111) slip plane (red) have moved along the slip direction; the curve leaves its elastic line at 184 MPa, where slip starts, and the yield threshold has risen to 150 MPa with the stored plastic strain.*

I built CrystalloLogic for the Materials Science course (instructor M.R. Movahhedy) at Sharif University of Technology. The [project report](docs/CrystalloLogic%20-%20Project%20Report.pdf) documents the model, the numerical checks and the errors I found in it.

## What it does

- Renders finite FCC, BCC, HCP and BCT lattice patches in 3D (React Three Fiber) that you can rotate and zoom.
- Highlights a preset slip plane and direction (eight pairs across the four structures) and, separately, any plane typed into the Miller slicer.
- Computes the Schmid factor and resolved shear stress for the selected pair and compares it with a strength threshold that includes grain size (Hall-Petch), solute content and work hardening.
- Plots the loading history as engineering or true stress-strain, runs a cyclic fatigue test with a damage counter and an S-N chart, and animates a thermal tracer whose rate follows an Arrhenius diffusivity.
- Switches FCC to BCT with a Rapid Quench button (from 1180 K or above) as an illustration of martensite.
- Opens a Cu-Ni binary diagram where you drag the state point; it reports the region, the tie-line compositions and the lever-rule fractions.

![Four lattice renders: FCC with a (111) custom plane, BCC with (110), HCP with the basal plane and BCT after a quench with (101)](docs/images/lattices-fcc-bcc-hcp-bct.png)

*The four lattice generators with the Miller slicer on (purple plane; purple spheres are sites within 0.2 lattice units of it). Red spheres lie above the preset slip plane and the large green sphere is the diffusion tracer. In (a) no FCC site lies that close to the (111) plane through the display origin, so only the plane is drawn.*

## How it works

All state lives in one Zustand store (`crystallologic/src/store/useSimStore.js`); the panels read it and the 3D view advances it once per animation frame.

**Slip.** For a load along the model's $y$ axis the code uses the absolute $y$ components of the unit plane normal $\mathbf{n}$ and slip direction $\mathbf{u}$:

$$\tau = \sigma m, \qquad m = \min\left(|n_y| \cdot |u_y|,\ 0.5\right)$$

**Strength threshold.** The resolved shear stress is compared with

$$\tau_c = \left(50 + \frac{120}{\sqrt{14 - g}} + 25\sqrt{C} + 150\ p^{1/2}\right)\left(1 - \frac{T}{1800}\right)\ \text{MPa}$$

where $g$ is the ASTM grain-size slider (1 to 12), $C$ the solute percentage, $p$ the stored plastic-strain variable and $T$ the temperature in kelvin. Each frame in which $\tau \gt \tau_c$ adds 0.04 to $p$ (ductile slip). After a quench the threshold becomes $800 + 375C$ MPa.

**Diffusion.** $D = D_0 \exp\left(-Q_d / RT\right)$ with $D_0 = 5 \times 10^{-5}$ m²/s, $Q_d = 110$ kJ/mol and $R = 8.314$ J/(mol K). The 3D view scales $D$ into random jumps of every site and follows one tracer.

**Fatigue.** With $\sigma_u = 1.5\tau_c$ and an endurance limit $\sigma_e = 0.25\tau_c$ (FCC) or $0.35\tau_c$ (other structures), the life is

$$N_f = 10^{7(\sigma_u - \sigma_{a})/(\sigma_u - \sigma_e)}$$

with $N_f = 1$ for $\sigma_a \ge \sigma_u$ and $N_f = 10^8$ for $\sigma_a \le \sigma_e$. The code also applies a Goodman mean-stress correction, but the interface has no mean-stress control, so the mean stays at 0.

**Cu-Ni diagram.** With $x$ the nickel fraction, the liquidus and solidus are $T_L = 1358 + 370x + 50x(1-x)$ and $T_S = 1358 + 370x - 50x(1-x)$ K. Inside the lens a tie line at temperature $T$ meets the curves at $C_L$ and $C_\alpha$, and the lever rule gives the liquid fraction $W_L = (C_\alpha - C_0)/(C_\alpha - C_L)$.

## Results

These are checks of the model against direct calculation, not against experiments. The report gives the derivations.

| Check | Conditions | Result |
|:--|:--|:--|
| First slip, default example | FCC (111), 298 K, ASTM 5, no solute | $m = 0.4082$, $\tau_c = 75.1$ MPa; 183 MPa stays elastic, 184 MPa slips |
| First slip, strengthened | FCC (111), 298 K, ASTM 12, 10 % solute | $\tau_c = 178.5$ MPa; 437 MPa stays elastic, 438 MPa slips |
| Diffusivity | 900, 1200 and 1400 K | 2.06e-11, 8.14e-10 and 3.93e-9 m²/s; the app shows 3.93e-9 m²/s at 1400 K |
| Fatigue life | fresh FCC sample, 298 K, zero mean stress | 100 MPa: 8 cycles (the model gives 8.8; the counter shows whole cycles); 70 MPa: 1,514 cycles; 40 MPa: 261,402 cycles |
| Rapid Quench | FCC at 1180 K, no solute | BCT at 298 K with a threshold of 800 MPa |
| Cu-Ni point | 50 % Ni, 1543 K | curves give $C_L = 46.6$ %, $C_\alpha = 53.4$ % and 50 % liquid; the app reports SOLID and 0.0 % liquid |
| Cu-Ni scan | every whole percent Ni, 1000 to 2000 K in 1 K steps | all 1,649 points strictly between the curves are reported as solid |

The strengthening terms change the first-slip load of the default FCC example as follows (computed from the threshold expression at 298 K; I checked the last row in the running app):

| ASTM grain size | Solute | $\tau_c$ (MPa) | First load that slips (MPa) |
|:--:|:--:|:--:|:--:|
| 5 | 0 % | 75.1 | 184 |
| 12 | 0 % | 112.5 | 276 |
| 5 | 10 % | 141.1 | 346 |
| 12 | 10 % | 178.5 | 438 |

![Diagnostics and control panels at the first slipping load of 438 MPa with ASTM grain size 12 and 10 percent solute](docs/images/diagnostics-first-slip-astm12-10pct.png)

*Diagnostics (left) and controls (right) at 438 MPa, ASTM 12 and 10 % solute: Schmid factor 0.408, threshold 178 MPa, resolved shear 178.8 MPa and the PLASTIC SLIP status.*

The phase readout is wrong inside the two-phase region. At 50 % Ni and 1543 K the point sits between the curves, yet the panel reports a solid with no liquid. The branch that should compute the tie line is only reached for points outside the lens, so the readout falls back to its initial solid value for every interior point.

![Cu-Ni phase diagram panel at 50 percent nickel and 1543 K: the point lies between the liquidus and solidus while the readout says SOLID with 0.0 percent liquid](docs/images/cu-ni-phase-readout-50ni-1543k.png)

*The state point at 50 % Ni and 1543 K. The tie-line compositions (46.6 % and 53.4 %) are right, but the region and fractions are not; the lever rule gives 50 % liquid.*

The fatigue life model and the S-N guide line in the chart disagree: the life formula reaches the endurance limit at $10^7$ cycles, while the dashed guide runs to $10^8$, so recorded failures fall below it. The three failures below were recorded in the app, each on a freshly reset sample.

![S-N plot of the life model, the guide line drawn by the app and three recorded failures at 100, 70 and 40 MPa](docs/images/fatigue-life-model-and-runs.png)

*Life model and guide line redrawn from the code, with the three failures I recorded in the app (FCC, 298 K, ASTM 5, no solute, zero mean stress).*

![CrystalloLogic at 1400 K with the diffusivity readout of 3.93e-9 square meters per second](docs/images/diffusion-view-1400k.png)

*The diffusion view at 1400 K: thermal vibration of every site and $`D = 3.93 \times 10^{-9}`$ m²/s in the Thermodynamics readout.*

## Running it

Use Node.js 20.19 or later in the 20.x series, or 22.12 or later, with npm. I ran the commands below with Node.js 22.23.4 and npm 10.9.9.

```sh
cd crystallologic
npm ci            # installs the locked dependencies (279 packages)
npm run lint      # ESLint, no problems reported
npm run build     # production bundle in crystallologic/dist/
npm run preview   # serves the bundle, by default at http://localhost:4173
npm run dev       # development server with hot reload
```

The build transforms 599 modules into a 1,326.56 kB JavaScript bundle (385.30 kB gzipped); Vite warns that the chunk is larger than 500 kB. The lighting preset in the 3D view loads an environment map from a CDN, so the first load needs network access.

## Tests

The repository has no automated tests. I checked it with `npm run lint` (no problems), `npm run build` (succeeds), and the manual checks in the Results section, run in the production build in Chromium on 9 December 2026.

## Project layout

```
crystallologic/
  src/store/useSimStore.js           lattice generators, slip, strength, diffusion, fatigue and phase models
  src/components/CrystalCanvas.jsx   3D lattice, slip offsets, Miller plane, tracer motion
  src/components/HUD.jsx             diagnostics panel
  src/components/Controls.jsx        control panel
  src/components/Graph.jsx           stress-strain and S-N charts (Chart.js)
  src/components/PhaseDiagram.jsx    Cu-Ni diagram, microstructure sketch, lever-rule readout
  src/App.jsx                        layout
docs/
  CrystalloLogic - Project Report.pdf / .docx
  images/                            screenshots and figures used here
```

## Limitations

- The coefficients are teaching values, not fits to a material. Deformation advances per animation frame and the strength is recalculated only when an input changes, so the curve and the toughness readout depend on how fast the load is changed.
- The chart scales elastic strain by 10 before adding the plastic-strain variable and labels the sum as percent. The tracer displacement is in display units although it is labeled nm.
- The Cu-Ni readout reports every point inside the two-phase lens as solid (see Results). The microstructure sketch follows the same wrong region.
- Switching structure keeps the selected preset index. Selecting the third FCC preset and then HCP looks up a preset that does not exist. Choose the first preset before switching.
- All slip-system buttons are drawn as selected, so the panel does not show which preset is active.
- After a fatigue failure the sample keeps a plastic strain of 0.5, which raises the threshold for the next test unless you press Reset Sample. The failure markers in the S-N chart are drawn with the chart's default dark border and are hard to see; the guide line ends at $10^8$ cycles while the life model reaches the endurance limit at $10^7$.
- The quench is a threshold switch with no cooling rate or kinetics, and the phase diagram drag accepts compositions and temperatures outside the ranges of the mechanical sliders.

## Report

- [CrystalloLogic - Project Report (PDF)](docs/CrystalloLogic%20-%20Project%20Report.pdf)
- [CrystalloLogic - Project Report (Word)](docs/CrystalloLogic%20-%20Project%20Report.docx)

## License

MIT. See [LICENSE](LICENSE).

## Author

Reza Barzegar, B.Sc. student in Mechanical Engineering, Sharif University of Technology
