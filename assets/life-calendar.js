(() => {
"use strict";
const records=window.lifeCalendarRecords||{};
const el=id=>document.getElementById(id);
const grid=el("calendar-grid");
const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
const getPart=type=>parts.find(p=>p.type===type).value;
const todayKey=getPart("year")+"-"+getPart("month")+"-"+getPart("day");
const key=(y,m,d)=>[String(y).padStart(4,"0"),String(m+1).padStart(2,"0"),String(d).padStart(2,"0")].join("-");
let selected=todayKey, year=Number(getPart("year")), month=Number(getPart("month"))-1;
const get=day=>records[day]||{};
const meals=day=>Array.isArray(get(day).meals)?get(day).meals:[];
const exercise=day=>Array.isArray(get(day).exercise)?get(day).exercise:[];
function node(tag,cls,content){const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;}
function facts(item,fields){return fields.filter(([field])=>Number.isFinite(item[field])&&item[field]>=0).map(([field,label,unit])=>label+" "+item[field]+unit).join(" · ");}
const nutrition=[["calories","热量"," kcal"],["protein","蛋白质"," g"],["carbs","碳水"," g"],["fat","脂肪"," g"]];
function details(){
 const [y,m,d]=selected.split("-").map(Number), food=meals(selected), active=exercise(selected);
 el("day-title").textContent=y+"年"+m+"月"+d+"日";
 el("day-status").textContent=food.length||active.length?"已记录 "+food.length+" 餐 / "+active.length+" 项运动":"这一天暂无记录";
 const f=el("food-list"), e=el("exercise-list"), summary=el("nutrition-summary");
 f.replaceChildren(); e.replaceChildren(); summary.hidden=true; summary.textContent="";
 if(!food.length)f.append(node("p","empty","暂无饮食记录"));
 food.forEach(item=>{
  const group=node("div","record-group");group.append(node("strong","",item.meal||"饮食"));
  const list=node("ul");(Array.isArray(item.items)?item.items:[]).forEach(entry=>list.append(node("li","",String(entry))));
  if(list.children.length)group.append(list);
  const fact=facts(item,nutrition);if(fact)group.append(node("p","",fact+"（估算）"));
  f.append(group);
 });
 if(food.length){
  const totals=nutrition.map(([field,label,unit])=>{const values=food.filter(x=>Number.isFinite(x[field])&&x[field]>=0);return values.length?label+" "+Math.round(values.reduce((sum,x)=>sum+x[field],0)*10)/10+unit+(values.length<food.length?"（部分记录）":""):null;}).filter(Boolean);
  if(totals.length){summary.textContent="已记录饮食合计（估算）："+totals.join(" · ");summary.hidden=false;}
 }
 if(!active.length)e.append(node("p","empty","暂无锻炼记录"));
 active.forEach(item=>{
  const group=node("div","record-group");group.append(node("strong","",item.activity||"运动"));
  if(item.details)group.append(node("p","",item.details));
  if(Number.isFinite(item.minutes)&&item.minutes>=0)group.append(node("p","","时长 "+item.minutes+" 分钟"));
  e.append(group);
 });
}
function render(){
 el("month-title").textContent=year+" 年 "+(month+1)+" 月";
 grid.replaceChildren();
 const offset=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;
 const count=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 for(let i=0;i<offset;i++){const empty=node("span","calendar-space");empty.setAttribute("aria-hidden","true");grid.append(empty);}
 for(let d=1;d<=count;d++){
  const date=key(year,month,d);
  const button=node("button","day",String(d));button.type="button";button.dataset.date=date;
  const food=meals(date).length, active=exercise(date).length;
  button.setAttribute("aria-label",date+"，"+(food?"有饮食记录":"无饮食记录")+"，"+(active?"有锻炼记录":"无锻炼记录"));
  button.setAttribute("aria-pressed",String(date===selected));
  if(date===todayKey)button.setAttribute("aria-current","date");
  const dots=node("span","dots");dots.setAttribute("aria-hidden","true");
  if(food)dots.append(node("i","dot food-dot"));if(active)dots.append(node("i","dot exercise-dot"));button.append(dots);
  button.addEventListener("click",()=>{selected=date;for(const day of grid.querySelectorAll("button"))day.setAttribute("aria-pressed",String(day.dataset.date===date));details();});
  grid.append(button);
 }
 details();
}
function move(delta){const next=new Date(Date.UTC(year,month+delta,1));year=next.getUTCFullYear();month=next.getUTCMonth();selected=key(year,month,1);render();}
el("previous-month").addEventListener("click",()=>move(-1));
el("next-month").addEventListener("click",()=>move(1));
el("today-button").addEventListener("click",()=>{selected=todayKey;year=Number(getPart("year"));month=Number(getPart("month"))-1;render();});
render();
})();
