document.addEventListener('DOMContentLoaded', () => {

    // 1. Progress bar
    const progressBar = document.querySelector('.progress-bar');
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const total = document.documentElement.scrollHeight - window.innerHeight;
        if (total > 0) {
            progressBar.style.width = `${(scrolled / total) * 100}%`;
        }
    }, { passive: true });

    // 2. Section visibility (scroll-in animation)
    const animTargets = document.querySelectorAll('.analysis-section, .hero');
    const visibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                visibilityObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    animTargets.forEach(el => visibilityObserver.observe(el));

    // 3. Active nav highlighting
    const navLinks = document.querySelectorAll('.site-header__nav a');
    const sections = document.querySelectorAll('.analysis-section[id], .hero[id]');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
                });
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(section => navObserver.observe(section));

    // 4. Light theme layout override for charts
    function buildLightLayout(original) {
        const isMobile = window.innerWidth < 768;

        const overrides = {
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: '#fafaf8',
            font: {
                ...(original.font || {}),
                color: '#1a1a18',
                family: 'DM Sans, sans-serif',
                size: isMobile ? 10 : 12
            },
            xaxis: {
                ...(original.xaxis || {}),
                gridcolor: '#e5e2da',
                linecolor: '#e5e2da',
                zerolinecolor: '#e5e2da',
                tickfont: { color: '#6b6860' }
            },
            yaxis: {
                ...(original.yaxis || {}),
                gridcolor: '#e5e2da',
                linecolor: '#e5e2da',
                zerolinecolor: '#e5e2da',
                tickfont: { color: '#6b6860' }
            },
            legend: {
                ...(original.legend || {}),
                bgcolor: 'rgba(255,255,255,0.85)',
                bordercolor: '#e5e2da',
                borderwidth: 1,
                font: { color: '#1a1a18' }
            }
        };

        const layout = { ...original, ...overrides };

        if (layout.geo) {
            layout.geo = {
                ...layout.geo,
                bgcolor: 'rgba(0,0,0,0)',
                lakecolor: '#dce8f0',
                landcolor: '#f3f1ec',
                showframe: false,
                coastlinecolor: '#c5bfb6',
                countrycolor: '#c5bfb6'
            };
        }

        if (isMobile) {
            layout.margin = { t: 40, r: 10, l: 40, b: 40 };
        }

        delete layout.width;
        delete layout.height;
        layout.autosize = true;

        return layout;
    }

    // 5. Load and render charts (lazy by IntersectionObserver)
    const chartMap = {
        chart_1:  'chart_1',
        chart_2:  'chart_2',
        chart_3:  'chart_3',
        chart_4:  'chart_4',
        chart_5:  'chart_5',
        chart_6:  'chart_6',
        chart_7:  'chart_7',
        chart_8:  'chart_8',
        chart_9:  'chart_9',
        chart_10: 'chart_10',
        chart_11: 'chart_11'
    };

    let chartsData = null;
    const pendingCharts = new Set(Object.keys(chartMap));
    const renderedCharts = new Set();

    async function fetchCharts() {
        // Prefer inline data (works with file:// protocol); fall back to fetch for server environments
        if (window.CHARTS_DATA) {
            chartsData = window.CHARTS_DATA;
            renderVisibleCharts();
            return;
        }
        try {
            const res = await fetch('assets/charts.json');
            if (!res.ok) throw new Error('Failed to fetch charts.json');
            chartsData = await res.json();
            renderVisibleCharts();
        } catch (err) {
            console.error('Chart load error:', err);
            document.querySelectorAll('.loader').forEach(el => {
                el.textContent = 'Chart data unavailable.';
            });
        }
    }

    function renderChart(chartId) {
        if (!chartsData || !chartsData[chartId] || renderedCharts.has(chartId)) return;

        const targetId = chartMap[chartId];
        const el = document.getElementById(targetId);
        if (!el) return;

        renderedCharts.add(chartId);
        pendingCharts.delete(chartId);

        const data = chartsData[chartId].data;
        const layout = buildLightLayout(chartsData[chartId].layout || {});

        el.innerHTML = '';
        Plotly.newPlot(targetId, data, layout, { responsive: true, displayModeBar: false }).then(() => {
            if (chartsData[chartId].frames) {
                Plotly.addFrames(targetId, chartsData[chartId].frames);
            }
        });
    }

    function renderVisibleCharts() {
        if (!chartsData) return;
        for (const chartId of pendingCharts) {
            const el = document.getElementById(chartMap[chartId]);
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight + 200) {
                renderChart(chartId);
            }
        }
    }

    const chartObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                if (id && pendingCharts.has(id)) {
                    renderChart(id);
                }
            }
        });
    }, { rootMargin: '200px' });

    Object.values(chartMap).forEach(divId => {
        const el = document.getElementById(divId);
        if (el) chartObserver.observe(el);
    });

    window.addEventListener('resize', () => {
        setTimeout(() => window.dispatchEvent(new Event('resize')), 100);
    }, { passive: true });

    fetchCharts();
});
