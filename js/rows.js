// data/<type>.json stores the table rows column-wise (see R/export_data.R):
// { f: [...], c: [...], min_dist: [...], inter_wing_dist: null, ... }
// -> [{ f, c, min_dist, inter_wing_dist: null, ... }, ...]
export function expandRows(cols) {
	if (Array.isArray(cols)) return cols;
	const keys = Object.keys(cols);
	return cols.f.map((_, i) => {
		const r = {};
		for (const k of keys) r[k] = cols[k] === null ? null : cols[k][i];
		return r;
	});
}
