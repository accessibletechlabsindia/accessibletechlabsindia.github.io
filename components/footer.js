class AtliFooter extends HTMLElement {
    connectedCallback() {
        let p = this.getAttribute("path") || "";
        let activePage = this.getAttribute("active") || "";
        const currentPath = (window.location.pathname || "").toLowerCase();
        if (!activePage) {
            if (currentPath.endsWith("/privacy.html")) {
                activePage = "privacy";
            } else if (currentPath.endsWith("/terms.html")) {
                activePage = "terms";
            } else if (currentPath.endsWith("/newsletter/subscribe.html")) {
                activePage = "subscribe";
            } else if (currentPath.endsWith("/support-system/index.html") || currentPath.endsWith("/support-system/")) {
                activePage = "report";
            } else if (currentPath.endsWith("/support-system/track.html")) {
                activePage = "track";
            }
        }
        this.innerHTML = `
        <footer role="contentinfo">
        <nav aria-label="Footer Navigation">
        <ul style="list-style: none; padding: 0; margin: 0 0 15px 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 24px;">
        <li><a href="${p}privacy.html" accesskey="p" class="${activePage === 'privacy' ? 'active-link' : ''}" ${activePage === 'privacy' ? 'aria-current="page"' : ''}>Privacy Policy</a></li>
        <li><a href="${p}terms.html" class="${activePage === 'terms' ? 'active-link' : ''}" ${activePage === 'terms' ? 'aria-current="page"' : ''}>Terms of Service</a></li>
        <li><a href="${p}LICENSE.txt">Read ATLI Public License (v1.0)</a></li>
        <li><a href="${p}newsletter/subscribe.html" class="${activePage === 'subscribe' ? 'active-link' : ''}" ${activePage === 'subscribe' ? 'aria-current="page"' : ''}>Subscribe to Official Dispatches</a></li>
        <li><a href="${p}support-system/index.html" class="${activePage === 'report' ? 'active-link' : ''}" ${activePage === 'report' ? 'aria-current="page"' : ''}>Report Issue / Feedback</a></li>
        <li><a href="${p}support-system/track.html" class="${activePage === 'track' ? 'active-link' : ''}" ${activePage === 'track' ? 'aria-current="page"' : ''}>Track Ticket Status</a></li>
        </ul>
        </nav>
        <p style="margin: 0;">© 2026 Accessible Tech Labs India</p>
        </footer>
        `;
    }
}
customElements.define('atli-footer', AtliFooter);