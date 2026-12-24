const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const m=html.match(/<script id="logic">([\s\S]*?)<\/script>/);
assert(m,'logic script found');
assert(!/<script[^>]+src=|<link[^>]+href=["']https?:/i.test(html),'no external scripts or styles');
const Logic=new Function(m[1]+';return Logic;')();
let n=0; const t=(name,fn)=>{fn();n++;console.log('ok -',name)};

t('slugify',()=>assert.strictEqual(Logic.slugify('My Cool Project!'),'my-cool-project'));
t('bullet list strips existing dashes',()=>assert.strictEqual(Logic.bulletList('- a\nb'),' - a'.trim()+'\n- b'));
t('numbered list renumbers',()=>assert.strictEqual(Logic.numberedList('3. a\nb'),'1. a\n2. b'));
t('badges use repo',()=>{const b=Logic.badgeMarkdown(['stars','status'],'me/proj');assert(b.includes('github/stars/me/proj'));assert(b.includes('status-active'))});
t('unknown badge ignored',()=>assert.strictEqual(Logic.badgeMarkdown(['nope'],'a/b'),''));
t('readme structure order',()=>{const md=Logic.buildReadme(Logic.SAMPLE);
 assert(md.startsWith('# Widget Forge'));assert(md.indexOf('## Problem')<md.indexOf('## Result'));
 assert(md.indexOf('## Result')<md.indexOf('## Try it'));assert(md.includes('- Live preview'))});
t('disabled section omitted',()=>{const md=Logic.buildReadme({...Logic.SAMPLE,sections:{roadmap:false}});assert(!md.includes('## Roadmap'))});
t('empty fields omitted',()=>{const md=Logic.buildReadme({title:'X'});assert(md.includes('# X'));assert(!md.includes('## Problem'))});
t('roadmap checkboxes',()=>assert(Logic.buildReadme(Logic.SAMPLE).includes('- [ ] More widget templates')));
t('render markdown headings and lists',()=>{const h=Logic.renderMarkdown('# T\n\n- a\n- b\n\n1. one');assert(h.includes('<h2>T</h2>'));assert(h.includes('<li>a</li>'));assert(h.includes('<ol>'))});
t('render escapes html',()=>assert(!Logic.renderMarkdown('<script>alert(1)</'+'script>').includes('<script>')));
t('render bold and code',()=>{const h=Logic.renderMarkdown('**bold** and `code`');assert(h.includes('<strong>bold</strong>'));assert(h.includes('<code>code</code>'))});
t('stats',()=>{const s=Logic.stats(Logic.buildReadme(Logic.SAMPLE));assert(s.words>40&&s.sections>=6)});

console.log(`\n${n} tests passed for readme-steroid`);
