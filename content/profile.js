window.HOMEPAGE_DATA = window.HOMEPAGE_DATA || {};
{
const organizations = window.HOMEPAGE_DATA.organizations;
const xmu = organizations.xmu;
const swufe = organizations.swufe;
const unisound = organizations.unisound;
const organizationLink = (organization, label = organization.name) =>
    `<a class="affiliation-link" href="${organization.url}"${label === organization.name ? "" : ` aria-label="${organization.name}"`}><img src="assets/images/logos/${organization.logo}" alt="" aria-hidden="true" width="${organization.logoWidth}" height="${organization.logoHeight}">${label}</a>`;

window.HOMEPAGE_DATA.profile = {
    name: "Jue Hou",
    givenName: "Jue",
    familyName: "Hou",
    chineseName: "侯爵",
    avatar: "assets/images/avatar.jpg",
    avatarAlt: "Portrait of Jue Hou",
    avatarWidth: 1080,
    avatarHeight: 1080,
    caption: "Photographed in<br>Dujiangyan City, Sichuan, China",
    interests: [
        "LLM Reasoning",
        "Agentic RL",
        "Code Agents",
        "Multimodal Retrieval",
    ],
    metadata: {
        alternateNames: ["侯爵", "Marquis03"],
        orcid: "0009-0009-0738-3503",
        jobTitle:
            "M.Eng. Student in Electronic Information, specializing in Artificial Intelligence",
        advisor: {
            name: "Prof. Jinsong Su",
            url: "https://scholar.google.com/citations?user=w6qCk3sAAAAJ",
        },
        affiliation: {
            name: xmu.name,
            alternateName: "厦门大学",
            url: xmu.url,
        },
        worksFor: {
            name: unisound.name,
            alternateName: "云知声",
            url: unisound.url,
        },
        occupation: {
            name: "Model Optimization Intern (Code Agent)",
            location: "Xiamen",
        },
        alumniOf: {
            name: swufe.name,
            alternateName: "西南财经大学",
            url: swufe.url,
        },
    },
    bio: [
        `I am an M.Eng. student in Electronic Information, specializing in Artificial Intelligence at ${organizationLink(xmu)}, advised by <a href="https://scholar.google.com/citations?user=w6qCk3sAAAAJ">Prof. Jinsong Su</a>. I am currently a Model Optimization Intern at ${organizationLink(unisound, unisound.shortName)}, working on Code Agent optimization.`,
        "My research focuses on <strong>LLM reasoning and agentic reinforcement learning</strong>. I welcome research collaborations and opportunities to work on challenging AI projects.",
    ],
    links: [
        { label: "Email", url: "mailto:marquis03@qq.com", icon: "email.svg" },
        {
            label: "GitHub",
            url: "https://github.com/Marquis03",
            icon: "github.svg",
        },
        {
            label: "Google Scholar",
            url: "https://scholar.google.com/citations?user=GoceuAsAAAAJ",
            icon: "google-scholar.svg",
        },
        {
            label: "Semantic Scholar",
            url: "https://www.semanticscholar.org/author/Jue-Hou/2367598435",
            icon: "semantic-scholar.svg",
        },
    ],
    additionalProfiles: [
        {
            label: "ORCID",
            url: "https://orcid.org/0009-0009-0738-3503",
        },
        {
            label: "OpenReview",
            url: "https://openreview.net/profile?id=%7EJue_Hou4",
        },
        {
            label: "DBLP",
            url: "https://dblp.org/pid/84/8116-3",
        },
        {
            label: "ACL Anthology",
            url: "https://aclanthology.org/people/jue-hou-3503/",
        },
        {
            label: "LinkedIn",
            url: "https://www.linkedin.com/in/marquis03/",
        },
        {
            label: "Kaggle",
            url: "https://www.kaggle.com/marquis03",
        },
    ],
};
}
