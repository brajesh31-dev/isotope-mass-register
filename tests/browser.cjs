const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/isotope-mass-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  const widths=id=>p.locator("#"+id+" rect").evaluateAll(rs=>
    rs.map(r=>Number(r.getAttribute("width"))));
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
  await p.waitForFunction(()=>document.getElementById("rows").children.length===3);
  assert.equal(await read("name"),"Magnesium");
  assert.equal(await read("reference"),"24.305052 u");
  assert.equal(await read("mean"),"24.305052 u");
  assert.equal(await read("derived"),"Mg-26 derived tokens: 1101");
  assert.equal(await value("count-0"),"7899");
  assert.equal(await value("count-1"),"1000");
  assert.equal(await p.locator("#count-0").getAttribute("max"),"9000");
  const start=await widths("applied-bars");
  near(start[0],473.94);near(start[1],60);near(start[2],66.06);
  await p.locator("#count-0").focus();
  await p.keyboard.press("Home");
  assert.equal(await value("count-0"),"0");
  assert.equal(await read("derived"),"Mg-26 derived tokens: 9000");
  assert.equal(await read("draft-mean"),"25.882917 u");
  assert.equal(await read("mean"),"24.305052 u");
  assert.deepEqual(await widths("applied-bars"),start);
  assert.deepEqual(await widths("draft-bars"),[0,60,540]);
  assert.equal(await p.locator("#count-1").getAttribute("max"),"10000");
  await p.locator("#count-1").focus();
  await p.keyboard.press("End");
  assert.equal(await read("derived"),"Mg-26 derived tokens: 0");
  assert.deepEqual(await widths("draft-bars"),[0,600,0]);
  await click("apply");
  assert.equal(await read("mean"),"24.985837 u");
  assert.equal(await read("total"),"10000");
  assert.equal(await read("history"),"1");
  assert.deepEqual(await widths("applied-bars"),[0,600,0]);
  await click("apply");
  assert.equal(await read("history"),"1");
  await click("undo");
  assert.equal(await value("count-0"),"7899");
  assert.deepEqual(await widths("applied-bars"),start);
  await p.locator("#element").selectOption({value:"nitrogen"});
  assert.equal(await read("reference"),"14.006703 u");
  assert.equal(await read("baseline"),"14.006663 u");
  assert.equal(await read("derived"),"N-15 derived tokens: 36");
  assert.equal(await p.locator("#rows tr").count(),2);
  assert.equal(await p.locator("#count-1").count(),0);
  await p.locator("#count-0").focus();
  await p.keyboard.press("End");
  await click("apply");
  assert.equal(await read("mean"),"14.003074 u");
  await click("reset");
  assert.equal(await value("count-0"),"9964");
  assert.equal(await read("history"),"0");
  await p.locator("#element").selectOption({value:"carbon"});
  assert.equal(await read("mean"),"12.010736 u");
  assert.equal(await read("derived"),"C-13 derived tokens: 107");
  const layout=await p.evaluate(()=>{
    const w=innerWidth;
    return {viewport:w,scrollWidth:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll("body *")].filter(el=>{
        const r=el.getBoundingClientRect();
        return !el.closest(".tablewrap")&&(r.right>w+1||r.left<-1);
      }).map(el=>{
        const r=el.getBoundingClientRect();
        return {name:el.tagName,id:el.id,left:r.left,right:r.right,width:r.width};
      }).slice(0,20),
      tableWidth:document.querySelector(".tablewrap").clientWidth,
      tableScroll:document.querySelector(".tablewrap").scrollWidth};
  });
  assert.ok(layout.scrollWidth<=layout.viewport,
    `Overflow at ${width}px / ${motion}: ${JSON.stringify(layout)}`);
  if(width<=390)assert.ok(layout.tableScroll>layout.tableWidth,
    "The full data table remains independently scrollable on narrow screens");
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
