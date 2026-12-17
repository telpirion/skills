#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const IGNORED_DIRS = new Set([".git", ".github", "node_modules", "scripts"]);
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseSimpleFrontmatter(raw, filePath) {
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!match) {
        throw new Error(`${filePath}: missing YAML frontmatter delimited by ---`);
    }
    const lines = match[1].split(/\r?\n/);
    const data = { metadata: {} };
    let inMetadata = false;
    let foldKey = null;

    for (const line of lines) {
        if (foldKey && /^\s+/.test(line)) {
            const chunk = line.trim();
            if (inMetadata) {
                data.metadata[foldKey] = (data.metadata[foldKey] ? data.metadata[foldKey] + " " : "") + chunk;
            } else {
                data[foldKey] = (data[foldKey] ? data[foldKey] + " " : "") + chunk;
            }
            continue;
        }
        foldKey = null;
        if (!line.trim() || line.trim().startsWith("#")) {
            continue;
        }
        if (/^metadata:\s*$/.test(line)) {
            inMetadata = true;
            continue;
        }
        if (inMetadata && /^\s{2,}([a-zA-Z0-9_-]+):\s*(.*)$/.test(line)) {
            const [, k, vRaw] = line.match(/^\s{2,}([a-zA-Z0-9_-]+):\s*(.*)$/);
            const v = vRaw.trim().replace(/^["']|["']$/g, "");
            data.metadata[k] = v;
            continue;
        }
        inMetadata = false;
        const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
        if (kv) {
            const [, k, vRaw] = kv;
            const v = vRaw.trim();
            if (v === ">-" || v === ">" || v === "|-" || v === "|") {
                data[k] = "";
                foldKey = k;
            } else {
                data[k] = v.replace(/^["']|["']$/g, "");
            }
        }
    }
    return { data, body: match[2] };
}

function checkRelativeLinks(filePath, body, errors) {
    const dir = path.dirname(filePath);
    const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;
    let m;
    while ((m = linkRe.exec(body)) !== null) {
        const target = m[1].trim().split("#")[0];
        if (!target || /^(https?:|mailto:|#)/.test(target) || target.startsWith("<")) {
            continue;
        }
        const resolved = path.resolve(dir, target);
        if (!resolved.startsWith(ROOT + path.sep) || !fs.existsSync(resolved)) {
            errors.push(`${path.relative(ROOT, filePath)}: broken relative link (${m[1]})`);
        }
    }
}

const errors = [];
let count = 0;

for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name) || entry.name.startsWith(".")) {
        continue;
    }
    const category = entry.name;
    const catDir = path.join(ROOT, category);
    for (const skillEntry of fs.readdirSync(catDir, { withFileTypes: true })) {
        if (!skillEntry.isDirectory() || skillEntry.name.startsWith(".")) {
            continue;
        }
        const skillDir = path.join(catDir, skillEntry.name);
        const skillFile = path.join(skillDir, "SKILL.md");
        if (!fs.existsSync(skillFile)) {
            errors.push(`${category}/${skillEntry.name}: missing SKILL.md`);
            continue;
        }
        count++;
        const raw = fs.readFileSync(skillFile, "utf8");
        try {
            const { data, body } = parseSimpleFrontmatter(raw, `${category}/${skillEntry.name}/SKILL.md`);
            for (const req of ["name", "description", "license"]) {
                if (!data[req]) errors.push(`${category}/${skillEntry.name}: missing "${req}"`);
            }
            if (data.name !== skillEntry.name) {
                errors.push(`${category}/${skillEntry.name}: frontmatter name "${data.name}" != folder name`);
            }
            if (data.name && !KEBAB_RE.test(data.name)) {
                errors.push(`${category}/${skillEntry.name}: name "${data.name}" must be lowercase kebab-case`);
            }
            const meta = data.metadata || {};
            for (const req of ["category", "tags", "author", "version", "updated", "catalog"]) {
                if (!meta[req]) errors.push(`${category}/${skillEntry.name}: missing metadata.${req}`);
            }
            if (meta.category && meta.category !== category) {
                errors.push(`${category}/${skillEntry.name}: metadata.category "${meta.category}" != folder "${category}"`);
            }
            if (meta.updated && !DATE_RE.test(meta.updated)) {
                errors.push(`${category}/${skillEntry.name}: metadata.updated "${meta.updated}" must be YYYY-MM-DD`);
            }
            checkRelativeLinks(skillFile, body, errors);
        } catch (err) {
            errors.push(err.message);
        }

        // Check companion markdown relative links too
        for (const f of fs.readdirSync(skillDir)) {
            if (f.endsWith(".md") && f !== "SKILL.md") {
                const p = path.join(skillDir, f);
                checkRelativeLinks(p, fs.readFileSync(p, "utf8"), errors);
            }
        }
    }
}

if (count === 0) {
    errors.push("No skills found.");
}
if (errors.length > 0) {
    console.error("Skill validation FAILED:\n- " + errors.join("\n- "));
    process.exit(1);
}
console.log(`Skill validation PASSED (${count} skills).`);
