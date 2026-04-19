export function fmtRs(n) {
    const num = Number(n || 0);
    return num.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function n0(v) {
    const x = Number(v);
    return Number.isFinite(x) ? x : 0;
}
