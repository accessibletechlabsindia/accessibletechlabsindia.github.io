(function() {
    const STORAGE_THEME_KEY = "atli_theme";
    const STORAGE_FONT_KEY = "atli_font_size";
    const VALID_THEMES = ["light", "dark", "high-contrast"];
    const MIN_FONT = 80;
    const MAX_FONT = 150;
    const STEP_FONT = 10;
    const DEFAULT_FONT = 100;

    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(STORAGE_THEME_KEY);
            return VALID_THEMES.includes(saved) ? saved : "light";
        } catch (e) {
            return "light";
        }
    }

    function getSavedFontSize() {
        try {
            const saved = parseInt(localStorage.getItem(STORAGE_FONT_KEY), 10);
            if (!isNaN(saved) && saved >= MIN_FONT && saved <= MAX_FONT) {
                return saved;
            }
        } catch (e) {}
        return DEFAULT_FONT;
    }

    function applyThemeAndFontToDocument(theme, fontSize) {
        const root = document.documentElement;
        root.setAttribute("data-theme", theme);
        root.style.fontSize = fontSize + "%";
    }

    applyThemeAndFontToDocument(getSavedTheme(), getSavedFontSize());

    function ensureGlobalThemeBridge() {
        if (document.getElementById("atli-global-theme-bridge")) return;
        const style = document.createElement("style");
        style.id = "atli-global-theme-bridge";
        style.textContent = `
            html[data-theme="dark"] {
                --primary-blue: #38bdf8 !important;
                --primary-blue-dark: #7dd3fc !important;
                --accent-primary: #38bdf8 !important;
                --bg-light: #0f172a !important;
                --text-main: #f1f5f9 !important;
                --text-heading: #ffffff !important;
                --card-bg: #1e293b !important;
                --focus-gold: #ffcc00 !important;
                --border-color: #334155 !important;
            }
            html[data-theme="high-contrast"] {
                --primary-blue: #ffcc00 !important;
                --primary-blue-dark: #ffd633 !important;
                --accent-primary: #ffcc00 !important;
                --bg-light: #000000 !important;
                --text-main: #ffffff !important;
                --text-heading: #ffcc00 !important;
                --card-bg: #000000 !important;
                --focus-gold: #00ffff !important;
                --border-color: #ffcc00 !important;
            }
            html[data-theme="dark"] body {
                background-color: #0f172a !important;
                color: #f1f5f9 !important;
            }
            html[data-theme="high-contrast"] body {
                background-color: #000000 !important;
                color: #ffffff !important;
            }
            html[data-theme="dark"] .workspace-card,
            html[data-theme="dark"] .workspace,
            html[data-theme="dark"] .mode-button,
            html[data-theme="dark"] .file-input-wrapper,
            html[data-theme="dark"] .glass-card {
                background-color: #1e293b !important;
                color: #f1f5f9 !important;
                border-color: #334155 !important;
            }
            html[data-theme="high-contrast"] .workspace-card,
            html[data-theme="high-contrast"] .workspace,
            html[data-theme="high-contrast"] .mode-button,
            html[data-theme="high-contrast"] .file-input-wrapper,
            html[data-theme="high-contrast"] .glass-card {
                background-color: #000000 !important;
                color: #ffffff !important;
                border: 2px solid #ffcc00 !important;
            }
            .atli-utility-bar {
                display: flex;
                flex-wrap: wrap;
                justify-content: space-between;
                align-items: center;
                gap: 12px 20px;
                padding: 10px 16px;
                margin-bottom: 15px;
                border-radius: 8px;
                background-color: var(--bg-light, #f4f7f6);
                border: 1px solid var(--border-color, #e2e8f0);
                font-size: 0.95rem;
            }
            .atli-greeting-block {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 6px 12px;
                text-align: left;
                font-weight: 600;
                color: var(--text-main, #333333);
                font-variant-numeric: tabular-nums;
            }
            .atli-greeting-date {
                color: var(--primary-blue, #005a9c);
                font-weight: 700;
            }
            .atli-greeting-sep {
                opacity: 0.6;
            }
            .atli-a11y-toolbar {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 8px;
            }
            .atli-util-btn {
                background-color: var(--primary-blue, #005a9c);
                color: #ffffff;
                border: 2px solid transparent;
                padding: 7px 14px;
                font-size: 0.92rem;
                font-weight: 700;
                border-radius: 6px;
                cursor: pointer;
                white-space: nowrap;
                transition: background-color 0.15s ease, transform 0.15s ease;
            }
            .atli-util-btn.secondary-util {
                background-color: #475569;
                color: #ffffff;
            }
            html[data-theme="dark"] .atli-util-btn {
                background-color: #0284c7;
                color: #ffffff;
            }
            html[data-theme="dark"] .atli-util-btn.secondary-util {
                background-color: #334155;
                color: #f1f5f9;
                border-color: #475569;
            }
            html[data-theme="high-contrast"] .atli-util-btn,
            html[data-theme="high-contrast"] .atli-util-btn.secondary-util,
            html[data-theme="high-contrast"] button,
            html[data-theme="high-contrast"] .btn {
                background-color: #ffcc00 !important;
                color: #000000 !important;
                border: 2px solid #ffffff !important;
                font-weight: 800 !important;
            }
            .atli-primary-nav {
                display: flex;
                flex-direction: column;
                align-items: center;
                width: 100%;
                margin-top: 8px;
            }
            .atli-nav-toggle-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                background-color: var(--primary-blue, #005a9c);
                color: #ffffff;
                border: 2px solid transparent;
                padding: 10px 22px;
                font-size: 1rem;
                font-weight: 700;
                border-radius: 8px;
                cursor: pointer;
                transition: background-color 0.2s ease, transform 0.15s ease;
            }
            .atli-nav-links-panel {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                align-items: center;
                gap: 10px 14px;
                width: 100%;
                max-height: 0;
                opacity: 0;
                visibility: hidden;
                overflow: hidden;
                pointer-events: none;
                transform: translateY(-8px);
                margin-top: 0;
                margin-bottom: 0 !important;
                padding: 0 16px;
                border-radius: 10px;
                background-color: var(--bg-light, #f4f7f6);
                border: 0 solid var(--border-color, #e2e8f0);
                box-shadow: none;
                box-sizing: border-box;
                transition: max-height 0.32s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease, transform 0.25s ease, margin-top 0.28s ease, padding 0.28s ease, visibility 0.32s;
            }
            .atli-nav-links-panel.is-open {
                max-height: 480px;
                opacity: 1;
                visibility: visible;
                pointer-events: auto;
                transform: translateY(0);
                margin-top: 14px;
                margin-bottom: 0 !important;
                padding: 14px 16px;
                border-width: 1px;
            }
        `;
        document.head.appendChild(style);
    }

    function formatLiveDateTimeAndGreeting() {
        const now = new Date();
        const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });
        const formattedDateTime = dateTimeFormatter.format(now);
        const hour = now.getHours();
        let greetingMessage = "Good night, wishing you a peaceful rest.";
        if (hour >= 5 && hour < 12) {
            greetingMessage = "Good morning, have a productive day ahead.";
        } else if (hour >= 12 && hour < 17) {
            greetingMessage = "Good afternoon, hope your day is going great.";
        } else if (hour >= 17 && hour < 22) {
            greetingMessage = "Good evening, hope you had a wonderful day.";
        }
        return {
            dateTimeText: formattedDateTime,
            greetingText: greetingMessage
        };
    }

    function getThemeDisplayLabel(theme) {
        if (theme === "dark") return "Theme: Dark";
        if (theme === "high-contrast") return "Theme: High Contrast";
        return "Theme: Light";
    }

    function getThemeSpokenName(theme) {
        if (theme === "dark") return "Dark theme active";
        if (theme === "high-contrast") return "High contrast theme active";
        return "Light theme active";
    }

    class AtliHeader extends HTMLElement {
        connectedCallback() {
            ensureGlobalThemeBridge();

            let p = this.getAttribute("path") || "";
            let activePage = this.getAttribute("active") || "";
            const currentTheme = getSavedTheme();
            const currentFont = getSavedFontSize();
            applyThemeAndFontToDocument(currentTheme, currentFont);

            const initialGreeting = formatLiveDateTimeAndGreeting();

            this.innerHTML = `
            <header role="banner">
                <div class="atli-utility-bar">
                    <div class="atli-greeting-block" id="atliGreetingBanner" role="region" aria-label="Live Date, Time and Greeting" aria-live="off">
                        <span class="atli-greeting-date" id="atliLiveDateTime">${initialGreeting.dateTimeText}</span>
                        <span class="atli-greeting-sep" aria-hidden="true">—</span>
                        <span class="atli-greeting-msg" id="atliLiveGreetingMsg">${initialGreeting.greetingText}</span>
                    </div>
                    <div class="atli-a11y-toolbar" role="group" aria-label="Accessibility Controls">
                        <button type="button" id="atliThemeBtn" class="atli-util-btn" accesskey="m" aria-label="${getThemeDisplayLabel(currentTheme)}. Press to switch display theme.">${getThemeDisplayLabel(currentTheme)}</button>
                        <button type="button" id="atliFontDecBtn" class="atli-util-btn secondary-util" aria-label="Decrease Font Size">Decrease Font</button>
                        <button type="button" id="atliFontResetBtn" class="atli-util-btn secondary-util" aria-label="Reset Font Size to 100 percent. Current size ${currentFont} percent.">Reset Font (${currentFont}%)</button>
                        <button type="button" id="atliFontIncBtn" class="atli-util-btn secondary-util" aria-label="Increase Font Size">Increase Font</button>
                    </div>
                </div>
                <div id="atliHeaderSrStatus" class="live-status" aria-live="assertive" aria-atomic="true"></div>
                <h1 class="center-text">Accessible Tech Labs India</h1>
                <img src="${p}images/logo-of-accessible-tech-labs-india-ATLI.png" alt="Accessible Tech Labs India Official Logo" width="120" style="display:block; margin: 10px auto;">
                <nav aria-label="Primary Navigation" class="atli-primary-nav">
                    <button type="button" id="atliNavToggleBtn" class="atli-nav-toggle-btn" aria-expanded="false" aria-controls="atliPrimaryNavLinks">Navigation Menu</button>
                    <div id="atliPrimaryNavLinks" class="atli-nav-links-panel" aria-hidden="true">
                        <a href="${p || './'}" accesskey="h" class="${activePage === 'home' ? 'active-link' : ''}" ${activePage === 'home' ? 'aria-current="page"' : ''}>Home</a>
                        <a href="${p}software.html" accesskey="w" class="${activePage === 'software' ? 'active-link' : ''}" ${activePage === 'software' ? 'aria-current="page"' : ''}>Software</a>
                        <a href="${p}Addons/Addons.html" accesskey="a" class="${activePage === 'addons' ? 'active-link' : ''}" ${activePage === 'addons' ? 'aria-current="page"' : ''}>NVDA Add-ons</a>
                        <a href="${p}tools.html" accesskey="t" class="${activePage === 'tools' ? 'active-link' : ''}" ${activePage === 'tools' ? 'aria-current="page"' : ''}>Tools</a>
                        <a href="${p}Games.html" accesskey="g" class="${activePage === 'games' ? 'active-link' : ''}" ${activePage === 'games' ? 'aria-current="page"' : ''}>Games</a>
                        <a href="${p}blog.html" accesskey="b" class="${activePage === 'blog' ? 'active-link' : ''}" ${activePage === 'blog' ? 'aria-current="page"' : ''}>Blog</a>
                        <a href="${p}training.html" accesskey="r" class="${activePage === 'training' ? 'active-link' : ''}" ${activePage === 'training' ? 'aria-current="page"' : ''}>Training</a>
                        <a href="${p}support.html" accesskey="s" class="${activePage === 'support' ? 'active-link' : ''}" ${activePage === 'support' ? 'aria-current="page"' : ''}>Support Us</a>
                        <a href="${p}about.html" accesskey="o" class="${activePage === 'about' ? 'active-link' : ''}" ${activePage === 'about' ? 'aria-current="page"' : ''}>About</a>
                        <a href="${p}contact.html" accesskey="c" class="${activePage === 'contact' ? 'active-link' : ''}" ${activePage === 'contact' ? 'aria-current="page"' : ''}>Contact</a>
                    </div>
                </nav>
            </header>
            `;

            this.enhancePageSkipLinksAndLandmarks();
            this.setupEventListeners();
            this.startClockInterval();
        }

        enhancePageSkipLinksAndLandmarks() {
            const mainEl = document.getElementById("main") || document.querySelector("main");
            if (mainEl && !mainEl.hasAttribute("tabindex")) {
                mainEl.setAttribute("tabindex", "-1");
            }

            const primarySkipLink = document.querySelector("a.skip-link[href='#main']");
            if (!primarySkipLink) return;

            const searchInput = document.getElementById("globalSiteSearchInput") ||
                document.getElementById("toolSearch") ||
                document.getElementById("softwareSearch") ||
                document.getElementById("addonSearch") ||
                document.getElementById("blogSearch") ||
                document.getElementById("ticketInput");

            if (searchInput && searchInput.id) {
                const searchSection = searchInput.closest("section, .card");
                if (searchSection && !searchSection.hasAttribute("role")) {
                    searchSection.setAttribute("role", "search");
                }
                let skipSearchLink = document.querySelector("a.skip-link[data-skip-search='true']");
                if (!skipSearchLink) {
                    skipSearchLink = document.createElement("a");
                    skipSearchLink.className = "skip-link";
                    skipSearchLink.setAttribute("data-skip-search", "true");
                    skipSearchLink.href = "#" + searchInput.id;
                    skipSearchLink.textContent = "Skip to search";
                    primarySkipLink.insertAdjacentElement("afterend", skipSearchLink);
                }
                if (!skipSearchLink.dataset.boundFocus) {
                    skipSearchLink.dataset.boundFocus = "true";
                    skipSearchLink.addEventListener("click", (e) => {
                        e.preventDefault();
                        searchInput.focus();
                    });
                }
            }
        }

        announceToScreenReader(message) {
            const srNode = this.querySelector("#atliHeaderSrStatus");
            if (!srNode) return;
            srNode.textContent = "";
            setTimeout(() => {
                srNode.textContent = message;
            }, 40);
        }

        updateFontButtonsUI(newSize) {
            const resetBtn = this.querySelector("#atliFontResetBtn");
            if (resetBtn) {
                resetBtn.textContent = "Reset Font (" + newSize + "%)";
                resetBtn.setAttribute("aria-label", "Reset Font Size to 100 percent. Current size " + newSize + " percent.");
            }
        }

        setupEventListeners() {
            const themeBtn = this.querySelector("#atliThemeBtn");
            const decBtn = this.querySelector("#atliFontDecBtn");
            const resetBtn = this.querySelector("#atliFontResetBtn");
            const incBtn = this.querySelector("#atliFontIncBtn");
            const navToggleBtn = this.querySelector("#atliNavToggleBtn");
            const navLinksPanel = this.querySelector("#atliPrimaryNavLinks");

            if (navToggleBtn && navLinksPanel) {
                const setMenuState = (open, announce) => {
                    navToggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
                    navLinksPanel.setAttribute("aria-hidden", open ? "false" : "true");
                    if (open) {
                        navLinksPanel.classList.add("is-open");
                        if (announce) this.announceToScreenReader("Primary Navigation menu expanded.");
                    } else {
                        navLinksPanel.classList.remove("is-open");
                        if (announce) this.announceToScreenReader("Primary Navigation menu collapsed.");
                    }
                };

                navToggleBtn.addEventListener("click", () => {
                    const isExpanded = navToggleBtn.getAttribute("aria-expanded") === "true";
                    setMenuState(!isExpanded, true);
                });

                this.addEventListener("keydown", (e) => {
                    if (e.key === "Escape" && navToggleBtn.getAttribute("aria-expanded") === "true") {
                        e.preventDefault();
                        setMenuState(false, true);
                        navToggleBtn.focus();
                    }
                });

                if (!document.documentElement.dataset.atliAccesskeyBound) {
                    document.documentElement.dataset.atliAccesskeyBound = "true";
                    document.addEventListener("keydown", (e) => {
                        if (!e.altKey || e.ctrlKey || e.metaKey) return;
                        const key = (e.key || "").toLowerCase();
                        if (!key) return;
                        const matchingLink = navLinksPanel.querySelector("a[accesskey='" + key + "']");
                        if (matchingLink && matchingLink.getAttribute("href")) {
                            e.preventDefault();
                            window.location.href = matchingLink.getAttribute("href");
                        }
                    });
                }
            }

            if (themeBtn) {
                themeBtn.addEventListener("click", () => {
                    const current = getSavedTheme();
                    const nextIndex = (VALID_THEMES.indexOf(current) + 1) % VALID_THEMES.length;
                    const nextTheme = VALID_THEMES[nextIndex];
                    try {
                        localStorage.setItem(STORAGE_THEME_KEY, nextTheme);
                    } catch (e) {}
                    applyThemeAndFontToDocument(nextTheme, getSavedFontSize());
                    const nextLabel = getThemeDisplayLabel(nextTheme);
                    themeBtn.textContent = nextLabel;
                    themeBtn.setAttribute("aria-label", nextLabel + ". Press to switch display theme.");
                    this.announceToScreenReader(getThemeSpokenName(nextTheme));
                });
            }

            if (decBtn) {
                decBtn.addEventListener("click", () => {
                    const currentSize = getSavedFontSize();
                    if (currentSize <= MIN_FONT) {
                        this.announceToScreenReader("Minimum font size " + MIN_FONT + " percent");
                        return;
                    }
                    const nextSize = Math.max(MIN_FONT, currentSize - STEP_FONT);
                    try {
                        localStorage.setItem(STORAGE_FONT_KEY, String(nextSize));
                    } catch (e) {}
                    applyThemeAndFontToDocument(getSavedTheme(), nextSize);
                    this.updateFontButtonsUI(nextSize);
                    this.announceToScreenReader("Font size " + nextSize + " percent");
                });
            }

            if (incBtn) {
                incBtn.addEventListener("click", () => {
                    const currentSize = getSavedFontSize();
                    if (currentSize >= MAX_FONT) {
                        this.announceToScreenReader("Maximum font size " + MAX_FONT + " percent");
                        return;
                    }
                    const nextSize = Math.min(MAX_FONT, currentSize + STEP_FONT);
                    try {
                        localStorage.setItem(STORAGE_FONT_KEY, String(nextSize));
                    } catch (e) {}
                    applyThemeAndFontToDocument(getSavedTheme(), nextSize);
                    this.updateFontButtonsUI(nextSize);
                    this.announceToScreenReader("Font size " + nextSize + " percent");
                });
            }

            if (resetBtn) {
                resetBtn.addEventListener("click", () => {
                    try {
                        localStorage.setItem(STORAGE_FONT_KEY, String(DEFAULT_FONT));
                    } catch (e) {}
                    applyThemeAndFontToDocument(getSavedTheme(), DEFAULT_FONT);
                    this.updateFontButtonsUI(DEFAULT_FONT);
                    this.announceToScreenReader("Font size 100 percent");
                });
            }
        }

        startClockInterval() {
            if (this._clockTimer) clearInterval(this._clockTimer);
            this._clockTimer = setInterval(() => {
                const dtEl = this.querySelector("#atliLiveDateTime");
                const grEl = this.querySelector("#atliLiveGreetingMsg");
                if (dtEl && grEl) {
                    const updated = formatLiveDateTimeAndGreeting();
                    dtEl.textContent = updated.dateTimeText;
                    grEl.textContent = updated.greetingText;
                }
            }, 30000);
        }

        disconnectedCallback() {
            if (this._clockTimer) clearInterval(this._clockTimer);
        }
    }

    if (!customElements.get("atli-header")) {
        customElements.define("atli-header", AtliHeader);
    }
})();