(() => {
    let currentYear, currentMonth;
    let chart = null;

    const $ = id => document.getElementById(id);

    const moodLevel = { angry: 1, sad: 2, neutral: 3, good: 4, happy: 5 };
    const moodLabels = { 1: '😠', 2: '😢', 3: '😐', 4: '😊', 5: '😄' };

    const today = new Date();
    currentYear = today.getFullYear();
    currentMonth = today.getMonth();

    $('prevMonth').addEventListener('click', () => { changeMonth(-1); });
    $('nextMonth').addEventListener('click', () => { changeMonth(1); });

    renderGraph();

    function changeMonth(delta) {
        currentMonth += delta;
        if (currentMonth < 0) { currentMonth = 11; currentYear--; }
        if (currentMonth > 11) { currentMonth = 0; currentYear++; }
        renderGraph();
    }

    async function renderGraph() {
        const ym = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
        $('currentMonth').textContent = `${currentYear}年 ${currentMonth + 1}月`;

        let entries = [];
        try {
            const res = await fetch(`/api/diary/months/${ym}`);
            if (res.ok) entries = await res.json();
        } catch { /* ignore */ }

        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const labels = [];
        const data = [];

        for (let d = 1; d <= daysInMonth; d++) {
            labels.push(`${d}日`);
            const entry = entries.find(e => e.day === d);
            if (entry && entry.mood && moodLevel[entry.mood] !== undefined) {
                data.push(moodLevel[entry.mood]);
            } else {
                data.push(null);
            }
        }

        if (chart) chart.destroy();

        chart = new Chart($('moodChart'), {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: '気分',
                    data,
                    borderColor: '#b08060',
                    backgroundColor: 'rgba(176, 128, 96, 0.1)',
                    borderWidth: 2,
                    pointBackgroundColor: '#b08060',
                    pointRadius: 5,
                    tension: 0.3,
                    spanGaps: true,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        min: 0.5,
                        max: 5.5,
                        ticks: {
                            stepSize: 1,
                            callback: v => moodLabels[v] || ''
                        }
                    },
                    x: {
                        ticks: {
                            maxTicksLimit: 15
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: ctx => {
                                const v = ctx.parsed.y;
                                return moodLabels[v] || '';
                            }
                        }
                    },
                    legend: { display: false }
                }
            }
        });
    }
})();
