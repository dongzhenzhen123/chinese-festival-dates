/** Rebuild 2026–2035 regional Chinese-calendar observances from fixed Chinese civil month starts. */
import {readFileSync, writeFileSync} from "node:fs";
import assert from "node:assert/strict";

const rules = [
  ["1-1","spring-festival","Spring Festival"],
  ["1-15","lantern-festival","Lantern Festival"],
  ["5-5","dragon-boat","Dragon Boat Festival"],
  ["7-7","qixi","Qixi Festival"],
  ["8-15","mid-autumn","Mid-Autumn Festival"],
  ["9-9","double-ninth","Double Ninth Festival"]
];
const starts=JSON.parse(readFileSync(new URL("month-starts.json",import.meta.url),"utf8"));
const events=[];
for(const [year,months] of Object.entries(starts)){
  for(const [key,id,name] of rules){
    const [month,day]=key.split("-").map(Number);
    const t=new Date(months[month]+"T12:00:00Z");
    t.setUTCDate(t.getUTCDate()+day-1);
    events.push({id,name,date:t.toISOString().slice(0,10),lunar_year:Number(year),lunar_month:month,lunar_day:day});
  }
}
assert.equal(events.length,60);
assert.equal(new Set(events.map(e=>e.lunar_year+"/"+e.id)).size,60);
for(const event of events)assert.ok(event.lunar_year>=2026 && event.lunar_year<=2035);
for(const [id,date] of [["spring-festival","2026-02-17"],["dragon-boat","2026-06-19"],["mid-autumn","2026-09-25"],["spring-festival","2027-02-06"],["lantern-festival","2027-02-20"],["spring-festival","2030-02-03"],["lantern-festival","2030-02-17"],["spring-festival","2034-02-19"]]){
  assert.ok(events.some(e=>e.id===id && e.date===date),date);
}
const compact = s=>s.replaceAll("-","");
const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Chinese Festival Dates contributors//Lunar observances//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:Chinese lunar festivals"];
for(const event of events){
  const tomorrow=new Date(Date.parse(event.date+"T12:00:00Z")+86400000).toISOString().slice(0,10);
  ics.push("BEGIN:VEVENT","UID:"+event.id+"-"+event.lunar_year+"@chinesefestivalcalendar.com",
    "DTSTAMP:20261210T000000Z","DTSTART;VALUE=DATE:"+compact(event.date),"DTEND;VALUE=DATE:"+compact(tomorrow),
    "SUMMARY:"+event.name,"TRANSP:TRANSPARENT","END:VEVENT");
}
ics.push("END:VCALENDAR");
assert.ok(ics.every(line=>Buffer.byteLength(line,"utf8")<=75));
const files={"festivals.json":JSON.stringify(events,null,2)+"\n","festivals.ics":ics.join("\r\n")+"\r\n"};
for(const [name,content] of Object.entries(files)){
  const url=new URL(name,import.meta.url);
  if(process.argv.includes("--check"))assert.equal(readFileSync(url,"utf8"),content,name);
  else writeFileSync(url,content);
}
console.log(events.length+" festival dates");
