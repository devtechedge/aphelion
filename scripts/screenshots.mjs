import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

const BASE = process.env.APHELION_URL ?? "https://aphelion-alpha.vercel.app";

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(BASE);
await page.locator("canvas").first().waitFor({ state: "visible", timeout: 90_000 });
await page.waitForTimeout(3500);
await page.screenshot({ path: `${OUT}/01-system-map.png` });

await page.getByTestId("body-select-vireo").click();
await page.waitForTimeout(1500);
await page.getByRole("button", { name: "Inspect" }).click();
await page.waitForTimeout(3500);
await page.screenshot({ path: `${OUT}/02-inspect.png` });

await page.getByTestId("target-vireo").click();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/03-mission.png` });

// Social preview card: pure HTML/CSS render, not the WebGL canvas.
const social = await browser.newPage({ viewport: { width: 1280, height: 640 } });
await social.setContent(`<!doctype html><html><head><style>
  body { margin:0; width:1280px; height:640px; overflow:hidden;
    font-family:Inter, system-ui, sans-serif; color:#e8edf5;
    background: radial-gradient(1200px 600px at 80% -10%, #1a2a4a 0%, #0a1020 45%, #05070f 70%);
  }
  .sun { position:absolute; left:120px; top:210px; width:220px; height:220px; border-radius:50%;
    background: radial-gradient(circle at 38% 35%, #ffe6bd 0%, #ffb36b 45%, #ff8a3d 100%); }
  .orbit { position:absolute; left:70px; top:170px; width:320px; height:300px; border-radius:50%;
    border:2px solid rgba(127,216,255,.5); transform: rotate(-14deg); }
  .planet { position:absolute; width:34px; height:34px; border-radius:50%; }
  h1 { position:absolute; left:480px; top:150px; font-size:64px; letter-spacing:4px;
    color:#ffb36b; margin:0; font-weight:800; }
  p { position:absolute; left:486px; top:240px; font-size:26px; color:#7fd8ff; margin:0; }
  .sub { position:absolute; left:486px; top:300px; font-size:19px; color:#9fb0c8; max-width:640px; }
  .badge { position:absolute; left:486px; top:420px; font-size:16px; color:#05070f;
    background:#ffb36b; padding:10px 18px; border-radius:999px; font-weight:700; letter-spacing:1px; }
</style></head><body>
  <div class="orbit"></div><div class="sun"></div>
  <div class="planet" style="left:330px; top:205px; background:#c9a26b;"></div>
  <div class="planet" style="left:260px; top:250px; background:#b9c4d4; box-shadow:0 0 12px rgba(185,196,212,.5);"></div>
  <h1>APHELION</h1><p>Orbital mechanics observation deck</p>
  <div class="sub">Fly a probe across a fully procedural solar system with real Hohmann transfers, gravity assists, and time warp.</div>
  <div class="badge">aphelion-alpha.vercel.app</div>
</body></html>`);
await social.screenshot({ path: `${OUT}/social-preview.png` });

await browser.close();
console.log("screenshots written to", OUT);
