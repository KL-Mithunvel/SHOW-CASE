# TODO

## In Progress
- [ ] JHU MSE Robotics application (Fall 2027, regular deadline **2027-01-15**, 11:59pm ET; priority date 2026-12-15 has passed). CV and Sample of Work built 2026-12-16; upload copies are in `Desktop/JHU Robotics application/Final/`. Owner to: confirm the deadline, file limits and English-test requirement on JHU's own pages (they refused Claude's fetch); confirm the ROS 2 robot work was solo; check the research-interest sentence; say whether the HANDLE thesis is confirmed; delete the two old PDFs beside `Final/`.
- [ ] Webpage, later (owner, 2026-12-16): the magnet-inserter page says "Taja Pavan"; the correct name is "Teja Pavan". Fixed in the local file only, not committed or deployed, so the live page the work sample links to still has the old spelling. `projects/CONSISTENCY.md` also quotes the old spelling. Also: `index.html` (lines 81 and 99) still presents the AUTOVIT Vice President role as current; it ended 07/2026.
- [ ] CV generator (`cv/`, data in `showcase-private/cv/`): owner to review the HÄNDLE CV (`showcase-private/cv/out/*.docx` / `.pdf`, preview artifact https://claude.ai/artifact/QNZHTp7ieNa6PWeDBVHWCw). 2026-11-27: CGPA 7.71 from the transcript, hook rewrite, portfolio link, pre-send checks done (see `cv/ROADMAP.md`). Keywords from the internship plan not in the CV (no real evidence yet): fixture, commissioning, presentation.
- [ ] Owner: look at the new texture/motion/nav changes on all 9 pages in a browser (not viewed by Claude, see `CLAUDE-LOG.md` 2026-11-22); then tune or roll back. Also decide whether the older copies in `MyOwnEnigma/showcase` should get the Subhrojyoti Sen credit.
- [ ] Owner: review the new SLEEPY page (`projects/sleepy/site/index.html`); decide whether to add real screenshots (would need a demo corpus, e.g. the repo's attack sandbox) Also say whether any other project (e.g. Traffic, Magnet) should carry the new "Software & AI" topic; only SLEEPY has it now.
- [ ] Owner: open `design-lab/index.html`, choose a look, press "Copy settings" and send the JSON. Then Claude bakes it into `DEFAULTS` in `assets/js/design-data.js`, moves the chosen icon set into `assets/`, and removes the unused options (or keeps the lab).
- [ ] If the owner wants truly different icon drawings (not just styles), draw a second set for the icons they pick (`tools/make_pixel_icons.py`).
- [ ] Check the rebuilt pages in browsers other than Chrome and at 125% / 150% Windows scaling; test the "Copy settings" button.
- [ ] Review the landing page (`index.html`, rebuilt 2026-11-14 on Tania Rascia's `/blog/` layout; since 2026-11-17 it holds the profile section above Projects, and `about.html` only redirects) in a browser: desktop, phone width, light/dark toggle, accent colour carrying to the project pages, sidebar section links and scroll highlight, topic filter. Never viewed yet.
- [ ] Confirm the project dates on the landing page (taken from each repo's first commit; see `CLAUDE-LOG.md` 2026-11-14).
- [ ] Landing page follow-ups: add a contact email (owner to say which), add short muted video previews on entries, add a "back to portfolio" link on each project page, confirm which project repos are public before adding "Source" links.
- [ ] Build the combined showcase site from `projects/` (one page per project). Landing page done 2026-11-14 (see Done).
- [ ] Supply the 3 missing Tile team photos (`team_mithunvel`, `team_teja`, `team_madhumitha`) and the optional report PDF — see `projects/SOURCES.md` "Known missing files".
- [ ] Wire the 2-DOF arm and ROS lab pages into the combined site (layout, landing page).


## Done
- [x] Landing-page motion extras brought to every project page, and the scroll-reveal fallback (nothing stays hidden after a jump): 2026-12-02.
- [x] Tick moved out of the corner (middle of the free margin), talks more, scroll ride on every page: 2026-12-02. Release to `prod` via a PR from `main`.
- [x] Landing-page keyframe motion, Tick's scroll ride on HERC-26 (`RIDE` in `assets/js/mascot.js`; add more pages if wanted) and the clock on/off button: owner viewed and approved 2026-12-02.
- [x] CV generator built 2026-11-26: `cv/build.py` + `cvgen/` (model, docx, html, photo), `config.yaml`, sample data, 16 pytest tests passing; real data in `showcase-private/cv/` (master.yaml, profiles/haendle-2027.yaml, photo). HÄNDLE CV builds to 2 pages (.docx, .pdf via Word, .html). Committed 2026-11-27 in both repos.
- [x] Rebuild all eight project pages on one shared template (owner's decisions 2026-11-17: one accent from the landing page, local copies may diverge from the artifacts, template first then one page per commit) — template + SLEEPY 36db4c7, HERC-26 243a665, Traffic 7288701, Enigma b555ca6, ROS 9069876, 2-DOF arm 8d969dc, Magnet 7ad8c85, Tile 65cdabd; old overlay and `tools/apply_shared_theme.py` removed, `check_site.py` enforces the template. Rules in `projects/TEMPLATE.md`. Not yet pushed or merged to `prod`.
- [x] Write the combined landing page at the repo root: `index.html`, `assets/css/site.css`, `assets/js/site.js`, 7 pixel icons in `assets/img/pixel/`, generator `tools/make_pixel_icons.py`. Style from Tania Rascia (pixel look, cards) and Brittany Chiang (sticky left nav); six featured projects. Not yet committed; not yet viewed in a browser.
- [x] Write the HERC-26 showcase page, publish it as the artifact "HERC-26 Rover" and save it to `projects/herc-26/site/index.html`; provenance in `projects/SOURCES.md`. Not yet committed.
- [x] Re-sync the 2-DOF arm site from `PLC-2-DOF-manipulator` commit 49f2362: 6 HMI screenshots and page edits. Not yet committed.
- [x] Pull the updated Tile artifact (114 files): 9 photos, 6 videos with posters, edited page/CSS/JS; `site.js` merged with the 2026-11-11 gallery additions. Not yet committed.
- [x] Add 32 Tile images not yet on the site (5 report figures, 2 camera frames and 2 tile photos, 4 re-converted loose images, 19 dataset contact sheets) as new Gallery entries in `site/assets/js/site.js`; remove the now-duplicate loose `images/` folder. Not yet committed.
- [x] Add `grid_overload.mp4` to the Traffic page (`site/videos/`, new "Replay video" block); delete 6 loose Tile images that duplicated site media (05-analyze, 08-label-tool, 09-test-tile, camera_tile_gallery, project_overview_flowchart, conveyor_crossing.gif). Not yet committed.
- [x] Copy the 2-DOF arm site (`projects/plc-2dof-arm/`, 7 MB) and ROS lab portfolio page (`projects/ros-lab/`) from their repos; provenance in `projects/SOURCES.md`. Not yet committed.
- [x] Add `<meta charset="utf-8">` as the first line of both Enigma pages (`projects/myownenigma/site/`); the garbled "Â·" / "â†’" characters are gone in the rendered page. Not yet committed.
- [x] Copy the published Traffic page and the full Tile site (93 files) from their claude.ai artifacts into `projects/traffic-management/site/` and `projects/tile-inspection/site/`; checked every path over local HTTP (only the 16 known placeholder files are missing). Not yet committed.
- [x] Collect showcase assets from MyOwnEnigma, Traffic-management, Creality-Ender-3-V3-SE- and Tile_Sorting into `projects/` (19 MB, only what the pages use or will use) — provenance in `projects/SOURCES.md`. Not yet committed.
- [x] Create the `machine-vision` branch holding the claude_MV baseline (four gates, docs, tools, Roboflow skills) — pushed to origin (924a9c1 on `machine-vision`).
- [x] Add generic rules from the machine-vision work to `CLAUDE-COMMON.md` — Documentation Discipline, Secrets & Credentials, Preflight Gates (with three example gates), "no hardcoded parameters" for all projects, Standard Project Layout, and a Preflight Gates slot in the skeleton and in `CLAUDE.md`.
- [x] Add baseline `.gitignore` and `tools/compute_survey.py` (generalised docstring; verified on Windows 11).

- [x] Integrate `origin/main` PR #3 (Documentation Discipline + "ok KLM" opener) — merged; removed the duplicate Documentation Discipline section, keeping the `docs/` version. The "ok KLM" opener is now on `main`.
- [x] ~~Merge `main` into `machine-vision`~~ — CANCELLED. The owner keeps the two branches as separate personal copies and never merges them. Added a "Branch Policy" section to `.CLAUDE/CLAUDE.md` so future AI sessions know.

## Not Started
- [ ] LinkedIn posts for the CV: connect the Claude Chrome extension or download the LinkedIn data export into `showcase-private/linkedin/export/`, then store posts as `POSTS.md` and tag anything useful in `cv/master.yaml`. Also ask the owner: driving licence?
- [ ] CV generator Phase 4 (application folder with the owner's motivation letter + attachments) and Phase 5 (German Lebenslauf, one-page variant): see `cv/ROADMAP.md`; waiting for the owner's go-ahead. No cover-letter generator (owner writes their own).
- [x] Tick's speech bubble leaving the screen: fixed 2026-12-02 (`fitSay()` measures it every frame and moves it back inside; hidden while she is switched off).
- [ ] Later: bring back parts of Brittany Chiang's site (owner's decision 2026-11-14): fixed side navigation with active-section highlight, timeline-style experience. Do not add until the owner asks.
- [x] (done, see Done above) Later: compare the eight separately made showcase pages (Enigma, Traffic, Magnet, Tile index + 3D plant, 2-DOF arm, ROS lab, HERC-26) and make them consistent across projects: fonts, colours and dark/light theme, header, nav and footer, section and caption style, how images, videos and galleries are shown, mobile layout. Start by listing the differences, then pick one shared look and decide whether to share one CSS file. Do this before building the combined landing page.
- [ ] Later: add "HERC" and "Time in Team Movis" (owner's wording; exact projects and source repos to be confirmed) as further projects on the showcase page.
- [ ] Pin dependencies that silently break: record the pin, the reason, and a verification command (machine-vision Development Rule 7).
- [ ] Record failed experiments and attempts with their numbers (machine-vision Development Rule 8).
- [ ] Label provisional values as provisional in code and docs until confirmed (machine-vision Development Rule 6, needs rewording beyond hardware thresholds).
- [ ] Honest-reporting rule: state what each number was measured on, compare like with like, treat tiny deltas as noise (needs rewording without model/val-set language).
- [ ] "Rule → evidence" style: every template rule carries a one-line "why this exists".
- [ ] Housekeeping: pick one log file location and name. `CLAUDE-COMMON.md` says root `Claude_log.md`; this repo keeps `.CLAUDE/CLAUDE-LOG.md` and the index points there.
- [ ] Personal preference to decide: whether "explain before acting" gets an "unless autonomous completion was asked for" clause. (The "ok KLM" opener is done — see Done.)
