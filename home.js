const root = document.documentElement;
const theme = document.querySelector('.theme');
theme.hidden = false;
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', dark);
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

// Use the same section links on desktop and in the mobile menu.
const menu = document.querySelector('.menu');
const navigation = document.querySelector('#sections');
const sectionLinks = [...navigation.querySelectorAll('a')];
const sections = sectionLinks.map(link => document.querySelector(link.hash));
const backTop = document.querySelector('.back-top');
const progress = document.querySelector('.progress');
menu.hidden = false;
menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.setAttribute('aria-expanded', 'false');
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        menu.setAttribute('aria-expanded', 'false');
        menu.focus();
    }
});

function updateNavigation() {
    const limit = Math.max(1, root.scrollHeight - innerHeight);
    const atEnd = scrollY >= limit - 2;
    progress.style.transform = 'scaleX(' + Math.min(1, scrollY / limit) + ')';
    backTop.hidden = scrollY < 300;

    let active = 0;
    sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= 112) active = index;
    });
    // Several anchors can share the last scroll position on tall screens.
    if (atEnd) {
        const target = sections.findIndex(section =>
            '#' + section.id === location.hash && section.getBoundingClientRect().top >= 79
        );
        active = target < 0 ? sections.length - 1 : target;
    }
    if (sectionLinks[active].hasAttribute('aria-current')) return;
    navigation.querySelector('[aria-current]').removeAttribute('aria-current');
    sectionLinks[active].setAttribute('aria-current', 'location');
    menu.querySelector('span').textContent = sectionLinks[active].textContent;
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('hashchange', updateNavigation);
window.addEventListener('resize', updateNavigation);
new ResizeObserver(updateNavigation).observe(document.body);
updateNavigation();

const copy = document.querySelector('.email button');
const statusText = document.querySelector('.email [role="status"]');
if (navigator.clipboard) {
    copy.hidden = false;
    let messageTimer;
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(document.querySelector('.email a').textContent);
            statusText.textContent = 'Email copied';
        } catch {
            statusText.textContent = 'Select the address to copy';
        }
        clearTimeout(messageTimer);
        messageTimer = setTimeout(() => statusText.textContent = '', 2200);
    });
}

// Reuse the Research Interests labels and order. A paper can match several topics.
const filters = document.querySelector('.filters');
const papers = [...document.querySelectorAll('.paper')];
const interests = document.querySelectorAll('.research [data-interest]');
for (const interest of [null, ...interests]) {
    const label = interest ? interest.textContent : 'All';
    const matches = interest
        ? papers.filter(paper => paper.dataset.interests?.split(' ').includes(interest.dataset.interest))
        : papers;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', !interest);
    button.setAttribute('aria-label', label + ', ' + matches.length + (matches.length === 1 ? ' publication' : ' publications'));
    const count = document.createElement('span');
    count.textContent = matches.length;
    button.append(count);
    button.addEventListener('click', () => {
        filters.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        papers.forEach(paper => paper.hidden = !matches.includes(paper));
    });
    filters.append(button);
}
filters.hidden = false;

// Figure links still open the original image without JavaScript.
const viewer = document.querySelector('dialog');
const enlarged = viewer.querySelector('img');
if (viewer.showModal) {
    document.querySelectorAll('.figure').forEach(link => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            viewer.querySelector('h3').textContent = link.closest('article').querySelector('h3 a').textContent;
            enlarged.alt = link.querySelector('img').alt;
            enlarged.src = link.href;
            viewer.showModal();
        });
    });
    viewer.addEventListener('click', event => {
        if (event.target === viewer) viewer.close();
    });
}
