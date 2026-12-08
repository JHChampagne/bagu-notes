(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* Reading works without storage. */ } }
  };
  const themeButton = $('#theme-toggle');
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeButton.textContent = theme === 'dark' ? '浅色' : '深色';
    themeButton.setAttribute('aria-label', theme === 'dark' ? '切换浅色模式' : '切换深色模式');
  }
  setTheme(storage.get('bagu-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme); storage.set('bagu-theme', theme);
  });
  function updateProgress() {
    const height = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = `${height > 0 ? Math.min(100, scrollY / height * 100) : 0}%`;
  }
  addEventListener('scroll', updateProgress, { passive: true });
  addEventListener('resize', updateProgress);

  async function loadNotes() {
    const response = await fetch('./八股回答.md', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const source = await response.text();
    const md = window.markdownit({ html: false, linkify: true, typographer: false })
      .use(window.texmath, { engine: window.katex, delimiters: 'dollars', katexOptions: { throwOnError: false, trust: false, strict: 'ignore' } });
    const notes = $('#notes');
    notes.innerHTML = md.render(source);
    notes.setAttribute('aria-busy', 'false');
    const toc = $('#toc'); toc.replaceChildren();
    const records = [];
    const groups = [];
    let currentGroup = null;
    let section = null;
    const usedIds = new Set();
    function headingId(text) {
      const base = text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'note';
      let id = base, suffix = 2;
      while (usedIds.has(id)) id = `${base}-${suffix++}`;
      usedIds.add(id); return id;
    }
    function addGroup(heading) {
      const group = document.createElement('div');
      const label = document.createElement('div'); label.className = 'toc-group'; label.textContent = heading.textContent;
      group.append(label); toc.append(group);
      currentGroup = { heading, group, records: [] }; groups.push(currentGroup);
    }
    for (const node of [...notes.children]) {
      if (/^H[12]$/.test(node.tagName)) {
        section = null;
        if (node.tagName === 'H2') addGroup(node);
      } else if (node.tagName === 'H3') {
        const title = node.textContent;
        section = document.createElement('section'); section.className = 'question'; section.id = headingId(title);
        node.before(section); section.append(node);
        const headingLink = document.createElement('a'); headingLink.className = 'heading-link'; headingLink.href = `#${encodeURIComponent(section.id)}`;
        headingLink.append(...node.childNodes); node.append(headingLink);
        const link = document.createElement('a'); link.href = headingLink.href; link.textContent = title;
        (currentGroup?.group || toc).append(link);
        const record = { section, link, title };
        records.push(record); currentGroup?.records.push(record);
        link.addEventListener('click', () => {
          if ($('#search').value) { $('#search').value = ''; filter(); }
        });
      } else if (section) section.append(node);
    }
    records.forEach(record => { record.text = record.section.textContent.normalize('NFKC').toLocaleLowerCase(); });
    $('#question-count').textContent = `${records.length} 问`;
    $('#note-stats').textContent = `${records.length} 个问题 · 约 ${Math.max(1, Math.ceil(source.replace(/\s/g, '').length / 400))} 分钟阅读`;
    const search = $('#search');
    function filter() {
      const query = search.value.trim().normalize('NFKC').toLocaleLowerCase();
      const words = query.split(/\s+/).filter(Boolean);
      let matches = 0;
      for (const record of records) {
        const visible = words.every(word => record.text.includes(word));
        record.section.hidden = record.link.hidden = !visible;
        if (visible) matches++;
      }
      for (const group of groups) {
        const visible = group.records.some(record => !record.section.hidden);
        group.heading.hidden = group.group.hidden = !visible;
      }
      $('#search-status').hidden = !query;
      $('#search-status').textContent = `“${search.value.trim()}” · 找到 ${matches} 个相关问题`;
      $('#empty').hidden = matches > 0 || !query;
      updateProgress();
    }
    search.addEventListener('input', filter);
    $('#clear-search').addEventListener('click', () => { search.value = ''; filter(); search.focus(); });
    addEventListener('keydown', (event) => {
      const editing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey) { event.preventDefault(); search.focus(); }
      if (event.key === 'Escape' && document.activeElement === search) { search.value = ''; filter(); search.blur(); }
    });
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const active = records.find(record => record.section === entry.target);
        records.forEach(record => {
          const selected = record === active;
          record.link.classList.toggle('active', selected);
          if (selected) record.link.setAttribute('aria-current', 'location'); else record.link.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-110px 0px -60% 0px', threshold: 0 });
    records.forEach(record => observer.observe(record.section));
    if (location.hash) {
      try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch { /* Ignore malformed fragments. */ }
    }
    updateProgress();
  }
  loadNotes().catch(error => {
    $('#notes').setAttribute('aria-busy', 'false');
    $('#notes').replaceChildren();
    const message = document.createElement('p'); message.textContent = `笔记暂时无法加载（${error.message}），请刷新重试。`;
    const link = document.createElement('a'); link.href = './八股回答.md'; link.textContent = '直接查看 Markdown 原文';
    $('#notes').append(message, link);
    $('#note-stats').textContent = '加载失败';
  });
})();
