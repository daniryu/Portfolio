document.addEventListener('DOMContentLoaded', () => {
    const projectView = document.getElementById('project-view');

    // Staggered entrance for hero, reveal-on-scroll for the rest
    const reveals = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((en) => {
                if (en.isIntersecting) {
                    en.target.classList.add('in');
                    io.unobserve(en.target);
                }
            });
        },
        { rootMargin: '0px 0px -10% 0px' }
    );
    reveals.forEach((el, i) => {
        if (el.closest('.hero')) el.style.transitionDelay = `${i * 120}ms`;
        io.observe(el);
    });

    function openProject() {
        projectView.classList.add('open');
        projectView.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        projectView.scrollTo({ top: 0 });
    }

    function closeProject() {
        projectView.classList.remove('open');
        projectView.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    const firstCard = document.getElementById('firstCard');
    firstCard.addEventListener('click', openProject);
    firstCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProject();
        }
    });

    document.getElementById('backBtn').addEventListener('click', (e) => {
        e.preventDefault();
        closeProject();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && projectView.classList.contains('open')) closeProject();
    });

    // Header links close the case study before jumping
    ['navHome', 'navWork', 'navAbout', 'navGallery'].forEach((id) => {
        document.getElementById(id).addEventListener('click', closeProject);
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
        { root: projectView, rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((s) => obs.observe(s));
});
