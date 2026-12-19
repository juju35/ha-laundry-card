// Option A: illustrated 90px header, tinted tiles and outlined actions.
export const styles = (sway,angle) => `
    :host{display:block;min-width:0}
    ha-card{display:block;overflow:hidden;container-type:inline-size;color:var(--primary-text-color,#212121);background:var(--card-background-color,#fff);border-radius:var(--ha-card-border-radius,12px);--ink:color-mix(in srgb,var(--c) 70%,var(--primary-text-color,#212121));--wash:color-mix(in srgb,var(--c) 15%,var(--card-background-color,#fff));--muted:var(--secondary-text-color,#727272)}
    .hdr{position:relative;height:90px;overflow:hidden;background:linear-gradient(#bfe2fb,#e9f6fd 70%);--lc-sun:#ffc94d;--lc-cloud:#fff;--lc-storm:#a9b7c6;--lc-hill1:#c4e2a8;--lc-hill2:#9fcb7c;--lc-fence:#fff;--lc-wind:#8fc2ef;--lc-line:#6b5446}
    .hdr:has(.lc-rain){background:linear-gradient(#c9d5df,#e7eef3 70%)}
    .night{background:linear-gradient(#142033,#22344a 75%);--lc-sun:#e9eefc;--lc-cloud:#53657a;--lc-storm:#5f6f82;--lc-hill1:#2a3e3a;--lc-hill2:#22352c;--lc-fence:#8aa0b3;--lc-wind:#5d7fa1;--lc-line:#a9988c}
    .night:has(.lc-rain){background:linear-gradient(#1a222c,#27323e 75%)}
    .bg{position:absolute;left:0;top:0;width:100%;height:83px}
    .lc-stars{display:none}.night .lc-stars{display:inline}.night .lc-rays{display:none}.lc-shade{display:none}.night .lc-shade{display:inline}.night .lc-halo{display:none}
    .ground{position:absolute;inset:auto 0 0;height:7px;background:linear-gradient(#8cbc5f,#6f9f48);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.3)}
    .ground:before{content:"";position:absolute;left:0;right:0;top:-3px;height:3px;background:radial-gradient(circle at 50% 100%,#8cbc5f 1.6px,transparent 1.8px) 0 0/7px 3px repeat-x}
    .night .ground{filter:brightness(.5)}
    .scene{position:absolute;width:106px;right:10px;bottom:7px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.12))}
    .head{position:absolute;left:14px;right:125px;top:14px;display:flex;align-items:flex-start;gap:12px}
    .badge-icon{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--wash);color:var(--ink)}
    .titles{min-width:0;flex:1}
    .name,.sub,.pill{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .name{font-size:16px;font-weight:700;line-height:20px}
    .sub{font-size:12px;line-height:19px;color:var(--muted)}
    .pill{box-sizing:border-box;max-width:100%;width:fit-content;padding:3px 9px;border-radius:20px;color:var(--ink);background:var(--wash);border:1px solid color-mix(in srgb,var(--c) 35%,transparent);font-size:12px;font-weight:600;line-height:16px}
    .pill:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:6px;vertical-align:1px}
    .body{padding:12px 14px 14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow-wrap:anywhere}
    .tile{background:var(--secondary-background-color,rgba(127,127,127,.13));padding:10px 12px;border-radius:10px;font-size:11px;line-height:14px;font-weight:600;color:var(--muted)}
    .tile b{display:block;color:var(--primary-text-color,#212121);font-size:18px;line-height:23px;margin-top:1px}
    .tile:nth-child(odd):has(+footer),footer,button{grid-column:1/-1}
    footer{font-size:12px;line-height:17px;color:var(--muted);padding-top:2px}
    button{min-height:32px;border:1px solid color-mix(in srgb,var(--c) 75%,transparent);border-radius:18px;background:color-mix(in srgb,var(--c) 9%,transparent);color:var(--ink);font:inherit;font-weight:600;font-size:13px;cursor:pointer}
    button:focus-visible{outline:2px solid var(--primary-color,var(--c));outline-offset:2px}
    @container (min-width:435px){.pill{position:absolute;right:0;top:0;max-width:46%}.name{max-width:54%}}
    @container (max-width:365px){.badge-icon{display:none}.scene{width:86px}.head{right:102px}}
    @container (max-width:280px){.head{right:14px}.scene{opacity:.18}.tile{grid-column:1/-1}}
    @media(prefers-reduced-motion:no-preference){.fabric{transform-origin:50px 31px;animation:sway ${sway}s ease-in-out infinite alternate}.lc-cloud{animation:lc-bob 4s ease-in-out infinite}.lc-drift{animation:lc-drift 4s ease-in-out infinite}.lc-drift.d2{animation-delay:-2s}.lc-drift.d3{animation-duration:2s}.lc-rays{transform-origin:80px 16px;animation:lc-spin 4s linear infinite}.lc-halo{transform-box:fill-box;transform-origin:center;animation:lc-pulse 2s ease-in-out infinite}.lc-wind{animation:lc-wind 2s ease-in-out infinite}.lc-spark{transform-box:fill-box;transform-origin:center;animation:lc-twinkle 2s ease-in-out infinite}.lc-spark.d2{animation-delay:-.5s}.lc-spark.d3{animation-delay:-1s}.lc-rain path{animation:lc-fall 1s linear infinite}.lc-drip circle{animation:lc-drop 1s ease-in infinite}.lc-drip circle+circle{animation-delay:-.5s}.lc-star{animation:lc-blink 2s ease-in-out infinite}.lc-star.d2{animation-delay:-1s}
@keyframes sway{to{transform:skewX(${angle}deg)}}@keyframes lc-bob{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}@keyframes lc-drift{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}@keyframes lc-spin{to{transform:rotate(360deg)}}@keyframes lc-pulse{0%,100%{transform:scale(.9);opacity:.12}50%{transform:scale(1.15);opacity:.3}}@keyframes lc-wind{0%,100%{opacity:.15;transform:translateX(-5px)}50%{opacity:.78;transform:translateX(5px)}}@keyframes lc-twinkle{0%,100%{opacity:.25;transform:scale(.4) rotate(0deg)}50%{opacity:1;transform:scale(1.1) rotate(45deg)}}@keyframes lc-fall{0%{transform:translate(1px,-6px);opacity:0}30%{opacity:1}100%{transform:translate(-2px,10px);opacity:0}}@keyframes lc-drop{0%{transform:translateY(0);opacity:1}100%{transform:translateY(12px);opacity:0}}@keyframes lc-blink{0%,100%{opacity:.25}50%{opacity:1}}}
    .panel,details{grid-column:1/-1;min-width:0;background:var(--secondary-background-color,rgba(127,127,127,.13));padding:10px 12px;border-radius:10px;font-size:12px;line-height:1.45}
    .line{display:flex;align-items:center;gap:7px;justify-content:space-between;flex-wrap:wrap}
    .line+ .line{margin-top:5px}
    .minor{color:var(--muted);font-size:11px}
    .track{height:6px;border-radius:5px;background:color-mix(in srgb,currentColor 10%,transparent);margin:7px 0;overflow:hidden}
    .track i{display:block;background:var(--c);height:100%;border-radius:5px}
    .panel button,details button{width:100%;margin-top:8px}
    summary{cursor:pointer;font-weight:600}
    .strip{display:flex;height:30px;gap:1px;align-items:end;margin:6px 0 2px}
    .strip i{flex:1;background:var(--c);border-radius:2px 2px 0 0;min-width:0}
    .panel ha-icon{--mdc-icon-size:22px;color:var(--ink)}
    `;
