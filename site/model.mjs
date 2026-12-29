export const TOTAL=10000;
export const WIDTH=600;
const entries=[
  ["carbon","Carbon","C","[12.0096, 12.0116]",[
    ["12","12.0000000","(00)",98930,"0.9893(8)","[0.9884, 0.9904]"],
    ["13","13.00335483507","(23)",1070,"0.0107(8)","[0.0096, 0.0116]"]
  ]],
  ["nitrogen","Nitrogen","N","[14.00643, 14.00728]",[
    ["14","14.00307400443","(20)",99636,"0.99636(20)","[0.99578, 0.99663]"],
    ["15","15.00010889888","(64)",364,"0.00364(20)","[0.00337, 0.00422]"]
  ]],
  ["magnesium","Magnesium","Mg","[24.304, 24.307]",[
    ["24","23.985041697","(14)",78990,"0.7899(4)","[0.7888, 0.7905]"],
    ["25","24.985836976","(50)",10000,"0.1000(1)","[0.09988, 0.10034]"],
    ["26","25.982592968","(31)",11010,"0.1101(3)","[0.1096, 0.1109]"]
  ]]
];
export const ELEMENTS=Object.freeze(entries.map(([id,name,symbol,interval,rows])=>
  Object.freeze({id,name,symbol,interval,isotopes:Object.freeze(rows.map(
    ([number,massLabel,uncertainty,parts,composition,range])=>
      Object.freeze({number,massLabel,uncertainty,mass:Number(massLabel),
        parts,composition,range})
  ))})));

export function element(id) {
  const e=ELEMENTS.find(e=>e.id===id);
  if (!e) throw new RangeError("Unknown element");
  return e;
}

export function reference(id) {
  const e=element(id);
  if (e.isotopes.reduce((n,r)=>n+r.parts,0)!==100000) throw new Error("Composition");
  return e.isotopes.reduce((n,r)=>n+r.mass*r.parts/100000,0);
}

export function baseline(id) {
  const e=element(id);
  const counts=e.isotopes.map(r=>Math.floor(r.parts/10));
  const ranked=e.isotopes.map((r,i)=>({i,remainder:r.parts%10}))
    .sort((a,b)=>b.remainder-a.remainder||a.i-b.i);
  const remaining=TOTAL-counts.reduce((a,b)=>a+b,0);
  for(let i=0;i<remaining;i++) counts[ranked[i].i]++;
  return counts;
}

export function composition(id, controls) {
  const e=element(id);
  if (!Array.isArray(controls)||controls.length!==e.isotopes.length-1||
      controls.some(n=>!Number.isInteger(n)||n<0||n>TOTAL)) {
    throw new RangeError("Invalid count controls");
  }
  const last=TOTAL-controls.reduce((a,b)=>a+b,0);
  if(last<0) throw new RangeError("Counts exceed total");
  const counts=[...controls,last];
  const mean=counts.reduce((n,c,i)=>n+c*e.isotopes[i].mass/TOTAL,0);
  let offset=0;
  const segments=counts.map((count,i)=>{
    const seg={i,count,x:WIDTH*offset/TOTAL,width:WIDTH*count/TOTAL};
    offset+=count;
    return seg;
  });
  return {counts,mean,segments};
}

export function register(initial="magnesium") {
  let id=initial, applied=[], draft=[], history=[];
  function open(next) {
    element(next);
    id=next;
    applied=baseline(id).slice(0,-1);
    draft=[...applied];
    history=[];
  }
  open(id);
  return Object.freeze({
    get state(){return {id,applied:[...applied],draft:[...draft],history:history.length};},
    select(next){open(next);},
    set(i,value) {
      if(!Number.isInteger(i)||i<0||i>=draft.length||
        !Number.isInteger(value)||value<0||value>TOTAL) throw new RangeError("Invalid count");
      const other=draft.reduce((n,c,k)=>n+(k===i?0:c),0);
      draft[i]=Math.min(value,TOTAL-other);
    },
    apply() {
      if(applied.every((v,i)=>v===draft[i])) return false;
      history.push([...applied]);
      if(history.length>32) history.shift();
      applied=[...draft];
      return true;
    },
    undo() {
      if(!history.length) return false;
      applied=history.pop();
      draft=[...applied];
      return true;
    },
    reset(){open(id);}
  });
}
