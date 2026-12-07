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
      r.classList.toggle("rbt-filtered", !words.every(w => text.includes(w)));
    });
  });
}

// The RBT version menu in the header. Pages hold every version's content in
// .rbt-v[data-version] blocks; the menu shows the chosen version's and hides the
// rest. The choice is kept for the next page. RBT_VERSIONS (newest first) is
// written by tools/pages.py to assets/versions.js.
const RBT_KEY = "rbt-version";
function rbtChosen() {
  const versions = window.RBT_VERSIONS ?? [];
  let v = null;
  try { v = localStorage.getItem(RBT_KEY); } catch (e) {}
  return versions.includes(v) ? v : versions[0];
}
function rbtShow(v) {
  document.documentElement.dataset.rbtVersion = v;
  document.querySelectorAll(".rbt-v").forEach(el => { el.hidden = el.dataset.version !== v; });
  // Feature table: rows of features not in this version are hidden, and zoom
  // columns sort by this version's values.
  document.querySelectorAll("table.rbt-toc tbody tr").forEach(tr => {
    tr.classList.toggle("rbt-out", !(tr.dataset.versions ?? "").split(" ").includes(v));
    tr.querySelectorAll("td[data-sorts]").forEach(td => {
      td.dataset.sort = JSON.parse(td.dataset.sorts)[v] ?? "99";
    });
  });
  document.querySelectorAll("select.rbt-version").forEach(s => { s.value = v; });
}
function rbtVersionMenu() {
  const versions = window.RBT_VERSIONS ?? [];
  const header = document.querySelector(".md-header__inner");
  if (versions.length && header && !header.querySelector(".rbt-version")) {
    const label = document.createElement("label");
    label.className = "rbt-version-menu";
    label.title = "RBT version shown on every page";
    const select = document.createElement("select");
    select.className = "rbt-version";
    select.setAttribute("aria-label", "RBT version");
    for (const v of versions) select.add(new Option(`RBT ${v}`, v));
    select.addEventListener("change", () => {
      try { localStorage.setItem(RBT_KEY, select.value); } catch (e) {}
      rbtShow(select.value);
    });
    label.append(select);
    const title = header.querySelector(".md-header__title");
    title ? title.after(label) : header.append(label);
  }
  if (versions.length) rbtShow(rbtChosen());
}

function rbtPage() { rbtVersionMenu(); rbtToc(); }
if (typeof document$ !== "undefined") document$.subscribe(rbtPage);
else document.addEventListener("DOMContentLoaded", rbtPage);
