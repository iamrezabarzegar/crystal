# CrystalloLogic

CrystalloLogic is a browser-based Science of Materials course project by Reza Barzegar. It combines an interactive crystal lattice with demonstrations of slip, strengthening, fatigue, diffusion, and phase equilibrium. The [project report](docs/CrystalloLogic%20-%20Project%20Report.pdf) presents numerical checks and model limitations.

## Run locally

Use Node.js 20.19 or later in the 20.x series, or 22.12 or later, with npm. From the repository root, run the following commands.

```sh
cd crystallologic
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm run lint` to check the source and `npm run build` to create the production bundle in `crystallologic/dist/`.

## Explore the model

- Rotate the FCC, BCC, or HCP lattice, select a preset plane and direction, or enable the custom Miller slicer. Set FCC to at least 1180 K and use Rapid Quench to see the illustrative BCT geometry.
- Change the stress, temperature, grain slider, and solute setting to see the resolved shear and stress–strain response. Switch to the fatigue view, set the cyclic stress amplitude, and start the test to see the model's life and damage indicators.
- Open the Cu–Ni diagram and drag the point to change composition and temperature. The two boundary curves are teaching approximations.

## Model scope

The app uses idealized lattices and teaching coefficients. Plastic deformation advances per frame, and the fatigue and tracer displays are illustrative. The phase readout can report an interior Cu–Ni two-phase point as solid. Changing to a structure with fewer presets can also leave an invalid plane selection. Choose the first preset before changing structure.

The application is under [`crystallologic/`](crystallologic/). React renders the interface, React Three Fiber renders the lattice, Zustand stores simulation state, and Chart.js plots the response.
