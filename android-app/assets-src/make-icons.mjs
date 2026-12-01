// Renders launcher icons + splash from the MarketIQ logo using headless Chrome, then Python (PIL) resizes them into Android densities.
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const M = `<path d="M14 46V20l12 14 12-14v26" fill="none" stroke="url(#g)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="19" r="5" fill="#2ea0ff"/>`;
const defs = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#2ea0ff"/></linearGradient></defs>`;
const pages = {
  "foreground.png": [432, 432, true, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 104 104" width="432" height="432">${defs}${M}</svg>`],
  "full.png": [512, 512, true, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">${defs}<rect width="64" height="64" rx="16" fill="#0b1230"/>${M}</svg>`],
  "round.png": [512, 512, true, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">${defs}<circle cx="32" cy="32" r="32" fill="#0b1230"/><g transform="translate(6.4 6.4) scale(.8)">${M}</g></svg>`],
  "splash.png": [1080, 1920, false, `<div style="width:1080px;height:1920px;background:#0b1020;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="280" height="280">${defs}<rect width="64" height="64" rx="16" fill="#0b1230" stroke="#27315a" stroke-width=".6"/>${M}</svg><div style="margin-top:48px;color:#eef1ff;font-size:76px;font-weight:800;letter-spacing:-2px">MarketIQ <span style="color:#7c5cff">AI</span></div><div style="margin-top:12px;color:#9aa6d6;font-size:34px;letter-spacing:10px">STUDIO</div></div>`],
};
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox"] });
for (const [name, [w, h, transparent, html]] of Object.entries(pages)) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h });
  await p.setContent(`<html><body style="margin:0;background:${transparent ? "transparent" : "#0b1020"}">${html}</body></html>`);
  await p.screenshot({ path: `assets-src/${name}`, omitBackground: transparent }); await p.close();
}
await b.close(); console.log("rendered", Object.keys(pages).join(", "));
