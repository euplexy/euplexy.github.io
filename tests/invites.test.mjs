import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../referrals.js',import.meta.url),'utf8');
test('only valid invitation links persist across the signup journey',async()=>{
 const values=new Map(),events={};
 const window={EuplexyAccounts:{ready:Promise.resolve(null)},addEventListener:(name,fn)=>events[name]=fn};
 const env={window,URL,document:{getElementById:()=>null},location:{href:'https://euplexy.github.io/?r=abcd123456'},
 sessionStorage:{setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k),removeItem:k=>values.delete(k)},setTimeout:fn=>fn()};
 vm.runInNewContext(source,env);
 assert.equal(window.EuplexyInvites.code(),'abcd123456');
 env.location.href='https://euplexy.github.io/account/?r=bad';
 vm.runInNewContext(source,env);
 assert.equal(window.EuplexyInvites.code(),'abcd123456');
 events['euplexy-auth-change']({detail:{id:1}});
 assert.equal(window.EuplexyInvites.code(),undefined);
});
