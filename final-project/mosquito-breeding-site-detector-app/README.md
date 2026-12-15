# Mosquito Breeding Site Detector

A phone-friendly web app that spots containers where mosquitoes can breed (tires, bottles, vases, coconut shells and drain inlets) using a YOLOv8n model that runs **entirely in the browser**. It works offline after the first visit.

- Model: YOLOv8n trained on the VisText-Mosquito dataset (CC BY 4.0), exported to ONNX at 320, 416 and 640 px.
- Runtime: ONNX Runtime Web (WebAssembly), inside a Web Worker so the camera stays smooth.
- UI: React, TypeScript, Tailwind CSS v4, shadcn/ui-style components, lucide icons.
- Offline: service worker made by vite-plugin-pwa.

## Run it locally

```bash
npm install
npm run dev
```

Open the address it prints (http://localhost:5173). The camera works on `localhost` without HTTPS.

## Add the model files

Copy your three exported models into `public/models/` with exactly these names:

```
public/models/best_320.onnx
public/models/best_416.onnx
public/models/best_640.onnx
```

## Deploy (GitHub Pages)

1. Push this project to the `main` branch of your repo.
2. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds the app and publishes it. The link appears under Settings > Pages and in the Actions run.

## Offline use

Open the site once with internet. A badge in the header changes from "Saving for offline" to "Ready offline". After that the app, the runtime and the 320 and 416 models load without a connection. The 640 model is saved the first time you pick it.

## Folder guide

| Path | What it is |
|---|---|
| `src/` | The React app (screens in `components/`, camera and detection logic in `hooks/use-scanner.ts`) |
| `public/worker.js` | The inference worker (decoding and non-maximum suppression live here) |
| `public/ort/` | Self-hosted ONNX Runtime Web files, so nothing loads from a CDN |
| `public/models/` | The exported ONNX models |
| `vite.config.ts` | Build and offline (PWA) settings |

## Notes and limits

- It finds containers that can hold water. It cannot tell whether they hold water or larvae.
- The training photos come from Bangladesh, so results may differ in other places.
- Camera frames and photos never leave the device.
