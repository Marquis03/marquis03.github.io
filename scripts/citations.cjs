const fs = require("node:fs");
const path = require("node:path");

function attachCitations(papers, projectRoot) {
    const directory = path.join(projectRoot, "content", "citations");
    const remaining = new Set(fs.readdirSync(directory).filter((file) => file.endsWith(".bib")));
    const ids = new Set();
    const keys = new Set();

    for (const paper of papers) {
        const id = paper.id;
        if (typeof id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || ids.has(id)) {
            throw new Error(`Invalid or duplicate publication ID: ${id}`);
        }
        ids.add(id);
        const file = id + ".bib";
        if (!remaining.delete(file)) throw new Error(`Missing content/citations/${file}`);

        const bibtex = fs.readFileSync(path.join(directory, file), "utf8").replace(/\r\n/g, "\n").trim();
        const entries = [...bibtex.matchAll(/^\s*@\w+\s*\{\s*([^,\s]+)\s*,/gm)];
        if (entries.length !== 1 || !bibtex.endsWith("}")) {
            throw new Error(`Expected one BibTeX entry in ${file}`);
        }
        const key = entries[0][1];
        if (keys.has(key)) throw new Error(`Duplicate BibTeX key in ${file}: ${key}`);
        keys.add(key);
        paper.bibtex = bibtex;
    }

    if (remaining.size) throw new Error(`Unreferenced citations: ${[...remaining].join(", ")}`);
}

module.exports = { attachCitations };
