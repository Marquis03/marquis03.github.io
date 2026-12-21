const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { loadHomepageData } = require("./manifest.cjs");

const projectRoot = path.resolve(__dirname, "..");
const metricsPath = path.join(projectRoot, "content", "metrics.js");

function decodeHtmlEntities(value) {
    return String(value || "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function stripTags(value) {
    return decodeHtmlEntities(String(value || "").replace(/<[^>]+>/g, ""))
        .replace(/\s+/g, " ")
        .trim();
}

function normalizeTitle(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

function titlesMatch(a, b) {
    const na = normalizeTitle(a);
    const nb = normalizeTitle(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    const shorter = na.length <= nb.length ? na : nb;
    const longer = na.length <= nb.length ? nb : na;
    return shorter.length >= 18 && longer.startsWith(shorter);
}

function extractGithubRepo(links) {
    for (const link of links || []) {
        const match = String(link.url || "").match(
            /^https?:\/\/github\.com\/([^/]+)\/([^/?#]+)/i,
        );
        if (match) {
            return `${match[1]}/${match[2].replace(/\.git$/i, "")}`;
        }
    }
    return null;
}

function extractScholarUserId(profile) {
    const allLinks = [
        ...(profile?.links || []),
        ...(profile?.additionalProfiles || []),
    ];
    for (const link of allLinks) {
        const match = String(link.url || "").match(
            /scholar\.google\.[^/]+\/citations\?[^#]*\buser=([^&#]+)/i,
        );
        if (match) return decodeURIComponent(match[1]);
    }
    return null;
}

async function fetchGithubStars(repo) {
    const headers = {
        Accept: "application/vnd.github+json",
        "User-Agent": "marquis03-homepage-metrics",
    };
    if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(`https://api.github.com/repos/${repo}`, { headers });
    if (!response.ok) {
        throw new Error(`GitHub API ${response.status} for ${repo}`);
    }
    const json = await response.json();
    return Number.isInteger(json.stargazers_count) ? json.stargazers_count : null;
}

async function fetchScholarViaSerpApi(userId, apiKey) {
    const url = new URL("https://serpapi.com/search.json");
    url.searchParams.set("engine", "google_scholar_author");
    url.searchParams.set("author_id", userId);
    url.searchParams.set("num", "100");
    url.searchParams.set("api_key", apiKey);

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`SerpAPI ${response.status}`);
    }
    const json = await response.json();
    if (json.error) {
        throw new Error(`SerpAPI error: ${json.error}`);
    }

    const totalRow = json.cited_by?.table?.find((row) => row.citations);
    const totalCitations = Number(totalRow?.citations?.all || 0);
    const publications = (json.articles || []).map((article) => ({
        title: article.title || "",
        citations: Number(article.cited_by?.value || 0),
        citedByUrl: article.cited_by?.link || "",
    }));

    return { citations: totalCitations, publications };
}

function parseScholarProfileHtml(html) {
    if (!html.includes("gsc_a_tr") && !html.includes("gsc_rsb_std")) {
        throw new Error("Google Scholar returned an unexpected page (possibly rate-limited)");
    }

    const totalMatch = html.match(/<td class="gsc_rsb_std">(\d+)<\/td>/);
    const totalCitations = totalMatch ? Number(totalMatch[1]) : 0;

    const publications = [];
    const rowPattern = /<tr class="gsc_a_tr">([\s\S]*?)<\/tr>/g;
    let rowMatch;
    while ((rowMatch = rowPattern.exec(html)) !== null) {
        const rowHtml = rowMatch[1];
        const titleMatch = rowHtml.match(/<a[^>]*class="gsc_a_at"[^>]*>([\s\S]*?)<\/a>/);
        if (!titleMatch) continue;
        const title = stripTags(titleMatch[1]);

        const citeMatch = rowHtml.match(
            /<a[^>]*href="([^"]*)"[^>]*class="gsc_a_ac[^"]*"[^>]*>(\d*)<\/a>/,
        );
        const citations = citeMatch && citeMatch[2] ? Number(citeMatch[2]) : 0;
        const citedByUrl = citeMatch && citeMatch[1] ? decodeHtmlEntities(citeMatch[1]) : "";

        publications.push({ title, citations, citedByUrl });
    }

    return { citations: totalCitations, publications };
}

function fetchHtmlViaPythonUrllib(url) {
    const candidates = process.platform === "win32" ? ["python", "py"] : ["python3", "python"];
    const code =
        "import sys, urllib.request; " +
        "req = urllib.request.Request(sys.argv[1], headers={'Accept-Language': 'en-US,en;q=0.9'}); " +
        "sys.stdout.buffer.write(urllib.request.urlopen(req, timeout=20).read())";
    for (const cmd of candidates) {
        const result = spawnSync(cmd, ["-c", code, url], {
            encoding: "utf8",
            timeout: 25000,
        });
        if (result.error && result.error.code === "ENOENT") continue;
        if (result.status === 0 && result.stdout) {
            return result.stdout;
        }
        throw new Error((result.stderr || `python exit ${result.status}`).trim());
    }
    throw new Error("Python executable not found");
}

async function fetchScholarDirect(userId) {
    const url = `https://scholar.google.com/citations?user=${encodeURIComponent(userId)}&hl=en`;
    try {
        const response = await fetch(url, {
            headers: {
                "Accept-Language": "en-US,en;q=0.9",
            },
        });
        if (response.ok) {
            return parseScholarProfileHtml(await response.text());
        }
    } catch (_) {
        // Fall through to Python urllib (honors OS system proxy on Windows).
    }
    const html = fetchHtmlViaPythonUrllib(url);
    return parseScholarProfileHtml(html);
}

async function fetchGoogleScholar(userId) {
    if (process.env.SERPAPI_KEY) {
        console.log(`Fetching Google Scholar metrics via SerpAPI for user ${userId}...`);
        return fetchScholarViaSerpApi(userId, process.env.SERPAPI_KEY);
    }
    console.log(`Fetching Google Scholar metrics directly for user ${userId}...`);
    return fetchScholarDirect(userId);
}

function serializeMetrics(metrics) {
    const json = JSON.stringify(metrics, null, 4);
    return `window.HOMEPAGE_DATA = window.HOMEPAGE_DATA || {};\nwindow.HOMEPAGE_DATA.metrics = ${json};\n`;
}

function stableMetricsComparable(metrics) {
    return JSON.stringify({
        scholar: metrics.scholar,
        papers: metrics.papers,
    });
}

async function main() {
    const data = loadHomepageData(projectRoot);
    const previous = data.metrics || { updatedAt: "", scholar: { citations: 0 }, papers: {} };
    const next = {
        updatedAt: previous.updatedAt || "",
        scholar: {
            citations: Number(previous.scholar?.citations || 0),
        },
        papers: {},
    };

    for (const paper of data.research || []) {
        const prevPaper = previous.papers?.[paper.id] || {};
        next.papers[paper.id] = {
            ...(Number.isInteger(prevPaper.stars) ? { stars: prevPaper.stars } : {}),
            ...(Number.isInteger(prevPaper.citations) ? { citations: prevPaper.citations } : {}),
            ...(prevPaper.citedByUrl ? { citedByUrl: prevPaper.citedByUrl } : {}),
        };
    }

    // 1. Update GitHub Stars
    for (const paper of data.research || []) {
        const repo = extractGithubRepo(paper.links);
        if (!repo) continue;
        try {
            const stars = await fetchGithubStars(repo);
            if (stars !== null) {
                next.papers[paper.id].stars = stars;
                console.log(`  GitHub ${repo}: ${stars} stars`);
            }
        } catch (error) {
            console.warn(`  [warn] Failed to fetch GitHub stars for ${repo}: ${error.message}`);
        }
    }

    // 2. Update Google Scholar citations
    const scholarUserId = extractScholarUserId(data.profile);
    if (scholarUserId) {
        try {
            const scholarData = await fetchGoogleScholar(scholarUserId);
            if (Number.isInteger(scholarData.citations) && scholarData.citations >= 0) {
                next.scholar.citations = scholarData.citations;
                console.log(`  Google Scholar total citations: ${scholarData.citations}`);
            }

            for (const paper of data.research || []) {
                const matched = (scholarData.publications || []).find((entry) =>
                    titlesMatch(entry.title, paper.title),
                );
                if (matched) {
                    next.papers[paper.id].citations = matched.citations;
                    if (matched.citedByUrl) {
                        next.papers[paper.id].citedByUrl = matched.citedByUrl;
                    }
                    console.log(`  Scholar "${paper.id}": ${matched.citations} citations`);
                }
            }
        } catch (error) {
            console.warn(`  [warn] Google Scholar fetch skipped/failed (keeping previous values): ${error.message}`);
        }
    }

    for (const [id, entry] of Object.entries(next.papers)) {
        if (Object.keys(entry).length === 0) {
            delete next.papers[id];
        }
    }

    const changed =
        stableMetricsComparable(previous) !== stableMetricsComparable(next) ||
        process.argv.includes("--force");

    if (!changed && fs.existsSync(metricsPath)) {
        console.log("Metrics unchanged; content/metrics.js left untouched.");
        return;
    }

    next.updatedAt = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(metricsPath, serializeMetrics(next), "utf8");
    console.log(`Updated content/metrics.js (${next.updatedAt}).`);
}

main().catch((error) => {
    console.error("Failed to update metrics:", error);
    process.exitCode = 1;
});
