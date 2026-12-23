/* =========================================================
   INTERACTIVE FILTERS
   ========================================================= */

(() => {
    const references = window.references;
    const themes = window.referenceThemes;

let theme = null;
let type = "All";

const $ = s => document.querySelector(s);

const e = s => String(s ?? "").replace(
    /[&<>"']/g,
    x => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[x])
);


function setTheme(t, scroll = true) {

    theme = theme === t ? null : t;

    render();

    if (scroll) {

        $("#recommendations").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

}


/* =========================================================
   RENDER RECOMMENDATIONS
   ========================================================= */

function render() {

    const entries = references.filter(
        r => (type === "All" || r.sources.includes(type))
          && (!theme || r.themes.includes(theme))
    );

    $("#themes-grid").innerHTML = themes.map(([t,d]) => `

        <button class="theme ${theme === t ? 'active' : ''}"
                data-theme="${e(t)}"
                aria-pressed="${theme === t}">

            <span class="num">
                ${references.filter(r => r.themes.includes(t)).length}
                supporting references
            </span>

            <strong>${e(t)}</strong>

            <span class="explain">${e(d)}</span>

            <span class="view">Explore evidence</span>

        </button>

    `).join("");

    $("#count").textContent =
        entries.length + " of " + references.length +
        " references" + (theme ? " · " + theme : "");

    $("#clear").hidden = !theme;

    document.querySelectorAll(".filter").forEach(
        b => b.setAttribute("aria-pressed", b.dataset.type === type)
    );

    $("#cards").innerHTML = entries.length

        ? entries.map(r => `

        <article class="card box ${
            ["pratik","rajat"].includes(r.id) ? "featured" : ""
        }">

            <div class="person">

                <div class="avatar" aria-hidden="true">
                    ${e(r.initials)}
                </div>

                <div>
                    <h3>${e(r.name)}</h3>
                    <div class="role">${e(r.role)}</div>
                    <div class="context">${e(r.context)}</div>
                </div>

            </div>

            <div class="sources">

                ${r.sources.map(s =>
                    '<span class="source">' + e(s) + '</span>'
                ).join("")}

                ${r.date
                    ? '<span class="date">' + e(r.date) + '</span>'
                    : ""
                }

            </div>

            <blockquote class="quote">“${e(r.quote)}”</blockquote>

            <p class="summary">
                <b>Leadership evidence: </b>${e(r.summary)}
            </p>

            <div class="tags">

                ${r.themes.map(t =>
                    '<button class="tag" data-theme="' +
                    e(t) + '">' + e(t) + '</button>'
                ).join("")}

            </div>

            <div class="foot">

                <details>

                    <summary class="read">
                        Read full recommendation${r.texts.length > 1 ? "s" : ""}
                    </summary>

                    ${r.texts.map(t =>
                        '<div class="content-title">' +
                        e(t.title) +
                        '</div><div class="content">' +
                        e(t.text) +
                        '</div>'
                    ).join("")}

                </details>

                ${r.url
                    ? '<a class="profile" href="' +
                      e(r.url) +
                      '" target="_blank" rel="noopener">Recommender’s LinkedIn profile</a>'
                    : ""
                }

            </div>

        </article>

        `).join("")

        : `<div class="empty">

            <p>No references match these filters.</p>

            <button class="button filter" id="reset">
                Show all recommendations
            </button>

        </div>`;

}


/* =========================================================
   EVENT HANDLERS
   ========================================================= */

document.addEventListener("click", ev => {

    const b = ev.target.closest("button");

    if (!b) return;

    if (b.dataset.theme) {
        setTheme(b.dataset.theme);
    }

    if (b.dataset.type) {
        type = b.dataset.type;
        render();
    }

    if (b.id === "clear") {
        theme = null;
        render();
    }

    if (b.id === "reset") {
        theme = null;
        type = "All";
        render();
    }

    if (b.id === "print") {

        theme = null;
        type = "All";

        render();

        document.querySelectorAll("details").forEach(
            d => d.open = true
        );

        window.print();

    }

});

render();


/* =========================================================
   LINKEDIN NAVIGATION
   ========================================================= */

const linkedinLink =
    document.getElementById("linkedin-header");

const linkedinFallback =
    document.getElementById("linkedin-fallback");

linkedinLink.addEventListener("click", () => {
    linkedinFallback.hidden = false;
});

document.getElementById("dismiss-linkedin")
    .addEventListener("click", () => {
        linkedinFallback.hidden = true;
    });

document.getElementById("copy-linkedin")
    .addEventListener("click", async () => {

        const field = document.getElementById("linkedin-url");
        const btn = document.getElementById("copy-linkedin");

        try {

            await navigator.clipboard.writeText(field.value);
            btn.textContent = "Copied";

        } catch {

            field.focus();
            field.select();

            try {

                btn.textContent = document.execCommand("copy")
                    ? "Copied"
                    : "Select and copy";

            } catch {

                btn.textContent = "Select and copy";

            }

        }

    });


})();
