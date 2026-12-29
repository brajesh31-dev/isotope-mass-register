import test from "node:test";
import assert from "node:assert/strict";
import {ELEMENTS,reference,baseline,composition,register} from "../site/model.mjs";

const masses={
  carbon:[1200000000000n,1300335483507n],
  nitrogen:[1400307400443n,1500010889888n],
  magnesium:[2398504169700n,2498583697600n,2598259296800n]
};

test("complete two-isotope integer domains and 100-token ternary lattice",()=>{
  let tested=0,segments=0;
  function check(id,controls) {
    const result=composition(id,controls);
    const expected=[...controls,10000-controls.reduce((a,b)=>a+b,0)];
    const numerator=expected.reduce((n,c,i)=>n+BigInt(c)*masses[id][i],0n);
    const oracle=Number(numerator)/1e15;
    assert.ok(Math.abs(result.mean-oracle)<1e-10);
    assert.deepEqual(result.counts,expected);
    let offset=0;
    for(const s of result.segments) {
      assert.ok(Math.abs(s.x-.06*offset)<1e-9);
      assert.ok(Math.abs(s.width-.06*expected[s.i])<1e-9);
      offset+=expected[s.i];
      segments++;
    }
    assert.equal(offset,10000);
    tested++;
  }
  for(const id of ["carbon","nitrogen"]) {
    for(let i=0;i<=10000;i++)check(id,[i]);
  }
  for(let a=0;a<=10000;a+=100) {
    for(let b=0;b<=10000-a;b+=100)check("magnesium",[a,b]);
  }
  for(const e of ELEMENTS)check(e.id,baseline(e.id).slice(0,-1));
  assert.equal(tested,25156);
  assert.equal(segments,55464);
});

test("verified deterministic baseline and representative distinction",()=>{
  assert.deepEqual(baseline("carbon"),[9893,107]);
  assert.deepEqual(baseline("nitrogen"),[9964,36]);
  assert.deepEqual(baseline("magnesium"),[7899,1000,1101]);
  assert.ok(Math.abs(reference("carbon")-12.010735896735248)<1e-12);
  assert.ok(Math.abs(reference("nitrogen")-14.006703211445798)<1e-12);
  assert.ok(Math.abs(reference("magnesium")-24.3050516198371)<1e-12);
  assert.ok(Math.abs(composition("nitrogen",[9964]).mean-14.006663330050019)<1e-12);
  assert.throws(()=>composition("magnesium",[9999,9999]));
  assert.throws(()=>composition("carbon",[0.5]));
});

test("bounded draft controls and conserved transaction history",()=>{
  const r=register();
  r.set(0,10000);
  assert.deepEqual(r.state.draft,[9000,1000]);
  assert.deepEqual(r.state.applied,[7899,1000]);
  r.set(0,0);
  r.set(1,10000);
  assert.ok(r.apply());
  assert.deepEqual(r.state.applied,[0,10000]);
  assert.equal(r.apply(),false);
  assert.ok(r.undo());
  assert.deepEqual(r.state.applied,[7899,1000]);
  for(let i=0;i<40;i++){r.set(0,i);r.apply();}
  assert.equal(r.state.history,32);
  r.select("nitrogen");
  assert.deepEqual(r.state.applied,[9964]);
  assert.equal(r.state.history,0);
  r.set(0,0);
  r.reset();
  assert.deepEqual(r.state.draft,[9964]);
  assert.throws(()=>r.set(0,-1));
});
