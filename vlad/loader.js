/**
 * ══════════════════════════════════════════════════════════════
 *  Тестовый лоадер: vlad-nyx (Vlad III Dracula Țepeș)
 *
 *  Подключение в таверне (TavernHelper → Скрипты персонажа, карточка Vlad):
 *    import 'http://127.0.0.1:8123/templates/vlad/loader.js'
 *
 *  Дефолт — всё с GitHub (raw, no-store): движок из st-ah-core, шаблон
 *  из этой репы. Дев-сервер (node ../AlhenaCore/tools/dev-server.mjs) —
 *  ТОЛЬКО фоллбэк, если GitHub недоступен. Не публиковать в карточку:
 *  прод-вариант — bots/vlad.js в репе AlhenaCore.
 * ══════════════════════════════════════════════════════════════
 */

const AHCORE_REPO = { user: 'AlhenaaS', name: 'st-ah-core', branch: 'main' };
const AHCORE_TEMPLATES = { user: 'AlhenaaS', name: 'AlhenaTemplates', ref: 'main' };
// Фоллбэк на случай недоступности GitHub (локальная разработка/оффлайн).
const AHCORE_DEV_BASE = 'http://127.0.0.1:8123';

// greeting-индексы = свайпы карточки Vlad:
//   0 first_mes (Интро 1, интервью) · 1 alt0 (лаборатория) · 2 alt1 (кровная линия)
//   3 alt2 (вечная ночь) · 4 alt3 (свободное)
function makeConfig(templateBase) {
    return {
        bot_id: 'vlad-nyx',
        lang: 'auto',
        skip: 'chooser',
        restartButton: false, // рестарт — ↺ в шаблонном хэдере и в «Книге начал»
        showProgress: false,  // свой прогресс «Глава N» внутри шаблона
        theme: {},            // шаблон самодостаточен: своя палитра внутри
        greetings: [
            { emoji: '🪶', title: { ru: 'Интервью с хищником', en: 'The Interview' } },
            { emoji: '🧪', title: { ru: 'Лаборатория Drakon', en: 'The Laboratory' } },
            { emoji: '🩸', title: { ru: 'Кровная линия', en: 'The Bloodline' } },
            { emoji: '🌙', title: { ru: 'Вечная ночь', en: 'The Eternal Night' } },
            { emoji: '📖', title: { ru: 'Книга начал', en: 'The Book of Beginnings' } },
        ],
        template: { url: templateBase, layout: 'single' },
    };
}

(async () => {
    const ghCore = `https://raw.githubusercontent.com/${AHCORE_REPO.user}/${AHCORE_REPO.name}/${AHCORE_REPO.branch}`;
    const ghTemplates = `https://raw.githubusercontent.com/${AHCORE_TEMPLATES.user}/${AHCORE_TEMPLATES.name}/${AHCORE_TEMPLATES.ref}/vlad/`;

    /** raw отдаёт text/plain — для import() нужен blob. no-store: кэш не держит старое. */
    async function loadEngine(base) {
        const res = await fetch(`${base}/engine/engine.js`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const code = await res.text();
        const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        try { return await import(url); }
        finally { URL.revokeObjectURL(url); }
    }

    try {
        // Дефолт: движок + шаблон с GitHub.
        let base = ghCore;
        let templateBase = ghTemplates;
        let version = '';
        try {
            const res = await fetch(`${ghCore}/engine/version.json`, { cache: 'no-store' });
            if (res.ok) version = (await res.json()).version ?? '';
        } catch { /* метка не критична */ }

        let engine;
        try {
            engine = await loadEngine(ghCore);
        } catch (e) {
            // Фоллбэк: GitHub недоступен целиком — и движок, и шаблон с дев-сервера.
            console.warn('[vlad-nyx] GitHub недоступен — фоллбэк на dev-server', e);
            base = AHCORE_DEV_BASE;
            templateBase = `${AHCORE_DEV_BASE}/templates/vlad/`;
            engine = await loadEngine(base);
        }
        await engine.boot(makeConfig(templateBase), { engineVersion: version || 'raw' });
        console.info('[vlad-nyx] engine loaded, version', version || '?', 'template:', templateBase);
    } catch (e) {
        console.warn('[vlad-nyx] движок недоступен — карточка работает как обычный бот', e);
    }
})();
