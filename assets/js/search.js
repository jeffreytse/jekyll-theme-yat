/*
 * Yat search: searches the JSON index written by jekyll-spaceship's
 * search-processor. Drives the header search dialog and the search page.
 *
 * Text from the index and from the query is only ever inserted with
 * textContent / text nodes, never as HTML.
 */
(function () {
  'use strict';

  var MIN_QUERY = 2;
  var DEBOUNCE_MS = 150;
  var MAX_RESULTS = 50;
  var SNIPPET_SIZE = 120;
  var RECENT_KEY = 'yat-search-recent';
  // Field weights: a match in the title counts most.
  var FIELDS = [['title', 10], ['tags', 5], ['subtitle', 3], ['content', 1]];

  /* ---------- Text helpers ---------- */

  var MARKS = /[̀-ͯ]/g;

  // Lowercase and drop accents, so "Café" matches "cafe".
  function fold(text) {
    return String(text).normalize('NFD').replace(MARKS, '').toLowerCase();
  }

  // Folded text plus, for each folded position, the index in the original.
  function foldMap(text) {
    var folded = '';
    var map = [];
    var i = 0;
    for (var ch of text) {
      var f = fold(ch);
      for (var k = 0; k < f.length; k++) map.push(i);
      folded += f;
      i += ch.length;
    }
    map.push(text.length);
    return { text: folded, map: map };
  }

  function tokens(query) {
    var seen = {};
    return fold(query).split(/\s+/).filter(function (t) {
      if (!t || seen[t]) return false;
      seen[t] = true;
      return true;
    });
  }

  // True when a and b differ by one typo: a letter inserted, deleted,
  // changed, or two neighbouring letters swapped.
  function withinOneEdit(a, b) {
    if (a === b) return true;
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    var i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (la > lb) i++;
      else if (lb > la) j++;
      else if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; }
      else { i++; j++; }
    }
    return edits + (la - i) + (lb - j) <= 1;
  }

  // Typos between a and b (a letter inserted, deleted, changed, or two
  // neighbouring letters swapped), or max + 1 once it is more than max.
  function editDistance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var before = null, prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (before && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          v = Math.min(v, before[j - 2] + 1);
        }
        cur[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      before = prev;
      prev = cur;
    }
    return prev[b.length];
  }

  // A rough English stem, so "running" finds "run" and "examples" finds
  // "example". Only for plain Latin words of 5+ letters.
  function stemOf(token) {
    if (token.length < 5 || !/^[a-z]+$/.test(token)) return null;
    var stem = token.replace(/(?:ing|ed|es|s)$/, '');
    if (stem === token || stem.length < 3) return null;
    if (/([^aeiou])\1$/.test(stem)) stem = stem.slice(0, -1);
    return stem;
  }

  // [start, end) ranges in the original text where any term occurs.
  function matchRanges(text, terms) {
    var fm = foldMap(text);
    var found = [];
    terms.forEach(function (term) {
      if (term.length < 2) return;
      var from = 0, at;
      while ((at = fm.text.indexOf(term, from)) !== -1) {
        found.push([fm.map[at], fm.map[at + term.length]]);
        from = at + term.length;
      }
    });
    found.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    found.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push(r.slice());
    });
    return merged;
  }

  // Append text to el, wrapping matched terms in <mark>.
  function appendHighlighted(el, text, terms) {
    var pos = 0;
    matchRanges(text, terms).forEach(function (r) {
      if (r[0] > pos) el.appendChild(document.createTextNode(text.slice(pos, r[0])));
      var mark = document.createElement('mark');
      mark.textContent = text.slice(r[0], r[1]);
      el.appendChild(mark);
      pos = r[1];
    });
    if (pos < text.length) el.appendChild(document.createTextNode(text.slice(pos)));
  }

  // About SNIPPET_SIZE characters of content around the first match.
  function snippet(content, terms) {
    if (!content) return '';
    var first = matchRanges(content, terms)[0];
    var start = first ? Math.max(0, first[0] - 40) : 0;
    if (start > 0) {
      var space = content.indexOf(' ', start);
      if (space !== -1 && (!first || space < first[0])) start = space + 1;
    }
    var end = Math.min(content.length, start + SNIPPET_SIZE);
    if (end < content.length) {
      var back = content.lastIndexOf(' ', end);
      if (back > start) end = back;
    }
    return (start > 0 ? '… ' : '') + content.slice(start, end) + (end < content.length ? ' …' : '');
  }

  function tagList(entry) {
    var seen = {};
    return [].concat(entry.tags || [], entry.categories || []).filter(function (t) {
      var key = String(t).toLowerCase();
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  /* ---------- Engines ---------- */

  // Built-in engine: every word must match; prefix/substring matches, or
  // one wrong letter for words longer than 5 characters.
  function basicEngine(entries) {
    var docs = entries.map(function (entry) {
      return {
        entry: entry,
        title: fold(entry.title || ''),
        tags: fold(tagList(entry).join(' ')),
        subtitle: fold(entry.subtitle || ''),
        content: fold(entry.content || ''),
        time: Date.parse(entry.date) || 0,
        words: {}
      };
    });

    function wordsOf(doc, field) {
      if (!doc.words[field]) {
        var set = {};
        doc[field].split(/[^\p{L}\p{N}]+/u).forEach(function (w) {
          if (w.length >= 5) set[w] = true;
        });
        doc.words[field] = Object.keys(set);
      }
      return doc.words[field];
    }

    function matchToken(doc, token) {
      for (var f = 0; f < FIELDS.length; f++) {
        if (doc[FIELDS[f][0]].indexOf(token) !== -1) {
          return { score: FIELDS[f][1], term: token };
        }
      }
      var stem = stemOf(token);
      if (stem) {
        for (var s = 0; s < FIELDS.length; s++) {
          if (doc[FIELDS[s][0]].indexOf(stem) !== -1) {
            return { score: FIELDS[s][1] * 0.75, term: stem };
          }
        }
      }
      if (token.length <= 5) return null;
      for (var g = 0; g < FIELDS.length; g++) {
        var words = wordsOf(doc, FIELDS[g][0]);
        for (var w = 0; w < words.length; w++) {
          if (withinOneEdit(token, words[w])) {
            return { score: FIELDS[g][1] / 2, term: words[w] };
          }
        }
      }
      return null;
    }

    return function (query) {
      var toks = tokens(query);
      if (!toks.length) return [];
      var results = [];
      docs.forEach(function (doc) {
        var score = 0, terms = [];
        for (var t = 0; t < toks.length; t++) {
          var m = matchToken(doc, toks[t]);
          if (!m) return;
          score += m.score;
          terms.push(m.term);
        }
        results.push({ entry: doc.entry, score: score, terms: terms, time: doc.time });
      });
      return results.sort(function (a, b) {
        return (b.score - a.score) || (b.time - a.time);
      });
    };
  }

  // Optional engine: MiniSearch with full typo tolerance (search.fuzzy).
  function miniSearchEngine(entries) {
    var ms = new window.MiniSearch({
      idField: 'id',
      fields: ['title', 'tags', 'subtitle', 'content'],
      processTerm: function (term) { return fold(term); },
      searchOptions: {
        prefix: true,
        // Edit distance: 2 for long words (a swapped pair counts as 2), 1 for
        // medium ones, none for short ones where typos match too much.
        fuzzy: function (term) {
          return term.length > 5 ? 2 : (term.length > 3 ? 1 : false);
        },
        combineWith: 'AND',
        boost: { title: 10, tags: 5, subtitle: 3 }
      }
    });
    ms.addAll(entries.map(function (e, i) {
      return {
        id: i,
        title: e.title || '',
        tags: tagList(e).join(' '),
        subtitle: e.subtitle || '',
        content: e.content || ''
      };
    }));
    return function (query) {
      return ms.search(query).map(function (r) {
        return { entry: entries[r.id], score: r.score, terms: r.terms || tokens(query) };
      });
    };
  }

  // "Did you mean": swap each unknown word for the closest word on the site
  // (most common on a tie), and offer the new query only if it finds posts.
  function suggester(entries) {
    var counts = null;
    function vocabulary() {
      if (counts) return counts;
      counts = Object.create(null);
      entries.forEach(function (e) {
        var text = [e.title, e.subtitle, tagList(e).join(' '), e.content].join(' ');
        fold(text).split(/[^\p{L}\p{N}]+/u).forEach(function (w) {
          if (w.length >= 3) counts[w] = (counts[w] || 0) + 1;
        });
      });
      return counts;
    }

    return function (query, engine) {
      var words = vocabulary();
      var changed = false;
      var fixed = tokens(query).map(function (t) {
        if (t.length < 3 || words[t]) return t;
        var max = t.length > 5 ? 2 : 1;
        var best = null, bestDistance = max + 1, bestCount = 0;
        for (var w in words) {
          var d = editDistance(t, w, max);
          if (d < bestDistance || (d === bestDistance && d <= max && words[w] > bestCount)) {
            best = w;
            bestDistance = d;
            bestCount = words[w];
          }
        }
        if (!best || bestDistance > max) return t;
        changed = true;
        return best;
      });
      if (!changed) return null;
      var suggestion = fixed.join(' ');
      return engine(suggestion).length ? suggestion : null;
    };
  }

  function withSuggest(engine, entries) {
    engine.suggest = suggester(entries);
    return engine;
  }

  function loadScript(src, integrity) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      if (integrity) {
        s.integrity = integrity;
        s.crossOrigin = 'anonymous';
      }
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // One index download per page, shared by the dialog and the search page.
  var engines = {};
  function loadEngine(root) {
    var url = root.getAttribute('data-index-url');
    var fuzzySrc = root.getAttribute('data-fuzzy-src');
    var key = url + '|' + (fuzzySrc || '');
    if (!engines[key]) {
      engines[key] = fetch(url, { credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('Search index: HTTP ' + res.status);
          return res.json();
        })
        .then(function (entries) {
          if (!Array.isArray(entries)) throw new Error('Search index: not a list');
          if (!fuzzySrc) return withSuggest(basicEngine(entries), entries);
          return loadScript(fuzzySrc, root.getAttribute('data-fuzzy-integrity'))
            .then(function () { return miniSearchEngine(entries); })
            .catch(function () { return basicEngine(entries); })
            .then(function (engine) { return withSuggest(engine, entries); });
        });
      engines[key].catch(function () { delete engines[key]; });
    }
    return engines[key];
  }

  /* ---------- Recent searches ---------- */

  function readRecent() {
    try {
      var list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(list) ? list.filter(function (q) { return typeof q === 'string'; }) : [];
    } catch (e) {
      return [];
    }
  }

  function writeRecent(list) {
    try {
      if (list.length) localStorage.setItem(RECENT_KEY, JSON.stringify(list));
      else localStorage.removeItem(RECENT_KEY);
    } catch (e) { /* storage unavailable: recent searches are optional */ }
  }

  // Only follow links to this site or to http(s) pages.
  function safeUrl(url) {
    return typeof url === 'string' && /^(\/(?!\/)|https?:\/\/)/i.test(url) ? url : null;
  }

  /* ---------- Search box (combobox + listbox) ---------- */

  function SearchBox(root, options) {
    this.root = root;
    this.options = options || {};
    this.input = root.querySelector('[data-search-input]');
    this.list = root.querySelector('[data-search-results]');
    this.status = root.querySelector('[data-search-status]');
    this.empty = root.querySelector('[data-search-empty]');
    this.recentHead = root.querySelector('[data-search-recent-head]');
    this.suggest = root.querySelector('[data-search-suggest]');
    this.suggestButton = root.querySelector('[data-search-suggest-button]');
    this.recentMax = parseInt(root.getAttribute('data-recent'), 10);
    if (isNaN(this.recentMax)) this.recentMax = 5;
    this.items = [];
    this.active = -1;
    this.timer = null;
    this.query = null;
    this.bind();
  }

  SearchBox.prototype.bind = function () {
    var self = this;

    this.input.addEventListener('input', function () {
      clearTimeout(self.timer);
      self.timer = setTimeout(function () { self.run(); }, DEBOUNCE_MS);
    });

    this.input.addEventListener('focus', function () {
      if (!self.input.value.trim()) self.showRecent();
    });

    this.input.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          self.move(1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          self.move(-1);
          break;
        case 'Enter':
          if (self.items.length) {
            e.preventDefault();
            self.choose(self.active >= 0 ? self.active : 0, e);
          }
          break;
      }
    });

    this.list.addEventListener('click', function (e) {
      var option = e.target.closest('[role="option"]');
      if (!option) return;
      self.choose(Number(option.getAttribute('data-index')), e);
    });

    this.list.addEventListener('mousedown', function (e) {
      // Keep focus in the input when clicking an option.
      if (e.target.closest('[role="option"]')) e.preventDefault();
    });

    if (this.suggestButton) {
      this.suggestButton.addEventListener('click', function () {
        self.input.value = self.suggestButton.textContent;
        self.input.focus();
        self.run();
      });
    }

    var clear = this.root.querySelector('[data-search-recent-clear]');
    if (clear) {
      clear.addEventListener('click', function () {
        writeRecent([]);
        self.showRecent();
        self.input.focus();
      });
    }
  };

  SearchBox.prototype.load = function () {
    var self = this;
    return loadEngine(this.root).catch(function (err) {
      self.status.textContent = 'Search is not available right now.';
      throw err;
    });
  };

  SearchBox.prototype.run = function () {
    var self = this;
    clearTimeout(this.timer);
    var query = this.input.value.trim();
    if (this.options.onQuery) this.options.onQuery(query);
    if (query.length < MIN_QUERY) {
      this.query = null;
      if (query) this.clear(''); else this.showRecent();
      return;
    }
    this.query = query;
    this.load().then(function (engine) {
      if (self.query !== query) return; // a newer query is running
      self.renderResults(query, engine(query), engine);
    }, function () {});
  };

  SearchBox.prototype.clear = function (status) {
    this.items = [];
    this.list.textContent = '';
    this.setActive(-1);
    this.input.setAttribute('aria-expanded', 'false');
    this.recentHead.hidden = true;
    this.empty.hidden = true;
    if (this.suggest) this.suggest.hidden = true;
    this.status.textContent = status || '';
  };

  SearchBox.prototype.option = function (index) {
    var li = document.createElement('li');
    li.id = this.list.id + '-' + index;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', 'false');
    li.setAttribute('data-index', String(index));
    return li;
  };

  SearchBox.prototype.renderResults = function (query, results, engine) {
    this.clear();
    var total = results.length;
    results = results.slice(0, MAX_RESULTS);
    this.list.setAttribute('aria-label', 'Search results');

    var self = this;
    results.forEach(function (r, i) {
      var url = safeUrl(r.entry.url);
      if (!url) return;
      var li = self.option(self.items.length);
      li.className = 'search-result';

      var title = document.createElement('span');
      title.className = 'search-result-title';
      appendHighlighted(title, r.entry.title || url, r.terms);
      li.appendChild(title);

      var meta = [];
      // Pages have no date; say what they are so they stand apart from posts.
      meta.push(r.entry.date ? String(r.entry.date).slice(0, 10) : 'Page');
      tagList(r.entry).forEach(function (t) { meta.push('#' + t); });
      if (meta.length) {
        var m = document.createElement('span');
        m.className = 'search-result-meta';
        m.textContent = meta.join('  ');
        li.appendChild(m);
      }

      var text = snippet(r.entry.content || '', r.terms);
      if (text) {
        var p = document.createElement('span');
        p.className = 'search-result-snippet';
        appendHighlighted(p, text, r.terms);
        li.appendChild(p);
      }

      self.list.appendChild(li);
      self.items.push({ type: 'result', url: url });
    });

    var quoted = '“' + query + '”';
    if (!total) {
      var suggestion = engine && engine.suggest ? engine.suggest(query, engine) : null;
      this.status.textContent = 'No results for ' + quoted +
        (suggestion ? '. Did you mean “' + suggestion + '”?' : '');
      if (this.suggest && suggestion) {
        this.suggestButton.textContent = suggestion;
        this.suggest.hidden = false;
      }
      this.empty.hidden = false;
    } else {
      this.status.textContent = (total > results.length
        ? 'Showing ' + results.length + ' of ' + total
        : total) + (total === 1 ? ' result' : ' results') + ' for ' + quoted;
    }
    this.input.setAttribute('aria-expanded', String(this.items.length > 0));
  };

  SearchBox.prototype.showRecent = function () {
    this.clear();
    if (this.recentMax <= 0) return;
    var recent = readRecent().slice(0, this.recentMax);
    if (!recent.length) return;

    this.list.setAttribute('aria-label', 'Recent searches');
    this.recentHead.hidden = false;
    var self = this;
    recent.forEach(function (q) {
      var li = self.option(self.items.length);
      li.className = 'search-result search-recent';
      var icon = document.createElement('span');
      icon.className = 'search-recent-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '↺';
      li.appendChild(icon);
      li.appendChild(document.createTextNode(q));
      self.list.appendChild(li);
      self.items.push({ type: 'recent', query: q });
    });
    this.input.setAttribute('aria-expanded', 'true');
  };

  SearchBox.prototype.remember = function (query) {
    if (this.recentMax <= 0 || !query) return;
    var list = readRecent().filter(function (q) { return q !== query; });
    list.unshift(query);
    writeRecent(list.slice(0, this.recentMax));
  };

  SearchBox.prototype.setActive = function (index) {
    var prev = this.list.querySelector('[aria-selected="true"]');
    if (prev) prev.setAttribute('aria-selected', 'false');
    this.active = index;
    if (index < 0) {
      this.input.removeAttribute('aria-activedescendant');
      return;
    }
    var li = this.list.children[index];
    li.setAttribute('aria-selected', 'true');
    this.input.setAttribute('aria-activedescendant', li.id);
    li.scrollIntoView({ block: 'nearest' });
  };

  SearchBox.prototype.move = function (step) {
    if (!this.items.length) return;
    var n = this.items.length;
    var next = this.active < 0
      ? (step > 0 ? 0 : n - 1)
      : (this.active + step + n) % n;
    this.setActive(next);
  };

  SearchBox.prototype.choose = function (index, event) {
    var item = this.items[index];
    if (!item) return;
    if (item.type === 'recent') {
      this.input.value = item.query;
      this.input.focus();
      this.run();
      return;
    }
    this.remember(this.input.value.trim());
    if (event && (event.metaKey || event.ctrlKey)) {
      window.open(item.url, '_blank', 'noopener');
    } else {
      window.location.href = item.url;
    }
  };

  /* ---------- Dialog ---------- */

  function isTyping(el) {
    if (!el) return false;
    var tag = el.tagName;
    return el.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  function focusables(container) {
    return Array.prototype.filter.call(
      container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.disabled && el.offsetParent !== null; }
    );
  }

  function initDialog() {
    var dialog = document.getElementById('search-dialog');
    var openers = document.querySelectorAll('[data-search-open]');
    if (!dialog) return;

    if (typeof dialog.showModal !== 'function') {
      // Very old browsers: fall back to the search page, or hide the button.
      Array.prototype.forEach.call(openers, function (btn) {
        var href = btn.getAttribute('data-search-href');
        if (href) btn.addEventListener('click', function () { window.location.href = href; });
        else btn.hidden = true;
      });
      return;
    }

    var box = new SearchBox(dialog.querySelector('[data-search]'));
    var opener = null;

    function open(trigger) {
      if (dialog.open) return;
      // Safari does not focus a clicked button, so prefer the button itself.
      opener = trigger || document.activeElement;
      dialog.showModal();
      document.documentElement.classList.add('search-open');
      box.input.focus();
      box.input.select();
      box.load().catch(function () {});
      if (!box.input.value.trim()) box.showRecent(); else box.run();
    }

    dialog.addEventListener('close', function () {
      document.documentElement.classList.remove('search-open');
      if (opener && opener !== document.body) {
        if (document.contains(opener)) {
          opener.focus();
        } else {
          // The opener is gone: put focus somewhere sensible, not nowhere.
          var main = document.querySelector('main');
          if (main) {
            main.setAttribute('tabindex', '-1');
            main.focus();
          }
        }
      }
      opener = null;
    });

    // A click on the backdrop (the dialog element itself) closes it.
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });

    // In a search field Esc first clears the text; in the dialog it should close.
    box.input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !e.isComposing) {
        e.preventDefault();
        dialog.close();
      }
    });

    dialog.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var items = focusables(dialog);
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    Array.prototype.forEach.call(dialog.querySelectorAll('[data-search-close]'), function (btn) {
      btn.addEventListener('click', function () { dialog.close(); });
    });

    Array.prototype.forEach.call(openers, function (btn) {
      btn.addEventListener('click', function () { open(btn); });
    });

    document.addEventListener('keydown', function (e) {
      if (dialog.open || e.defaultPrevented || e.isComposing) return;
      var slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey;
      var cmdK = (e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k';
      if (slash && isTyping(e.target)) return;
      if (!slash && !cmdK) return;
      e.preventDefault();
      // On the search page, the shortcut goes to the page's own box.
      var pageInput = document.querySelector('[data-search-page] [data-search-input]');
      if (pageInput) pageInput.focus();
      else open();
    });
  }

  /* ---------- Search page ---------- */

  function initPages() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-search-page]'), function (page) {
      var box = new SearchBox(page.querySelector('[data-search]'), {
        onQuery: function (query) {
          var url = new URL(window.location.href);
          if (query) url.searchParams.set('q', query);
          else url.searchParams.delete('q');
          window.history.replaceState(null, '', url);
        }
      });
      var q = new URLSearchParams(window.location.search).get('q');
      if (q) {
        box.input.value = q;
        box.run();
      }
      var form = page.querySelector('form');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          box.run();
        });
      }
    });
  }

  // Under Node (unit tests) export the pure parts; in a browser, start up.
  if (typeof module === 'object' && module.exports) {
    module.exports = {
      fold: fold,
      foldMap: foldMap,
      tokens: tokens,
      withinOneEdit: withinOneEdit,
      editDistance: editDistance,
      stemOf: stemOf,
      matchRanges: matchRanges,
      snippet: snippet,
      tagList: tagList,
      safeUrl: safeUrl,
      basicEngine: basicEngine,
      suggester: suggester
    };
  }
  if (typeof document !== 'undefined') {
    initDialog();
    initPages();
  }
})();
