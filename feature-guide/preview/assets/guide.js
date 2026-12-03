// Sort and filter the feature table of contents. Material's instant navigation
// swaps pages without a reload, so this runs on each page through document$.
function rbtToc() {
  const table = document.querySelector("table.rbt-toc");
  if (!table || table.dataset.ready) return;
  table.dataset.ready = "1";
  const body = table.tBodies[0];
  const rows = [...body.rows];
  const key = (row, i) => row.cells[i].dataset.sort ?? row.cells[i].textContent.trim().toLowerCase();
  const num = v => (/^\d+(\.\d+)*/.test(v) ? v.match(/\d+/g).map(n => n.padStart(4, "0")).join(".") : v);

  table.querySelectorAll("th").forEach((th, i) => {
    if (th.hasAttribute("data-nosort")) return;
    th.tabIndex = 0;
    const sort = () => {
      const dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      table.querySelectorAll("th").forEach(h => h.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", dir);
      rows.sort((a, b) => num(key(a, i)).localeCompare(num(key(b, i))) * (dir === "ascending" ? 1 : -1));
      rows.forEach(r => body.appendChild(r));
    };
    th.addEventListener("click", sort);
    th.addEventListener("keydown", e => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), sort()));
  });

  const filter = document.querySelector("input.rbt-filter");
  if (filter) filter.addEventListener("input", () => {
    const words = filter.value.toLowerCase().split(/\s+/).filter(Boolean);
    rows.forEach(r => {
      const text = r.textContent.toLowerCase();
      r.hidden = !words.every(w => text.includes(w));
    });
  });
}

if (typeof document$ !== "undefined") document$.subscribe(rbtToc);
else document.addEventListener("DOMContentLoaded", rbtToc);
