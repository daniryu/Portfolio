document.addEventListener('DOMContentLoaded', () => {
    const vh = () => window.innerHeight;
    const home = document.getElementById('home');
    const ghost = document.getElementById('works-ghost');
    const worksSec = document.getElementById('works');
    const dots = document.querySelectorAll('#dots span');
    const boxes = document.querySelectorAll('#worklist .wbox');
    const projectView = document.getElementById('project-view');

    function onScroll() {
        const y = window.scrollY;
        const v = vh();

        // Phase A (0..v): home dissolves out. Phase B (v..2v): ghost works dissolves in.
        const homeOpacity = 1 - Math.min(Math.max(y / v, 0), 1);
        const ghostOpacity = Math.min(Math.max((y - v) / v, 0), 1);

        home.style.opacity = homeOpacity;
        home.style.transform = `scale(${1 - (1 - homeOpacity) * 0.04})`;

        if (y >= 2 * v) {
            ghost.classList.add('hidden');
        } else {
            ghost.classList.remove('hidden');
            ghost.style.opacity = ghostOpacity;
        }

        let activeIdx = 0;
        let best = Infinity;
        boxes.forEach((b, i) => {
            const r = b.getBoundingClientRect();
            const d = Math.abs(r.top - v * 0.25);
            if (d < best) {
                best = d;
                activeIdx = i;
            }
        });
        dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    function openProject() {
        projectView.classList.add('open');
        projectView.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        window.scrollTo({ top: 0 });
    }

    function closeProject() {
        projectView.classList.remove('open');
        projectView.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    document.getElementById('firstCard').addEventListener('click', openProject);
    document.getElementById('firstCard').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') openProject();
    });

    document.getElementById('navProjects').addEventListener('click', (e) => {
        e.preventDefault();
        openProject();
    });

    document.getElementById('backBtn').addEventListener('click', closeProject);

    document.getElementById('navHome').addEventListener('click', (e) => {
        e.preventDefault();
        closeProject();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    ['navWorks', 'navGallery'].forEach((id) => {
        document.getElementById(id).addEventListener('click', (e) => {
            e.preventDefault();
            closeProject();
            worksSec.scrollIntoView({ behavior: 'smooth' });
        });
    });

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