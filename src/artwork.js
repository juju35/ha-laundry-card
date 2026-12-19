// Header artwork: a garden clothesline under a sky that follows the drying outlook.
// mode: "sun" (good drying window), "rain" (rain expected / no window), "dry" (laundry ready), "idle" (no data).

// Full-width sky behind the title: rolling hills, a garden fence, drifting clouds and night stars.
export const backdrop = (mode) => {
  const wet = mode === "rain";
  const stars = [
    [120, 4],
    [190, 7],
    [255, 3],
    [322, 8],
    [378, 4],
    [455, 6],
    [472, 2],
  ]
    .map(([x, y], i) => `<circle class="lc-star${i % 2 ? " d2" : ""}" cx="${x}" cy="${y}" r="${i % 3 ? 0.8 : 1.1}"/>`)
    .join("");
  const cloud = (x, y, s, cls) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cls}" d="M0 10a6 6 0 0 1 5-9 9 9 0 0 1 16 1 6 6 0 0 1 7 8Z"/></g>`;
  const posts = Array.from({ length: 24 }, (_, i) => `M${i * 25 + 4} 74v-11l2-2 2 2v11`).join("");
  return `<svg class="bg" aria-hidden="true" viewBox="0 0 600 83" preserveAspectRatio="xMaxYMax slice">
    <g class="lc-stars" fill="#fff">${stars}</g>
    <g fill="var(--lc-cloud)" opacity="${wet ? 0.95 : 0.7}">
      ${cloud(300, 2, 0.6, "lc-drift")}
      ${cloud(430, 2, 0.55, "lc-drift d2")}
      ${wet ? cloud(360, 10, 1.3, "lc-drift d3") : ""}
    </g>
    <path d="M0 66q70-22 150-6t160-8 160 4 130-4v31H0Z" fill="var(--lc-hill1)"/>
    <path d="M0 74q90-14 190-2t190-6 220 4v13H0Z" fill="var(--lc-hill2)"/>
    <path d="${posts}M0 66h600M0 70.5h600" fill="none" stroke="var(--lc-fence)" stroke-width="1.6" opacity=".55"/>
  </svg>`;
};

export const artwork = (mode = "sun") => {
  const wet = mode === "rain";
  const dry = mode === "dry";
  const sky = wet
    ? `<g class="lc-rain" stroke="#7fb2dd" stroke-width="1.3" stroke-linecap="round">
         <path d="M62 26l-2 5M72 25l-2 5M84 26l-2 5M66 33l-2 5M78 32l-2 5M90 32l-2 5"/>
       </g>
       <path class="lc-cloud" fill="var(--lc-storm)" d="M56 22a7 7 0 0 1 5-12 11 11 0 0 1 21-1 8 8 0 0 1 12 6 6 6 0 0 1-1 7Z"/>`
    : `<g class="lc-rays" stroke="var(--lc-sun)" stroke-width="1.5" stroke-linecap="round" opacity="0.75">
         <path d="M80 -1v3M80 31v3M63 16h3M94 16h3M68 4l2 2M90 26l2 2M68 28l2-2M90 6l2-2"/>
       </g>
       <circle cx="80" cy="16" r="16" fill="var(--lc-sun)" opacity=".18" class="lc-halo"/>
       <circle cx="80" cy="16" r="10.5" fill="var(--lc-sun)"/>
       <circle class="lc-shade" cx="85.5" cy="12" r="9" fill="#1c2b40"/>
       <path class="lc-cloud" fill="var(--lc-cloud)" d="M8 19a5 5 0 0 1 4-9 9 9 0 0 1 17 2 5 5 0 0 1 3 7Z"/>`;
  const sparks = dry
    ? `<g fill="#fff8d6">
         <path class="lc-spark" d="M18 52l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/>
         <path class="lc-spark d2" d="M55 40l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/>
         <path class="lc-spark d3" d="M96 44l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/>
       </g>`
    : "";
  const drips = wet
    ? `<g class="lc-drip" fill="#7fb2dd"><circle cx="34" cy="66" r="1"/><circle cx="77" cy="66" r="1"/></g>`
    : "";
  return `<svg aria-hidden="true" class="scene" viewBox="0 0 106 80">
    ${sky}
    <g class="lc-wind" fill="none" stroke="var(--lc-wind)" stroke-width="1.2" stroke-linecap="round">
      <path d="M10 40q8-2 16 0t14 0"/><path d="M52 46q8-2 16 0t14 0"/>
    </g>
    <!-- Posts with braces and the sagging line -->
    <path d="M6 22v58M100 22v58" stroke="#8a5d3b" stroke-width="4" stroke-linecap="round"/>
    <path d="M6 22v58M100 22v58" stroke="#b07c52" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M2 23h8M96 23h8" stroke="#6f4a2f" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M6 26q47 13 94 0" stroke="var(--lc-line)" fill="none" stroke-width="1.2"/>
    <g class="fabric">
      <!-- Striped T-shirt -->
      <path fill="#4a8fca" d="M22 30l8 1q5 8 10 1l7 .5 10 9-6 7-5-3v20l-25-2 2-19-6 4-5-8Z"/>
      <path fill="#e8f5ff" d="M21 47l25 2v3.6l-25-2zm-.3 7.5 25 2v3.4l-25-2Z"/>
      <path d="M30 31q5 6 10 1" fill="none" stroke="#2f6a9a" stroke-width="1"/>
      <!-- Towel with a border band -->
      <path fill="#f29b6b" d="M61 32l30-4 3 31-31 4Z"/>
      <path fill="#ffe8c8" d="M62.7 54.5l30.3-4 .3 3.2-30.3 4Z"/>
      <path d="M66 35l1.5 22M86 32l2 22" stroke="#e3845a" stroke-width=".6" opacity=".6"/>
    </g>
    <!-- Pegs -->
    <g fill="#d8a35f" stroke="#8a6034" stroke-width=".5">
      <rect x="23.4" y="26.5" width="3" height="6" rx="1"/><rect x="42.6" y="28.5" width="3" height="6" rx="1"/>
      <rect x="62" y="29" width="3" height="6" rx="1"/><rect x="85.6" y="26.2" width="3" height="6" rx="1"/>
    </g>
    ${drips}
    ${sparks}
    <!-- Grass tufts at the foot of the posts -->
    <path d="M0 80q2-6 4-1 1-5 3 0 2-4 4 1M94 80q2-6 4-1 1-5 3 0 2-4 4 1" fill="var(--lc-hill2)"/>
  </svg>`;
};
