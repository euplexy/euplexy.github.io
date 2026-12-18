import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx={window:{}};
vm.runInNewContext(readFileSync(new URL('../visual-description.js',import.meta.url),'utf8'),ctx);
const {parse,serialize}=ctx.window.EuplexyVisualDescription;
test('preserves headings, paragraphs and bullet lists',()=>{
 const text='## Overview\n\nA phone.\n\n## Features\n\n- Camera\n- Storage';
 assert.equal(serialize(parse(text)),text);
});
test('supports plain existing descriptions',()=>{
 assert.equal(serialize(parse('A simple description.')),'A simple description.');
});
