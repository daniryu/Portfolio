document.addEventListener('DOMContentLoaded', () => {
    // Homepage only
    const thumb = document.getElementById("thumb");
    if (thumb) {
        /* ---------- Intro sequence ----------
           1. The painting thumbnail opens from its center and flips through the
              paintings. Each new painting wipes in from the bottom up, and each
              flip is slower than the last, so it eases to a stop.
           2. Around the halfway point the text starts fading up, word by word.
           It always lands on the green-background painting. */
        const DURATION = 1200;  // thumbnail animation length in ms (800-1500 feels right)
        const TEXT_AT = 0.5;    // when text starts, as a fraction of DURATION
        const STAGGER = 90;     // ms between each text element
        const FLIPS = 8;        // how many image changes before it settles
        const LANDING = 2;      // which painting it lands on (2 = 03-bloom, the green one)
        const WIPE_EASE = 'cubic-bezier(0.33, 1, 0.68, 1)';

        const frames = [...thumb.querySelectorAll("img")];
        const textEls = [...document.querySelectorAll(".intro-in")].sort((x, y) => order(x) - order(y));
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let current = LANDING;
        let busy = false;

        // Text order: headline words first, then overview, then header
        function order(el) {
            if (el.closest(".hero")) return 0;
            if (el.closest(".overview")) return 1;
            return 2;
        }

        let z = 1;

        // Show painting `i`. With `wipe` (ms), it is revealed bottom-to-top over
        // the previous painting, which is hidden once fully covered.
        function show(i, wipe = 0) {
            const prev = frames[current];
            current = ((i % frames.length) + frames.length) % frames.length;
            const next = frames[current];
            if (next === prev) return;
            next.style.zIndex = ++z;
            next.classList.add("on");
            if (!wipe || !next.animate) {
                prev.classList.remove("on");
                return;
            }
            next.animate(
                [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
                { duration: wipe, easing: WIPE_EASE }
            ).onfinish = () => {
                if (frames[current] !== prev) prev.classList.remove("on");
            };
        }

        // Flip through paintings and land on `target`. Gaps between flips grow
        // geometrically, which reads as the shuffle slowing down at the end.
        // Each wipe lasts until the next flip; the last one gets the remaining time.
        function shuffle(target, duration, flips = FLIPS) {
            busy = true;
            const growth = 1.28;
            const flipSpan = duration * 0.72; // time spent on the quick flips
            const first = (flipSpan * (growth - 1)) / (Math.pow(growth, flips) - 1);
            show(target - flips);
            let t = 0;
            for (let k = 0; k < flips; k++) {
                const gap = first * Math.pow(growth, k);
                const isLast = k === flips - 1;
                const wipe = isLast ? duration - t : first * Math.pow(growth, k + 1);
                setTimeout(() => show(current + 1, wipe), t);
                t += gap;
            }
            setTimeout(() => { busy = false; }, duration);
        }

        function revealText() {
            textEls.forEach((el, i) => setTimeout(() => el.classList.add("in"), i * STAGGER));
        }

        function ready() {
            const decodes = frames.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
            const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
            const timeout = new Promise((r) => setTimeout(r, 1500));
            return Promise.race([Promise.all([...decodes, fonts]), timeout]);
        }

        // Only play the intro when arriving at the top of the page. Coming back
        // to a section (e.g. index.html#work from a case study) shows it all at once.
        // A refresh always starts over at the top, so the intro plays again.
        const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
        if (nav && nav.type === "reload") {
            if ("scrollRestoration" in history) history.scrollRestoration = "manual";
            if (location.hash) history.replaceState(null, "", location.pathname + location.search);
            window.scrollTo({ top: 0, behavior: "instant" });
        }
        const skipIntro = reduceMotion || (location.hash && location.hash !== "#top");

        if (skipIntro) {
            thumb.style.setProperty("--intro-dur", "0ms");
            thumb.classList.add("arrive");
            textEls.forEach((el) => el.classList.add("in"));
        } else {
            thumb.style.setProperty("--intro-dur", DURATION + "ms");
            ready().then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
                thumb.classList.add("arrive");
                shuffle(LANDING, DURATION);
                setTimeout(revealText, DURATION * TEXT_AT);
            })));
        }

        // Click the painting to replay a quicker run-through (still lands on the green one)
        thumb.addEventListener("click", () => {
            if (busy || reduceMotion) return;
            shuffle(LANDING, 900, frames.length);
        });
    }

    // Hover label: follows the cursor over anything with data-cursor="..."
    // (currently the project card, which says "Open").
    const label = document.getElementById("cursorLabel");
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        let x = 0, y = 0, queued = false;
        document.addEventListener("pointermove", (e) => {
            x = e.clientX;
            y = e.clientY;
            const target = e.target.closest ? e.target.closest("[data-cursor]") : null;
            if (target) label.textContent = target.dataset.cursor;
            label.classList.toggle("show", !!target);
            if (!queued) {
                queued = true;
                requestAnimationFrame(() => {
                    label.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
                    queued = false;
                });
            }
        });
        document.addEventListener("pointerleave", () => label.classList.remove("show"));
        // Hide it when leaving the page (and when coming back via the back button)
        window.addEventListener("pagehide", () => label.classList.remove("show"));
    }

    // Case study pages: highlight the sidebar link for the section in view
    const sideLinks = document.querySelectorAll('.proj-sidebar a');
    const sections = document.querySelectorAll('.proj-content section');
    const obs = new IntersectionObserver(
        (entries) => {
            entries.forEach((en) => {
                if (en.isIntersecting) {
                    sideLinks.forEach((l) => l.classList.remove('active'));
                    const link = document.querySelector(`.proj-sidebar a[href="#${en.target.id}"]`);
                    if (link) link.classList.add('active');
                }
            });
        },
        { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((s) => obs.observe(s));
});
