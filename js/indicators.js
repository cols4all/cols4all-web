// What the scores in the Overview table mean, and how well each one is founded.
//
// - Column headings and group headings of the table are buttons: hovering
//   (mouse) or clicking/tapping them shows a popover with the explanation.
// - "About the scores" opens a dialog with all scores of the current palette
//   type, and the meaning of the status labels.
//
// Keep the status of each score in sync with the R package documentation.

import { tableColumns } from "./table.js";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Status labels, from best to least founded
export const STATUS = {
	descriptive: {
		label: "Descriptive",
		text: "A property of the colors that is computed exactly (e.g. the range of hues). It describes the palette; it is not a judgment."
	},
	standard: {
		label: "Standard",
		text: "Computed with a widely used standard (WCAG 2 contrast ratio). The standard itself is not beyond criticism, but it is the common reference."
	},
	model: {
		label: "Model-based",
		text: "Based on published, empirically fitted models. However, the way cols4all applies and combines them, and its thresholds, have not been validated."
	},
	experimental: {
		label: "Experimental",
		text: "A heuristic, based on design guidelines and literature, that has not (yet) been empirically validated. Its thresholds were chosen by the cols4all authors. Useful as a warning sign, not as proof."
	}
};
export const STATUS_ORDER = ["descriptive", "standard", "model", "experimental"];

export const statusPill = st => STATUS[st]
	? `<span class="status-pill" data-status="${st}" title="${esc(STATUS[st].text)}">${STATUS[st].label}</span>` : "";

const isCatLike = type => type === "cat" || type === "bivc";

const SZAFIR = "Szafir (2018)";
const MACHADO = "Machado et al. (2009)";

// Group headings above the score columns (labels as in table.js groupSpans())
const GROUPS = {
	"Separability": {
		status: "model",
		text: `Can the colors be told apart? For each vision type, the expected share of people that can tell the two least
			separable colors of the palette apart when they are used for thin lines.
			Columns: <b>N</b> normal color vision, <b>D</b> deutan and <b>P</b> protan (both red-green color blind),
			<b>T</b> tritan (blue-yellow color blind).<br>
			Computed with the color difference model of ${SZAFIR}, applied to colors simulated for color blindness (${MACHADO}).
			Both models are empirical, but the Szafir model was fitted for people with normal color vision, on a white background;
			that it also holds for simulated colors is an assumption.<br>
			☺☺ at least 95% · ☺ at least 90% · 👁 50% or less`
	},
	"Colorblind-friendly": {
		status: "experimental",
		text: `Can people with color blindness still distinguish the colors? Based on color differences (CIEDE2000)
			between the colors simulated for deutan, protan and tritan vision (${MACHADO}): the smallest step between
			neighboring colors and, for diverging palettes, the distance between the two sides.
			The color differences are standard; the thresholds that make a palette colorblind-friendly were chosen by the cols4all authors.`
	},
	"Hue": {
		status: "experimental",
		text: `Which hues (red, yellow, green, blue, ...) the palette uses, measured in the HCL color space.
			The measurement itself is exact; the classes (e.g. "rainbow") and the advice that goes with them follow design guidelines.`
	},
	"Chroma": {
		status: "experimental",
		text: `How vivid (saturated) the colors are, measured as chroma in the HCL color space.
			The measurement is exact; the classes "vivid" and "pastel" and their advice follow design guidelines.`
	},
	"Contrast Ratio": {
		status: "standard",
		text: `Contrast ratio as defined by WCAG 2, from 1 (no contrast) to 21 (black and white): with the background
			(<b>wt</b> white, <b>bk</b> black) and, for categorical palettes, between the palette colors (<b>eq.</b>).`
	},
	"Luminance": {
		status: "descriptive",
		text: "How light the colors are, measured as luminance in the HCL color space (0 = black, 100 = white)."
	}
};

// Columns. text: string or function of the palette type
const COLS = {
	nmax: { status: "descriptive", text: "The maximum number of colors of the palette. Not a score." },
	cbfriendly: {
		status: type => (isCatLike(type) ? "model" : "experimental"),
		text: type => (isCatLike(type)
			? `Is the palette suitable for people with color blindness (deutan and protan; tritan if "Include tritan" is checked)?
				Based on the expected share of people that can tell the two least separable colors apart (see Separability).<br>
				☺☺ at least 95% · ☺ at least 90% · 👀 50% or less`
			: `Is the palette suitable for people with color blindness? Based on the color differences between the colors
				as simulated for deutan, protan and (if "Include tritan" is checked) tritan vision.<br>
				☺ the differences are large enough · 👀 some colors are hard to distinguish`)
	},
	cbf_none: { status: "model", text: "Normal color vision: the baseline (not a color blindness measure)." },
	cbf_deutan: { status: "model", text: "Deutan: red-green color blindness, about 5% of men and 0.4% of women." },
	cbf_protan: { status: "model", text: "Protan: also red-green color blindness, about 1% of men." },
	cbf_tritan: { status: "model", text: "Tritan: blue-yellow color blindness, about 1 in 10,000 people." },
	hues: {
		status: "experimental",
		text: type => ({
			cat: "🌈 the hues are spread over the whole spectrum (hue spread above 90%).",
			seq: "🌈 spectral (\"rainbow\") palette: a hue range of 180° or more. Easy to distinguish, but less suited to read quantities. 🖌 single hue (range below 15°): good for quantities, but neighboring colors are harder to distinguish."
		}[type] || "🌈 spectral (\"rainbow\"): one of the sides spans 90° or more of hues. 🖌 single hue per side (below 20°).")
	},
	chroma: {
		status: "experimental",
		text: "🕶 vivid colors present (chroma 100 or more): ideal for small objects that should stand out, but may cause eye fatigue in large areas. ❉ only pastel colors (chroma below 70): suited for large areas, such as maps."
	},
	fair: {
		status: "experimental",
		text: type => `Do the colors stand out about equally? Based on the range of chroma${isCatLike(type) ? " and luminance" : ""} of the colors:
			the smaller the range, the fairer. ♡ fair (fairness score 75 or more) · ⨯ unfair (below 25).
			The fairness function and its thresholds were chosen by the cols4all authors. See the tab HCL Analysis.`
	},
	contrastWT: {
		status: "standard",
		text: "🏳 every color has a contrast ratio of at least 3 with white: the WCAG minimum for graphics and large text. Normal text needs 4.5 (AA) or 7 (AAA)."
	},
	contrastBK: {
		status: "standard",
		text: "🏴 every color has a contrast ratio of at least 3 with black: the WCAG minimum for graphics and large text. Normal text needs 4.5 (AA) or 7 (AAA)."
	},
	equiluminance: {
		status: "experimental",
		text: "Some colors are (almost) equally light: a contrast ratio below 1.2. The edge between such colors is hard to see, and may even seem to flicker, so borders are recommended. The effect is known from vision science; the threshold was chosen by the cols4all authors. See the tab Contrast."
	},
	float: {
		status: "experimental",
		text: "🔹 the palette contains a pure blue that may seem to float (a 3D effect) next to red, especially on a dark background. This illusion (chromostereopsis) is well known; when a palette color triggers it is a rule of thumb. See the tab 3D Blues."
	},
	nameable: {
		status: "experimental",
		text: "✧ each color has its own common color name, and no two colors share a name. Easy-to-name colors are easier to remember and to refer to. The naming model is still being developed. See the tab Naming."
	}
};

// Raw scores (shown with "Show scores"): status of the group they belong to
const RAW_STATUS = {
	min_dist_none: "model", min_dist_deutan: "model", min_dist_protan: "model", min_dist_tritan: "model",
	min_dist_overall: "model", min_dist_overall_dp: "model",
	min_dist: "experimental", min_step: "experimental", inter_wing_dist: "experimental", tri_ineq: "experimental",
	fairness: "experimental", Blues: "experimental",
	CRwt: "standard", CRbk: "standard", CRmin: "standard",
	H: "descriptive", HL: "descriptive", HR: "descriptive", Hwidth: "descriptive", Hspread: "descriptive",
	HwidthL: "descriptive", HwidthR: "descriptive", Cmax: "descriptive", Crange: "descriptive",
	Lmid: "descriptive", Lrange: "descriptive"
};

const val = (x, type) => (typeof x === "function" ? x(type) : x);
const plain = s => String(s || "").replace(/&nbsp;/g, " ").replace(/\n/g, " ");

// Filters in the menu (key "f:<filter>")
const FILTERS = {
	nmax: { status: null, text: `Only palettes that have exactly the chosen number of colors.
		Otherwise larger palettes are included too, of which the first colors are shown.` },
	cbf: { status: type => (isCatLike(type) ? "model" : "experimental"),
		text: type => `Only colorblind-friendly palettes (${isCatLike(type) ? "☺ or ☺☺" : "☺"}): the colors can be told apart by people with
		red-green color blindness (deutan and protan), and also tritan if "Include tritan" is checked.` },
	fair: { status: "experimental", text: "Only fair palettes (♡): all colors stand out about equally, so that no color dominates." },
	crW: { status: "standard", text: `Only palettes of which every color has a contrast ratio of at least 3 with white (🏳),
		the WCAG minimum for graphics: suited for a white background.` },
	crB: { status: "standard", text: `Only palettes of which every color has a contrast ratio of at least 3 with black (🏴),
		the WCAG minimum for graphics: suited for a black background.` },
	naming: { status: "experimental", text: "Only palettes of which the colors are easy to name (✧): each color has its own common color name." },
	include_tritan: { status: "model", text: `Also require that the colors can be told apart with tritan (blue-yellow) color blindness.
		This is rare (about 1 in 10,000 people), so it is not required by default.` }
};

// { title, status, html } of a column q, a group heading "g:<label>", or a filter "f:<key>"
export function describe(meta, key, type) {
	if (key.startsWith("f:")) {
		const k = key.slice(2), f = FILTERS[k];
		const title = k === "include_tritan" ? "Include tritan" : meta.filter_labels[k] || k;
		return f ? { title: "Filter: " + title, status: val(f.status, type), html: val(f.text, type) } : null;
	}
	if (key.startsWith("g:")) {
		const label = key.slice(2);
		const g = GROUPS[label];
		return g ? { title: label, status: g.status, html: g.text } : null;
	}
	const c = COLS[key];
	const tip = meta.headers[key]?.tooltip || "";
	const title = plain(meta.labels[key] || meta.headers[key]?.html || key);
	if (c) return { title, status: val(c.status, type), html: val(c.text, type) };
	if (RAW_STATUS[key]) return { title, status: RAW_STATUS[key], html: esc(tip) + (tip ? ". " : "") + "Underlying score (see the column heading above it)." };
	return tip ? { title, status: null, html: esc(tip) } : null;
}

export function statusOf(meta, key, type) {
	return describe(meta, key, type)?.status || null;
}

// ---------- popover ----------

let pop = null, popBtn = null, pinned = false, hoverTimer = null, typeFn = () => null;
const HOVER_DELAY = 150; // ms (the native tooltips wait about a second)

function hidePopover() {
	clearTimeout(hoverTimer);
	if (!pop) return;
	pop.hidden = true;
	popBtn?.setAttribute("aria-expanded", "false");
	popBtn = null;
	pinned = false;
}

function showPopover(btn, meta, pin) {
	const type = btn.closest("table")?.dataset.type || typeFn();
	const d = describe(meta, btn.dataset.info, type);
	if (!d) return;
	if (!pop) {
		pop = document.createElement("div");
		pop.id = "hpop";
		pop.className = "hpop";
		pop.setAttribute("role", "tooltip");
		pop.hidden = true;
		document.body.appendChild(pop);
		pop.addEventListener("click", e => {
			if (e.target.closest("[data-act=guide]")) { hidePopover(); openGuide(meta, type); }
		});
		pop.addEventListener("mouseenter", () => clearTimeout(hoverTimer));
		pop.addEventListener("mouseleave", () => { if (!pinned) hoverTimer = setTimeout(hidePopover, HOVER_DELAY); });
	}
	popBtn?.setAttribute("aria-expanded", "false");
	popBtn = btn;
	pinned = pin;
	btn.setAttribute("aria-expanded", "true");
	pop.innerHTML = `<div class="hpop-head"><b>${esc(d.title)}</b>${statusPill(d.status)}</div>
		<p>${d.html}</p>
		${d.status ? `<p class="hpop-status">${STATUS[d.status].text}</p>` : ""}
		<button type="button" class="link-btn" data-act="guide">All scores explained</button>`;
	pop.hidden = false;
	// below the heading, within the window
	const b = btn.getBoundingClientRect();
	const w = pop.offsetWidth, h = pop.offsetHeight;
	let x = Math.min(Math.max(8, b.left + b.width / 2 - w / 2), window.innerWidth - w - 8);
	let y = b.bottom + 6;
	if (y + h > window.innerHeight - 8 && b.top - h - 6 > 8) y = b.top - h - 6;
	// filters: right of the longest filter text if there is room, so that it does not cover the other filters
	// (the labels themselves can be much wider than their text)
	const fs = btn.dataset.info.startsWith("f:") && btn.closest("fieldset");
	const textRight = fs && Math.max(...[...fs.querySelectorAll("[data-info]")].map(l => {
		const r = document.createRange();
		r.selectNodeContents(l);
		return r.getBoundingClientRect().right;
	}));
	if (fs && textRight + 16 + w < window.innerWidth - 8) {
		x = textRight + 16;
		y = Math.min(Math.max(8, b.top - 8), window.innerHeight - h - 8);
	}
	pop.style.left = x + "px";
	pop.style.top = y + "px";
}

// ---------- guide dialog ----------

const TYPE_NAMES = { cat: "categorical", seq: "sequential", div: "diverging", cyc: "cyclic",
	bivs: "bivariate (sequential x sequential)", bivc: "bivariate (sequential x categorical)",
	bivd: "bivariate (sequential x diverging)", bivg: "bivariate (sequential x desaturated)" };

// The table's column groups, in table order (as table.js groupSpans())
function guideItems(meta, type) {
	const { qn } = tableColumns(type, false);
	const groupOf = q => (q.startsWith("cbf") ? (isCatLike(type) ? "Separability" : "Colorblind-friendly")
		: q === "hues" ? "Hue" : q === "chroma" ? "Chroma"
		: ["contrastWT", "contrastBK", "equiluminance"].includes(q) ? "Contrast Ratio" : null);
	const out = [];
	let last = null;
	for (const q of qn) {
		const g = groupOf(q);
		if (g && g !== last) out.push({ group: g });
		last = g;
		out.push({ q, inGroup: !!g });
	}
	return out;
}

export function openGuide(meta, type) {
	const dlg = document.getElementById("guide-dialog");
	const items = guideItems(meta, type).map(it => {
		if (it.group) {
			const d = describe(meta, "g:" + it.group, type);
			return `<h4>${esc(it.group)} ${statusPill(d.status)}</h4><p>${d.html}</p>`;
		}
		const d = describe(meta, it.q, type);
		if (!d) return "";
		const head = esc(plain(meta.headers[it.q]?.html || d.title));
		return `<div class="guide-col${it.inGroup ? " sub" : ""}"><b>${head}</b>${head !== esc(d.title) ? ` <span class="muted">(${esc(d.title)})</span>` : ""}
			${statusPill(d.status)}<p>${d.html}</p></div>`;
	}).join("");
	const legend = STATUS_ORDER.map(st => `<li>${statusPill(st)} ${STATUS[st].text}</li>`).join("");
	dlg.querySelector("#guide-body").innerHTML = `
		<p>The scores in the Overview table help to find suitable palettes. Most of them are <b>experimental</b>:
			heuristics based on design guidelines and literature that have not (yet) been empirically validated.
			Each score has one of these status labels:</p>
		<ul class="status-legend">${legend}</ul>
		<h3>Scores of ${TYPE_NAMES[type] || type} palettes</h3>
		${items}
		<p class="hint">Other palette types have partly different scores: select another palette type to see them.
			Check "Show scores" (under Underlying scores) to see the numbers behind the symbols.</p>
		<h4>References</h4>
		<p class="refs">Machado, G.M., Oliveira, M.M. and Fernandes, L.A.F. (2009). A physiologically-based model for simulation of color vision deficiency.
			<i>IEEE Transactions on Visualization and Computer Graphics</i>, 15(6), 1291-1298.
			<a href="https://doi.org/10.1109/TVCG.2009.113" target="_blank" rel="noopener">doi:10.1109/TVCG.2009.113</a><br>
			Szafir, D.A. (2018). Modeling Color Difference for Visualization Design.
			<i>IEEE Transactions on Visualization and Computer Graphics</i>, 24(1), 392-401.
			<a href="https://doi.org/10.1109/TVCG.2017.2744359" target="_blank" rel="noopener">doi:10.1109/TVCG.2017.2744359</a><br>
			W3C (2023). Web Content Accessibility Guidelines (WCAG) 2.2.
			<a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener">w3.org/TR/WCAG22</a></p>
		<p class="hint">More background and references: the <span aria-hidden="true">&#128214;</span> buttons in the analysis tabs.</p>`;
	if (!dlg.open) dlg.showModal();
	dlg.scrollTop = 0;
}

// ---------- setup ----------

export function setupIndicators(meta, getType) {
	const wrap = document.getElementById("table-wrap");
	const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
	typeFn = getType;

	// filters in the menu: explained on hover, and on keyboard focus of the checkbox
	// (a click or tap toggles the checkbox, so it does not pin the explanation)
	const menu = document.getElementById("filter-wrap");
	menu.addEventListener("mouseover", e => {
		const lab = e.target.closest("[data-info]");
		if (!lab || !fine.matches || pinned || popBtn === lab) return;
		clearTimeout(hoverTimer);
		hoverTimer = setTimeout(() => showPopover(lab, meta, false), HOVER_DELAY);
	});
	menu.addEventListener("mouseout", e => {
		const lab = e.target.closest("[data-info]");
		if (!lab || lab.contains(e.relatedTarget) || pinned) return;
		clearTimeout(hoverTimer);
		hoverTimer = setTimeout(() => { if (!pinned && !pop?.matches(":hover")) hidePopover(); }, HOVER_DELAY);
	});
	menu.addEventListener("focusin", e => {
		const lab = e.target.closest("[data-info]");
		if (lab && e.target.matches(":focus-visible")) showPopover(lab, meta, false);
	});
	menu.addEventListener("focusout", e => {
		if (!pinned && e.target.closest("[data-info]") && !pop?.contains(e.relatedTarget)) hidePopover();
	});

	wrap.addEventListener("click", e => {
		const btn = e.target.closest("button.hbtn");
		if (!btn) return;
		e.stopPropagation();
		if (popBtn === btn && pinned) hidePopover();
		else showPopover(btn, meta, true);
	});
	wrap.addEventListener("mouseover", e => {
		const btn = e.target.closest("button.hbtn");
		if (!btn || !fine.matches || pinned || popBtn === btn) return;
		clearTimeout(hoverTimer);
		hoverTimer = setTimeout(() => showPopover(btn, meta, false), HOVER_DELAY);
	});
	wrap.addEventListener("mouseout", e => {
		const btn = e.target.closest("button.hbtn");
		if (!btn || btn.contains(e.relatedTarget) || pinned) return;
		clearTimeout(hoverTimer);
		hoverTimer = setTimeout(() => { if (!pinned && !pop?.matches(":hover")) hidePopover(); }, HOVER_DELAY);
	});
	wrap.addEventListener("focusin", e => {
		const btn = e.target.closest("button.hbtn");
		if (btn && btn.matches(":focus-visible")) showPopover(btn, meta, false);
	});
	wrap.addEventListener("focusout", e => {
		if (!pinned && e.target.closest("button.hbtn") && !pop?.contains(e.relatedTarget)) hidePopover();
	});
	document.addEventListener("click", e => { if (pop && !pop.contains(e.target)) hidePopover(); });
	document.addEventListener("keydown", e => { if (e.key === "Escape" && pop && !pop.hidden) { popBtn?.focus(); hidePopover(); } });
	wrap.addEventListener("scroll", hidePopover, { passive: true });
	window.addEventListener("scroll", hidePopover, { passive: true });
	window.addEventListener("resize", hidePopover);

	document.querySelectorAll("[data-guide]").forEach(b => b.addEventListener("click", e => {
		e.preventDefault();
		b.closest("dialog")?.close();
		openGuide(meta, getType());
	}));
	const dlg = document.getElementById("guide-dialog");
	dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

	// status pills in the analysis tabs and the about dialog
	document.querySelectorAll("[data-status-pill]").forEach(el => { el.outerHTML = statusPill(el.dataset.statusPill); });
	const legend = document.getElementById("about-status");
	if (legend) legend.innerHTML = STATUS_ORDER.map(st => `<li>${statusPill(st)} ${STATUS[st].text}</li>`).join("");
}
