import JSZip from "jszip";

export async function exportProjectAsZip(): Promise<Blob> {
  const zip = new JSZip();

  // Root files
  zip.file("package.json", JSON.stringify({
    name: "sentinel-ai-risk-copilot",
    version: "1.0.0",
    private: true,
    type: "module",
    scripts: {
      dev: "tsx server.ts",
      build: "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs",
      start: "node dist/server.cjs",
      lint: "tsc --noEmit"
    },
    dependencies: {
      "@google/genai": "^2.4.0",
      "@tailwindcss/vite": "^4.1.14",
      "@vitejs/plugin-react": "^5.0.4",
      "dotenv": "^17.2.3",
      "express": "^4.21.2",
      "jszip": "^3.10.1",
      "canvas-confetti": "^1.9.4",
      "lucide-react": "^0.546.0",
      "motion": "^12.23.24",
      "react": "^19.0.1",
      "react-dom": "^19.0.1",
      "vite": "^6.2.3"
    },
    devDependencies: {
      "@types/express": "^4.17.21",
      "@types/node": "^22.14.0",
      "autoprefixer": "^10.4.21",
      "esbuild": "^0.25.0",
      "tailwindcss": "^4.1.14",
      "tsx": "^4.21.0",
      "typescript": "~5.8.2"
    }
  }, null, 2));

  zip.file(".env.example", `GEMINI_API_KEY="YOUR_GEMINI_API_KEY"\nPORT=3000\n`);
  zip.file("metadata.json", JSON.stringify({
    name: "SentinelAI Risk Copilot",
    description: "Real-time transaction fraud detection, adaptive risk scoring engine, and beginner-friendly AI voice copilot.",
    requestFramePermissions: ["microphone"],
    majorCapabilities: ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
  }, null, 2));

  zip.file("README.md", `# SentinelAI Risk Copilot
Dual-Purpose Real-Time Transaction Fraud Detection & Adaptive Risk Scoring System

### Key Capabilities:
1. **High-Precision Risk Scoring Engine**: Evaluates payment payloads across Amount, Velocity, Geo-Distance, Device Trust, and Timing Outliers.
2. **Explainable AI (XAI)**: Exact factor attributions (+X pts / -Y pts) explaining why scores are modified.
3. **Decision Classification**:
   - Risk 0–34: **ALLOW**
   - Risk 35–69: **FLAG_2FA**
   - Risk 70–100: **BLOCK**
4. **Beginner-Friendly AI Copilot Bot**: Interactive voice and text assistant that translates complex fintech risk anomalies into clear, everyday English.

### Quickstart:
\`\`\`bash
npm install
npm run dev
\`\`\`
Visit \`http://localhost:3000\`
`);

  return await zip.generateAsync({ type: "blob" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
