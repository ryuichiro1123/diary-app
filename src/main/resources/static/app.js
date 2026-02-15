(() => {
    let currentYear, currentMonth;
    let monthEntries = [];

    const $ = id => document.getElementById(id);

    const today = new Date();
    currentYear = today.getFullYear();
    currentMonth = today.getMonth();

    $('prevMonth').addEventListener('click', () => { changeMonth(-1); });
    $('nextMonth').addEventListener('click', () => { changeMonth(1); });

    renderCalendar();

    function changeMonth(delta) {
        currentMonth += delta;
        if (currentMonth < 0) { currentMonth = 11; currentYear--; }
        if (currentMonth > 11) { currentMonth = 0; currentYear++; }
        renderCalendar();
    }

    async function renderCalendar() {
        const ym = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
        $('currentMonth').textContent = `${currentYear}年 ${currentMonth + 1}月`;

        try {
            const res = await fetch(`/api/diary/months/${ym}`);
            monthEntries = res.ok ? await res.json() : [];
        } catch { monthEntries = []; }

        const grid = $('calendarGrid');
        grid.innerHTML = '';

        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const todayStr = formatDate(today);

        for (let i = 0; i < firstDay; i++) {
            const cell = document.createElement('div');
            cell.className = 'day empty';
            grid.appendChild(cell);
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const cell = document.createElement('div');
            const dateObj = new Date(currentYear, currentMonth, d);
            const dateStr = formatDate(dateObj);
            const dayOfWeek = dateObj.getDay();
            const entry = monthEntries.find(e => e.day === d);

            let cls = 'day';
            if (dayOfWeek === 0) cls += ' sun';
            if (dayOfWeek === 6) cls += ' sat';
            if (dateStr === todayStr) cls += ' today';
            if (entry) cls += ' has-entry';

            cell.className = cls;

            // サムネイル画像
            if (entry && entry.imagePath) {
                const thumb = document.createElement('img');
                thumb.src = entry.imagePath;
                thumb.alt = '';
                thumb.className = 'day-thumb';
                cell.appendChild(thumb);
            }

            const dayNum = document.createElement('span');
            dayNum.className = 'day-number';
            dayNum.textContent = d;
            cell.appendChild(dayNum);

            cell.addEventListener('click', () => {
                window.location.href = `edit.html?date=${dateStr}`;
            });
            grid.appendChild(cell);
        }
    }

    function formatDate(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }
})();
