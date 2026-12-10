// Two-handle sliders (.dual-range: two overlaid range inputs): draw the selected
// part between the two thumbs, and keep both thumbs reachable.
//
// Updated on every input event; call syncDualRanges() after setting the
// values from code.

function sync(dr) {
	const [a, b] = dr.querySelectorAll("input[type=range]");
	if (!a || !b) return;
	const min = +a.min, max = +a.max;
	const pct = v => ((v - min) / (max - min) * 100) + "%";
	dr.style.setProperty("--lo", pct(+a.value));
	dr.style.setProperty("--hi", pct(+b.value));
	// both thumbs at the right end: the first one on top, so that it can still be moved
	a.style.zIndex = +a.value >= +b.value && +a.value > (min + max) / 2 ? 2 : "";
}

export function syncDualRanges() {
	document.querySelectorAll(".dual-range").forEach(sync);
}

// bubbling listener: runs after the sliders' own listeners (which may correct the values)
document.addEventListener("input", e => {
	const dr = e.target.closest?.(".dual-range");
	if (dr) sync(dr);
});
