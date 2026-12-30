// Unit tests for the search engine in assets/js/search.js.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const search = require('../../assets/js/search.js');

const ENTRIES = [
  {
    url: '/2024/01/01/hello.html',
    title: 'Hello Jekyll',
    date: '2024-01-01T00:00:00+00:00',
    tags: ['intro'],
    categories: ['news'],
    content: 'Welcome to the blog. Running a static site is simple.',
  },
  {
    url: '/2024/02/01/markdown.html',
    title: 'Markdown examples',
    date: '2024-02-01T00:00:00+00:00',
    tags: ['markdown', 'Markdown'],
    categories: ['markdown'],
    content: 'This post demonstrates Markdown: lists, tables and code.',
  },
  {
    url: '/2023/05/01/cafe.html',
    title: 'Café notes',
    subtitle: 'About coffee',
    date: '2023-05-01T00:00:00+00:00',
    tags: [],
    categories: [],
    content: 'Notes from a café. 搜索功能很好用。',
  },
  {
    url: '/about.html',
    title: 'About',
    content: 'An elegant theme for writers.',
  },
];

describe('fold', () => {
  it('lowercases and drops accents', () => {
    assert.equal(search.fold('Café ÉLAN'), 'cafe elan');
  });

  it('leaves text without accents alone', () => {
    assert.equal(search.fold('搜索 abc'), '搜索 abc');
  });
});

describe('foldMap', () => {
  it('maps folded positions back to the original text', () => {
    const fm = search.foldMap('Café');
    assert.equal(fm.text, 'cafe');
    assert.deepEqual(fm.map, [0, 1, 2, 3, 4]);
  });

  it('handles characters outside the basic plane', () => {
    const fm = search.foldMap('a😀b');
    assert.equal(fm.text, 'a😀b');
    assert.equal(fm.map[fm.text.indexOf('b')], 3);
  });
});

describe('tokens', () => {
  it('splits on whitespace, folds and removes duplicates', () => {
    assert.deepEqual(search.tokens('  Markdown  markdown CAFÉ '), ['markdown', 'cafe']);
  });

  it('returns nothing for a blank query', () => {
    assert.deepEqual(search.tokens('   '), []);
  });
});

describe('withinOneEdit', () => {
  for (const [a, b, expected, why] of [
    ['markdown', 'markdown', true, 'same word'],
    ['markdwn', 'markdown', true, 'a letter missing'],
    ['markdownn', 'markdown', true, 'a letter added'],
    ['markdawn', 'markdown', true, 'a letter changed'],
    ['markdwon', 'markdown', true, 'two letters swapped'],
    ['mrakdwon', 'markdown', false, 'two typos'],
    ['mark', 'markdown', false, 'lengths far apart'],
    ['abcdef', 'abcxyz', false, 'several letters changed'],
  ]) {
    it(`${expected ? 'accepts' : 'rejects'} ${why}`, () => {
      assert.equal(search.withinOneEdit(a, b), expected);
    });
  }
});

describe('editDistance', () => {
  it('counts typos, a swapped pair as one', () => {
    assert.equal(search.editDistance('markdown', 'markdown', 2), 0);
    assert.equal(search.editDistance('markdwon', 'markdown', 2), 1);
    assert.equal(search.editDistance('mrakdwon', 'markdown', 2), 2);
    assert.equal(search.editDistance('kitten', 'sitting', 3), 3);
  });

  it('stops early once the distance is over the limit', () => {
    assert.equal(search.editDistance('abcdefgh', 'zyxwvuts', 2), 3);
    assert.equal(search.editDistance('ab', 'abcdef', 2), 3);
  });
});

describe('stemOf', () => {
  for (const [word, stem] of [
    ['running', 'run'],
    ['examples', 'exampl'],
    ['posted', 'post'],
    ['demonstrated', 'demonstrat'],
    ['classes', 'clas'],
  ]) {
    it(`stems "${word}" to "${stem}"`, () => {
      assert.equal(search.stemOf(word), stem);
    });
  }

  it('leaves short, unchanged and non-Latin words alone', () => {
    assert.equal(search.stemOf('runs'), null); // too short
    assert.equal(search.stemOf('markdown'), null); // no ending to drop
    assert.equal(search.stemOf('cafés'), null); // not plain a-z
    assert.equal(search.stemOf('oring'), null); // stem would be too short
  });
});

describe('matchRanges', () => {
  it('finds every match, ignoring case and accents', () => {
    assert.deepEqual(search.matchRanges('Café and cafe', ['cafe']), [[0, 4], [9, 13]]);
  });

  it('merges overlapping matches and ignores one-letter terms', () => {
    assert.deepEqual(search.matchRanges('markdown', ['mark', 'kdown', 'm']), [[0, 8]]);
  });

  it('finds nothing when no term occurs', () => {
    assert.deepEqual(search.matchRanges('hello', ['xyz']), []);
  });
});

describe('snippet', () => {
  const long = 'Lorem ipsum dolor sit amet. '.repeat(10) + 'Here is the needle in the text. ' + 'More words follow here. '.repeat(10);

  it('shows text around the first match, cut at words', () => {
    const s = search.snippet(long, ['needle']);
    assert.match(s, /^… /);
    assert.match(s, / …$/);
    assert.ok(s.includes('needle'));
    assert.ok(s.length <= 120 + 4);
  });

  it('starts at the beginning when nothing matches', () => {
    const s = search.snippet(long, ['absent']);
    assert.ok(s.startsWith('Lorem ipsum'));
  });

  it('returns short content whole and empty content as empty', () => {
    assert.equal(search.snippet('Short text.', ['short']), 'Short text.');
    assert.equal(search.snippet('', ['x']), '');
  });
});

describe('tagList', () => {
  it('joins tags and categories without duplicates', () => {
    assert.deepEqual(search.tagList(ENTRIES[1]), ['markdown']);
    assert.deepEqual(search.tagList(ENTRIES[0]), ['intro', 'news']);
    assert.deepEqual(search.tagList({}), []);
  });
});

describe('safeUrl', () => {
  it('allows site paths and http(s) links', () => {
    assert.equal(search.safeUrl('/2024/01/01/hello.html'), '/2024/01/01/hello.html');
    assert.equal(search.safeUrl('https://example.com/'), 'https://example.com/');
  });

  it('refuses scripts, protocol-relative links and non-strings', () => {
    assert.equal(search.safeUrl('javascript:alert(1)'), null);
    assert.equal(search.safeUrl('//evil.example/x'), null);
    assert.equal(search.safeUrl('data:text/html,x'), null);
    assert.equal(search.safeUrl(undefined), null);
  });
});

describe('basicEngine', () => {
  const engine = search.basicEngine(ENTRIES);
  const titles = (q) => engine(q).map((r) => r.entry.title);

  it('ranks title matches above content matches', () => {
    assert.deepEqual(titles('markdown'), ['Markdown examples']);
    assert.deepEqual(titles('jekyll'), ['Hello Jekyll']);
  });

  it('requires every word to match', () => {
    assert.deepEqual(titles('markdown tables'), ['Markdown examples']);
    assert.deepEqual(titles('markdown coffee'), []);
  });

  it('matches tags, categories and subtitles', () => {
    assert.deepEqual(titles('intro'), ['Hello Jekyll']);
    assert.deepEqual(titles('news'), ['Hello Jekyll']);
    assert.deepEqual(titles('coffee'), ['Café notes']);
  });

  it('ignores case and accents', () => {
    assert.deepEqual(titles('CAFE'), ['Café notes']);
    assert.deepEqual(titles('café'), ['Café notes']);
  });

  it('matches word beginnings and parts of words', () => {
    assert.deepEqual(titles('mark'), ['Markdown examples']);
    assert.deepEqual(titles('emonstrat'), ['Markdown examples']);
  });

  it('matches Chinese text by substring', () => {
    assert.deepEqual(titles('搜索'), ['Café notes']);
  });

  it('tolerates one typo in words over 5 letters', () => {
    assert.deepEqual(titles('markdwon'), ['Markdown examples']);
    assert.deepEqual(titles('elegnt'), ['About']);
    assert.deepEqual(titles('heklo'), []); // 5 letters: no typo allowed
  });

  it('matches simple English word endings', () => {
    assert.deepEqual(titles('run'), ['Hello Jekyll']); // part of "running"
    assert.deepEqual(titles('demonstrated'), ['Markdown examples']);
  });

  it('returns the matched terms for highlighting', () => {
    const [r] = engine('markdwon');
    assert.deepEqual(r.terms, ['markdown']);
  });

  it('breaks score ties by date, newest first', () => {
    const tie = search.basicEngine([
      { url: '/old', title: 'Topic', date: '2020-01-01' },
      { url: '/new', title: 'Topic', date: '2024-01-01' },
      { url: '/none', title: 'Topic' },
    ]);
    assert.deepEqual(tie('topic').map((r) => r.entry.url), ['/new', '/old', '/none']);
  });

  it('returns nothing for a blank query', () => {
    assert.deepEqual(engine('   '), []);
  });
});

describe('suggester', () => {
  const engine = search.basicEngine(ENTRIES);
  const suggest = search.suggester(ENTRIES);

  it('fixes words with two typos when the fix finds posts', () => {
    assert.equal(suggest('mrakdwon', engine), 'markdown');
  });

  it('fixes only the unknown words of a query', () => {
    assert.equal(suggest('static stie', engine), 'static site');
  });

  it('suggests nothing when every word is known or nothing is close', () => {
    assert.equal(suggest('markdown', engine), null);
    assert.equal(suggest('qqqzzzxxx', engine), null);
  });

  it('suggests nothing when the fixed query still finds nothing', () => {
    // "tables" and "coffee" are both known but never in the same post
    assert.equal(suggest('tablse coffee', engine), null);
  });

  it('prefers the more common word on a tie', () => {
    const s = search.suggester([
      { title: 'post', content: 'post post post' },
      { title: 'pest', content: 'pest' },
    ]);
    const e = search.basicEngine([{ url: '/a', title: 'post' }]);
    assert.equal(s('pust', e), 'post');
  });
});
