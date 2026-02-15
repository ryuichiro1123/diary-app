(() => {
    const $ = id => document.getElementById(id);
    const params = new URLSearchParams(window.location.search);
    const dateStr = params.get('date');
    let selectedMood = null;

    if (!dateStr) {
        window.location.href = 'index.html';
        return;
    }

    // 日付表示
    const [y, m, d] = dateStr.split('-');
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    const dow = new Date(+y, +m - 1, +d).getDay();
    $('dateTitle').textContent = `${y}年${+m}月${+d}日 (${days[dow]})`;

    // 気分ボタン
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedMood = btn.dataset.mood;
        });
    });

    $('diaryBody').addEventListener('input', updateCharCount);
    $('saveBtn').addEventListener('click', saveEntry);
    $('photoInput').addEventListener('change', uploadPhoto);

    loadEntry();

    async function loadEntry() {
        try {
            const res = await fetch(`/api/diary/${dateStr}`);
            if (res.ok && res.status !== 204) {
                const entry = await res.json();
                $('diaryBody').value = entry.body || '';
                updateCharCount();
                if (entry.imagePath) {
                    $('photoPreview').innerHTML = `<img src="${entry.imagePath}" alt="写真">`;
                }
                if (entry.mood) {
                    selectedMood = entry.mood;
                    const btn = document.querySelector(`.mood-btn[data-mood="${entry.mood}"]`);
                    if (btn) btn.classList.add('active');
                }
            }
        } catch (e) {
            console.error('日記の取得に失敗:', e);
        }
    }

    async function saveEntry() {
        const body = $('diaryBody').value;
        try {
            const res = await fetch('/api/diary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date: dateStr, body, mood: selectedMood })
            });
            if (res.ok) {
                $('message').textContent = '保存しました！';
                setTimeout(() => { window.location.href = 'index.html'; }, 800);
            }
        } catch (e) {
            $('message').textContent = '保存に失敗しました';
            console.error(e);
        }
    }

    async function uploadPhoto() {
        const file = $('photoInput').files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(`/api/diary/upload/${dateStr}`, {
                method: 'POST',
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                $('photoPreview').innerHTML = `<img src="${data.imagePath}" alt="写真">`;
            }
        } catch (e) {
            console.error('アップロードに失敗:', e);
        }
        $('photoInput').value = '';
    }

    function updateCharCount() {
        $('charCount').textContent = $('diaryBody').value.length;
    }
})();
