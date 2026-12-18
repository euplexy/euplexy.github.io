import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

test('catalogue expansion contains 60 distinct local product images',()=>{
  const rows=JSON.parse(readFileSync(new URL('../catalogue-expansion.json',import.meta.url),'utf8'));
  assert.equal(rows.length,60);
  assert.equal(new Set(rows.map(r=>r.image)).size,60);
  for(const row of rows){
    const relative=new URL(row.image).pathname.slice(1);
    const file=new URL('../'+relative,import.meta.url);
    assert.ok(existsSync(file),relative);
    const bytes=readFileSync(file);
    if(relative.endsWith('.png'))assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a',relative);
    else {assert.equal(bytes.toString('ascii',0,4),'RIFF',relative);assert.equal(bytes.toString('ascii',8,12),'WEBP',relative)}
    assert.ok(row.name&&row.category&&row.subcategory&&row.price>0);
  }
});
