(function () {
    if (typeof document === 'undefined') return;
    
    const STORAGE_KEY = 'skopos-doc-mode';
    const html = document.documentElement;
    const btn = document.getElementById('doc-theme-toggle');

    function getMode() {
        const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
        if (stored) return stored;
        const attr = html.getAttribute('data-mode');
        if (attr) return attr;
        return 'light';
    }

    function setMode(mode) {
        html.setAttribute('data-mode', mode);
        html.classList.toggle('dark', mode === 'dark');
        if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, mode);
        if (btn) btn.textContent = mode === 'dark' ? 'Light theme' : 'Dark theme';
    }

    if (btn) {
        btn.addEventListener('click', function () {
            const next = getMode() === 'dark' ? 'light' : 'dark';
            setMode(next);
        });
    }

    setMode(getMode());
})();
