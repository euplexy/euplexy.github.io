import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../product-description.js',import.meta.url),'utf8');
const context={window:{}};
vm.runInNewContext(source,context);
const render=context.window.EuplexyDescription.render;

test('renders headings, paragraphs and bullet lists',()=>{
  assert.equal(render('## Overview\nA product.\n\n## Features\n- First\n- Second'),
    '<h4>Overview</h4><p>A product.</p><h4>Features</h4><ul><li>First</li><li>Second</li></ul>');
});
test('escapes all user content',()=>{
  const html=render('## <img>\n<script>alert(1)</script>\n\n- "quoted" & text');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;img&gt;'));
  assert.ok(html.includes('&quot;quoted&quot; &amp; text'));
});
test('keeps plain descriptions readable',()=>{
  assert.equal(render('Everyday casual sneakers.'),'<p>Everyday casual sneakers.</p>');
  assert.equal(render(''),'');
});
