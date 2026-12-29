import {TOTAL,ELEMENTS,element,reference,baseline,composition,register} from "./model.mjs";

const $=id=>document.getElementById(id);
const state=register();
const ns="http://www.w3.org/2000/svg";
const colors=["#367e78","#c77a3c","#6a75a3"];
const fmt=n=>n.toFixed(6)+" u";

function draw(id,segments) {
  const g=$(id);
  g.replaceChildren();
  for(const seg of segments) {
    const r=document.createElementNS(ns,"rect");
    r.dataset.iso=String(seg.i);
    r.setAttribute("x",String(10+seg.x));
    r.setAttribute("width",String(seg.width));
    r.setAttribute("y","8");
    r.setAttribute("height","44");
    r.setAttribute("fill",colors[seg.i]);
    g.append(r);
  }
}

for(const e of ELEMENTS) {
  const o=document.createElement("option");
  o.value=e.id;
  o.textContent=e.name;
  $("element").append(o);
}

function controls() {
  const e=element(state.state.id);
  $("controls").replaceChildren();
  for(let i=0;i<e.isotopes.length-1;i++) {
    const label=document.createElement("label");
    label.htmlFor="count-"+i;
    label.textContent=e.symbol+"-"+e.isotopes[i].number+" tokens";
    const output=document.createElement("output");
    output.id="out-"+i;
    label.append(output);
    const slider=document.createElement("input");
    slider.type="range";
    slider.id="count-"+i;
    slider.min="0";
    slider.step="1";
    slider.addEventListener("input",()=>{
      state.set(i,Number(slider.value));
      render("Draft changed; apply to commit.");
    });
    $("controls").append(label,slider);
  }
}

function render(msg) {
  const s=state.state,e=element(s.id);
  const base=composition(s.id,baseline(s.id).slice(0,-1));
  const applied=composition(s.id,s.applied);
  const draft=composition(s.id,s.draft);
  for(let i=0;i<s.draft.length;i++) {
    const other=s.draft.reduce((n,c,k)=>n+(k===i?0:c),0);
    const input=$("count-"+i);
    input.max=String(TOTAL-other);
    input.value=String(s.draft[i]);
    $("out-"+i).textContent=String(s.draft[i]);
  }
  const last=e.isotopes.length-1;
  $("derived").textContent=e.symbol+"-"+e.isotopes[last].number+
    " derived tokens: "+draft.counts[last];
  draw("base-bars",base.segments);
  draw("applied-bars",applied.segments);
  draw("draft-bars",draft.segments);
  $("rows").replaceChildren();
  for(const [i,r] of e.isotopes.entries()) {
    const tr=document.createElement("tr");
    tr.dataset.iso=String(i);
    const th=document.createElement("th");
    th.scope="row";
    th.textContent=e.symbol+"-"+r.number;
    th.style.borderLeftColor=colors[i];
    tr.append(th);
    const values=[r.massLabel+r.uncertainty,r.composition,
      base.counts[i],applied.counts[i],draft.counts[i]];
    for(const value of values) {
      const td=document.createElement("td");
      td.textContent=String(value);
      tr.append(td);
    }
    $("rows").append(tr);
  }
  $("name").textContent=e.name;
  $("reference").textContent=fmt(reference(s.id));
  $("baseline").textContent=fmt(base.mean);
  $("mean").textContent=fmt(applied.mean);
  $("draft-mean").textContent=fmt(draft.mean);
  $("total").textContent=String(applied.counts.reduce((a,b)=>a+b,0));
  $("history").textContent=String(s.history);
  $("undo").disabled=s.history===0;
  $("interval").textContent="CIAAW 2024 standard atomic weight interval: "+
    e.interval+". Isotopic composition ranges: "+
    e.isotopes.map(r=>e.symbol+"-"+r.number+" "+r.range).join(" · ")+".";
  $("status").textContent=msg;
}

$("element").value=state.state.id;
$("element").addEventListener("change",()=>{
  state.select($("element").value);
  controls();
  render("Element opened at counted baseline.");
});
$("apply").addEventListener("click",()=>{
  render(state.apply()?"Counts applied.":"No change.");
});
$("undo").addEventListener("click",()=>{
  state.undo();
  render("Previous applied counts restored.");
});
$("reset").addEventListener("click",()=>{
  state.reset();
  render("Element baseline restored.");
});
controls();
render("Opening representative count.");
