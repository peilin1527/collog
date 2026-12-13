import { supabase } from "./supabase";
import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";

type IconName =
  | "home"
  | "check"
  | "calendar"
  | "note"
  | "plus"
  | "arrow"
  | "clock"
  | "users"
  | "link"
  | "bell"
  | "chat"
  | "sparkles"
  | "mail"
  | "phone"
  | "lock"
  | "logout"
  | "close";

function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    home: <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    calendar: (
      <>
        <path d="M6 3v3M18 3v3M4 9h16" />
        <rect x="3" y="5" width="18" height="16" rx="2" />
      </>
    ),
    note: (
      <>
        <path d="M6 4h12a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="m9 18 6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    users: (
      <>
        <path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 20v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    link: (
      <>
        <path d="M10 13a5 5 0 0 0 7.07.07l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15" />
        <path d="M14 11a5 5 0 0 0-7.07-.07l-2 2A5 5 0 0 0 12 20l1.15-1.15" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    chat: (
      <>
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3v-7a4 4 0 0 1-1-2.65V7a4 4 0 0 1 4-4h11a4 4 0 0 1 4 4v8Z" />
        <path d="M7 9h10M7 13h6" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 1.2 3.3L16.5 7.5l-3.3 1.2L12 12l-1.2-3.3-3.3-1.2 3.3-1.2L12 3Z" />
        <path d="m18.5 13 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2ZM5 14l.9 2.6 2.6.9-2.6.9L5 21l-.9-2.6-2.6-.9 2.6-.9L5 14Z" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    phone: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="3" />
        <path d="M10 5h4M11 18h2" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
      </>
    ),
    logout: (
      <>
        <path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
        <path d="m14 8 4 4-4 4M9 12h9" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

type Task = {
  id: number;
  title: string;
  project: string;
  date: string;
  done: boolean;
  urgent: boolean;
  deadline?: string;
  reminderHours?: number;
  reminderText?: string;
  assigneeIds?: string[];
};

type Meeting = {
  id: number;
  project: string;
  title: string;
  topic: string;
  voteBy: string;
  participants: string[];
  options: { id: number; label: string; votes: number; start?: string }[];
  meetUrl?: string;
  availability?: { dates: string[]; start: number; end: number; ballots: Record<string,string[]> };
};

function sampleAvailability(ids:string[]): NonNullable<Meeting["availability"]> {
  const dates=["2026-12-18","2026-12-19","2026-12-20","2026-12-21"];
  const ranges=[[ [18,22],[13,17],[19,22],[20,25] ],[[19,23],[15,19],[18,21],[21,24]],[[17,21],[12,16],[19,21],[22,25]],[[19,22],[16,20],[19,20.5],[18,23]]];
  const ballots:Record<string,string[]>={};
  ids.slice(0,4).forEach((id,p)=>{ballots[id]=dates.flatMap((date,d)=>{const [a,b]=ranges[p][d];return Array.from({length:(b-a)*2},(_,i)=>{const n=a*60+i*30;return date+"T"+String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");});});});
  return {dates,start:10,end:25,ballots};
}

function AvailabilityGrid({meeting,members,onSave}:{meeting:Meeting;members:{id:string;name:string}[];onSave:(id:string,slots:string[])=>void}) {
  const data=meeting.availability!;
  const people=members.filter(m=>meeting.participants.includes(m.id));
  const [person,setPerson]=useState(people[0]?.id||"");
  const [tab,setTab]=useState<"mine"|"shared">("shared");
  const [draft,setDraft]=useState<string[]|null>(null);
  const drag=useRef<{day:number;row:number;add:boolean;base:string[]}|null>(null);
  const selected=draft??data.ballots[person]??[];
  const rows=Array.from({length:(data.end-data.start)*2},(_,i)=>data.start*60+i*30);
  const key=(day:number,row:number)=>data.dates[day]+"T"+String(Math.floor(rows[row]/60)).padStart(2,"0")+":"+String(rows[row]%60).padStart(2,"0");
  const clock=(n:number)=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  const voters=(k:string)=>people.filter(p=>(data.ballots[p.id]||[]).includes(k)).map(p=>p.id).sort();
  const peak=Math.max(0,...data.dates.flatMap((_,d)=>rows.map((_,i)=>voters(key(d,i)).length)));
  const best:{date:string;start:number;end:number;ids:string[]}[]=[];
  data.dates.forEach((date,d)=>rows.forEach((minute,i)=>{
    const ids=voters(key(d,i)); if(!peak||ids.length!==peak)return;
    const last=best[best.length-1];
    if(last&&last.date===date&&last.end===minute&&last.ids.join()===ids.join())last.end+=30;
    else best.push({date,start:minute,end:minute+30,ids});
  }));
  function paint(day:number,row:number){
    const a=drag.current;if(!a)return;
    const next=new Set(a.base);
    for(let d=Math.min(a.day,day);d<=Math.max(a.day,day);d++)for(let i=Math.min(a.row,row);i<=Math.max(a.row,row);i++){const k=key(d,i);if(a.add)next.add(k);else next.delete(k);}
    setDraft([...next]);
  }
  return <div className="space-y-4">
    <p className="text-xs text-slate">本機展示：切換模擬成員填寫各自的時間，並儲存。尚未支援跨帳號同步。</p>
    <div className="rounded-xl bg-mint/35 p-3 text-sm"><strong>最多共同時間：{peak?peak+" / "+people.length+" 人":"尚無可用時間"}</strong><p className="text-xs text-slate">已填寫 {people.filter(p=>Object.prototype.hasOwnProperty.call(data.ballots,p.id)).length} 人</p>{best.slice(0,3).map(b=><div key={b.date+b.start} className="mt-2">{b.date} {clock(b.start)}–{clock(b.end)}<p className="text-xs">{people.filter(p=>b.ids.includes(p.id)).map(p=>p.name).join("、")}</p><a className="text-xs font-bold text-teal" target="_blank" rel="noopener noreferrer" href={calendarUrl(meeting.title,meeting.topic, [b.start,b.end].map(n=>{const dt=new Date(b.date+"T00:00:00");dt.setMinutes(n);return dt.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");}).join("/"))}>加入 Google 日曆（候選）</a></div>)}{best.length>3&&<details className="mt-2"><summary className="cursor-pointer font-bold">其他 {best.length-3} 個並列時段</summary>{best.slice(3).map(b=><p key={b.date+b.start} className="mt-1">{b.date} {clock(b.start)}–{clock(b.end)}・{people.filter(p=>b.ids.includes(p.id)).map(p=>p.name).join("、")}</p>)}</details>}</div>
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1">
      <button type="button" onClick={()=>setTab("mine")} className={"rounded-lg p-2 text-sm font-bold "+(tab==="mine"?"bg-white text-teal shadow-sm":"text-slate")}>我的時間</button>
      <button type="button" onClick={()=>setTab("shared")} className={"rounded-lg p-2 text-sm font-bold "+(tab==="shared"?"bg-white text-teal shadow-sm":"text-slate")}>共同時間</button>
    </div>
    <div className="grid gap-4">
    <section className={"min-w-0 space-y-2 "+(tab==="mine"?"block":"hidden")}>
    <h3 className="font-extrabold">我的時間</h3>
    <label className="block text-sm font-bold">填寫成員 <select className="ml-2 rounded-lg border p-2" value={person} onChange={e=>{setPerson(e.target.value);setDraft(null);}}>{people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <p className="text-xs text-slate">拖曳框選可用時間；從已選格開始拖曳可取消。手機也可逐格點選。24:00 為隔日 00:00，25:00 為隔日 01:00。</p>
    <div className="overflow-x-auto">
      <div className="grid select-none gap-px" style={{gridTemplateColumns:"48px repeat("+data.dates.length+", minmax(40px,1fr))",touchAction:"none"}} onPointerMove={e=>{if(!drag.current)return;const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-slot]");if(cell)paint(Number(cell.getAttribute("data-day")),Number(cell.getAttribute("data-row")));}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
        <span/>{data.dates.map(d=><span key={d} className="text-center text-xs font-bold">{d.slice(5)}</span>)}
        {rows.map((minute,i)=><div key={minute} className="contents"><span className="text-xs text-slate">{minute%60===0?clock(minute):""}</span>{data.dates.map((date,d)=>{const k=key(d,i);return <button key={date} type="button" data-slot="1" data-day={d} data-row={i} aria-label={k} aria-pressed={selected.includes(k)} className={"h-6 xl:h-4 border border-teal/10 "+(selected.includes(k)?"bg-teal":"bg-canvas")} onPointerDown={e=>{if(!person)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);drag.current={day:d,row:i,add:!selected.includes(k),base:selected};paint(d,i);}} onClick={e=>{if(e.detail===0&&person)setDraft(selected.includes(k)?selected.filter(v=>v!==k):[...selected,k]);}}/>;})}</div>)}
      </div>
    </div>
    <button type="button" disabled={!person} onClick={()=>{onSave(person,selected);setDraft(null);}} className="rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white">儲存可用時間</button>
    </section>
    <section className={"min-w-0 space-y-2 "+(tab==="shared"?"block":"hidden")}>
    <h3 className="font-extrabold">共同時間熱圖</h3>
    <div className="overflow-x-auto"><div className="grid gap-px" style={{gridTemplateColumns:"48px repeat("+data.dates.length+", minmax(54px,1fr))"}}>
      <span/>{data.dates.map(d=><span key={d} className="text-center text-xs font-bold">{d.slice(5)}</span>)}
      {rows.map((minute,i)=><div key={minute} className="contents"><span className="text-xs text-slate">{minute%60===0?clock(minute):""}</span>{data.dates.map((date,d)=>{const n=voters(key(d,i)).length;return <div key={date} className="h-6 xl:h-4 text-center text-[10px] leading-6 xl:leading-4" style={{backgroundColor:"rgba(16,120,85,"+(n?0.15+0.75*n/Math.max(1,people.length):0.04)+")",color:n/Math.max(1,people.length)>.65?"white":"#183b30"}}>{n}</div>;})}</div>)}
    </div></div>

    </section>
    </div>
  </div>;
}

type ProjectResource = { id: number; projectId: number; title: string; url: string };
function googleLink(raw: string, meetOnly = false) {
  try { const u = new URL(raw.trim()); return u.protocol === "https:" && (meetOnly ? u.hostname === "meet.google.com" : ["drive.google.com","docs.google.com","slides.google.com","sheets.google.com","forms.google.com"].includes(u.hostname)) ? u.href : null; } catch { return null; }
}
function calendarUrl(title: string, details: string, dates?: string) {
  const q = new URLSearchParams({action:"TEMPLATE", text:title, details});
  if (dates) q.set("dates", dates);
  return "https://calendar.google.com/calendar/render?" + q.toString();
}
function taskCalendar(task: Task) {
  let date = task.deadline;
  if (!date && /^(今天|明天)$/.test(task.date)) {
    const d = new Date(); if (task.date === "明天") d.setDate(d.getDate()+1);
    date = [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  }
  let dates: string | undefined;
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const d = new Date(date+"T00:00:00Z"); d.setUTCDate(d.getUTCDate()+1);
    dates = date.replace(/-/g,"")+"/"+d.toISOString().slice(0,10).replace(/-/g,"");
  }
  return calendarUrl(task.title, "Collog｜"+task.project+"｜截止："+task.date, dates);
}
function meetingCalendar(meeting: Meeting, option: Meeting["options"][number]) {
  let dates: string | undefined;
  if (option.start) {
    const d = new Date(option.start);
    if (!Number.isNaN(d.getTime())) {
      const fmt = (v: Date) => v.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
      dates = fmt(d)+"/"+fmt(new Date(d.getTime()+3600000));
    }
  }
  return calendarUrl("候選會議："+meeting.title, meeting.project+"｜"+option.label+"\n"+meeting.topic+"\n"+(meeting.meetUrl||"")+"\n請確認正式時間；預設一小時。",dates);
}
type ChatMessage = {
  id: number;
  project: string;
  authorId: string;
  text: string;
  time: string;
  groupId?: string;
};


function summarizeDiscussion(messages: ChatMessage[], nameOf: (id:string)=>string) {
  const groups = [
    {title:"進度與分工", pattern:/完成|負責|我來|我做|整理|製作|進度|交付|處理|分工|準備|修改|測試/},
    {title:"時程與會議", pattern:/開會|會議|時間|截止|期限|週[一二三四五六日末]|星期|明天|今天|\d{1,2}\/\d{1,2}|\d{1,2}點/},
    {title:"方案與決議", pattern:/建議|決定|確認|方案|先不|不要|改成|採用|同意|可以考慮|就這樣/},
    {title:"問題與待確認", pattern:/[？?]|是否|能不能|怎麼|卡住|問題|還沒|不確定|需要確認/},
    {title:"其他討論", pattern:/./}
  ];
  const buckets: {text:string; names:Set<string>; norm:string; count:number; followups:string[]; last:number}[][] = groups.map(()=>[]);
  const normalize = (v:string)=>v.toLowerCase().replace(/[\s\p{P}\p{S}]/gu,"");
  const similar = (a:string,b:string) => {
    if(a===b) return true;
    if(Math.min(a.length,b.length)<6) return false;
    if((a.includes(b)||b.includes(a)) && Math.min(a.length,b.length)/Math.max(a.length,b.length)>=0.85) return true;
    return false;
  };
  let ignored=0;
  let anchor: (typeof buckets)[number][number] | undefined;
  for(const [index,m] of messages.entries()) {
    const clauses=m.text.split(/[\n。！？!?；;]+/).map(x=>x.trim()).filter(Boolean);
    for(let clause of clauses) {
      const original=clause;
      const speaker=nameOf(m.authorId);
      const compact=clause.replace(/[\s，,、]/g,"");
      const claim=/^(?:好|可以|沒問題|那)?(?:那)?我(?:就|也)?(?:來|負責|會|可以)?(?:處理|做|完成|接手|負責|幫忙|來)(?:吧|好了|就好|啦)?$/;
      const timing=/^(?:好|可以|那|就|預計|改成|改到|延到|提前到|希望|最晚|截止)?(?:那就|就|在)?(?:這|下|本)?(?:星期[一二三四五六日天]|週[一二三四五六日末]|禮拜[一二三四五六日天]|今天|明天|後天|\d{1,2}[\/月]\d{1,2}日?)(?:上午|下午|晚上|早上|中午)?(?:\d{1,2}(?:[:：]\d{2}|點(?:半)?))?(?:之前|以前|前|完成|交|吧|好了|可以|就好)?$/;
      const agreement=/^(?:我也可以|我也同意|同意|沒問題|可以|就這樣|好那就這樣)$/;
      const rejection=/^(?:我)?(?:不行|不同意|沒辦法|不可以|不方便|沒空)$/;
      const related=anchor && index-anchor.last<=3 && index>anchor.last;
      if(related && anchor && (claim.test(compact)||timing.test(compact)||agreement.test(compact)||rejection.test(compact))) {
        const detail=claim.test(compact)?"認領回覆："+speaker+"（"+original+"）":timing.test(compact)?"時間提議："+original+"（"+speaker+"）":rejection.test(compact)?"異議："+speaker+"（"+original+"）":"同意／可行回覆："+speaker+"（"+original+"）";
        if(!anchor.followups.includes(detail)) anchor.followups.push(detail);
        // Do not extend the context window indefinitely through short replies.
        continue;
      }
      if(claim.test(compact)||timing.test(compact)||rejection.test(compact)||agreement.test(compact)) {
        if(!agreement.test(compact)) {
          buckets[3].push({text:original+"（指涉待確認）",norm:normalize(original),names:new Set([speaker]),count:1,followups:[],last:index});
          anchor=undefined;
        }
        continue;
      }
      if(/^(?:哈+|呵+|嗯+|喔+|哦+|好+|好的|收到|ok|okay|謝謝|感謝|讚|了解|同意|沒問題|可以|對|是的|笑死|晚安|早安)[\s~～！!。👍😂🤣]*$/i.test(clause) || !/[\p{L}\p{N}]/u.test(clause)) {ignored++;continue;}
      clause=clause.replace(/^(?:好[的啦]?|嗯+|喔+|那|對了|我覺得)[，,、\s]+/,"").replace(/^(?:那我|我就|我)(?:來|負責|會|可以)/,"").replace(/(?:好了|吧|啦|喔|哦)$/,"").trim();
      if(!clause) continue;
      const norm=normalize(clause);
      if(!norm) continue;
      const idx=groups.findIndex(g=>g.pattern.test(original));
      const bucket=buckets[Math.max(0,idx)];
      const existing=bucket.find(e=>similar(e.norm,norm));
      if(existing) {existing.names.add(nameOf(m.authorId));existing.count++; existing.last=index; anchor=existing; continue;}
      const entry={text:clause,norm,names:new Set([nameOf(m.authorId)]),count:1,followups:[] as string[],last:index};
      bucket.push(entry);
      anchor=entry;
    }
  }
  const total=buckets.reduce((n,b)=>n+b.length,0);
  if(!total) return "目前沒有足夠的實質討論可整理。請先在聊天室討論專案內容。";
  const lines=["近期討論重點（規則式整理）","分析 "+messages.length+" 則訊息，整理出 "+total+" 項不同內容。"];
  for(let i=0;i<groups.length;i++) {
    if(!buckets[i].length) continue;
    lines.push("",groups[i].title);
    for(const e of buckets[i].slice(0,5)) {
      lines.push("・"+e.text+"（"+Array.from(e.names).join("、")+"）");
      for(const detail of e.followups) lines.push("　↳ "+detail+"［可能相關］");
    }
    if(buckets[i].length>5) lines.push("另有 "+(buckets[i].length-5)+" 項相關內容，請查看原始討論。");
  }
  lines.push("","已略過簡短回覆與閒聊，合併近似內容。簡短回覆依前三則訊息推測關聯，請確認指涉、分工與時間；並非已確認決議。");
  return lines.join("\n");
}

type Subgroup = { id: string; project: string; name: string; memberIds: string[] };
type ChatRoom = { id: string; project: string; name: string; memberIds: string[] };

const initialTasks: Task[] = [
  { id: 1, title: "完成使用者訪談問題", project: "資管專題", date: "12/3", deadline: "2026-12-03", done: false, urgent: true },
  { id: 2, title: "整理競品分析簡報", project: "行銷管理", date: "12/4", deadline: "2026-12-04", done: false, urgent: false },
  { id: 3, title: "確認期末報告架構", project: "服務設計", date: "12/18", deadline: "2026-12-18", done: false, urgent: false },
  { id: 4, title: "建立問卷初稿", project: "資管專題", date: "12/16", deadline: "2026-12-16", done: true, urgent: false },
];

const navItems: { label: string; icon: IconName }[] = [
  { label: "總覽", icon: "home" },
  { label: "我的任務", icon: "check" },
  { label: "會議", icon: "calendar" },
  { label: "行事曆", icon: "calendar" },
  { label: "討論紀錄", icon: "note" },
  { label: "聊天室", icon: "chat" },
];

const tourSteps = [
  {
    target: "project-progress",
    eyebrow: "歡迎來到 Collog",
    title: "一次掌握所有專案",
    description: "每張卡片都會顯示完成率、待辦與下一場會議。點進卡片還能查看每位組員的子任務進度。",
  },
  {
    target: "create-project",
    eyebrow: "多專案協作",
    title: "從這裡建立新專案",
    description: "不同課程可以分開管理。建立完成後，Collog 會產生邀請連結，供展示使用；目前尚未支援跨帳號加入。",
  },
  {
    target: "nav-我的任務",
    eyebrow: "任務與期限",
    title: "集中管理你的待辦",
    description: "查看跨專案任務、設定 DDL 提醒，完成任務時直接打勾，進度就會同步更新。",
  },
  {
    target: "nav-會議",
    eyebrow: "不用再來回喬時間",
    title: "發起會議時段票選",
    description: "一次提出多個候選時間，組員可以複選有空時段，快速找到大家都方便的時間。",
  },
  {
    target: "nav-討論紀錄",
    eyebrow: "重要資訊不遺漏",
    title: "保存討論與決議",
    description: "把會議重點、結論與待確認事項整理成共享備忘，也能標記重要決議。",
  },
  {
    target: "nav-聊天室",
    eyebrow: "即時協作",
    title: "聊天，也可以請 AI 幫忙",
    description: "在聊天室輸入 /ai，就能快速整理討論重點、列出待辦，或找出已確認的決議。",
  },
] as const;

const initialProjects = [
  {
    id: 1,
    name: "資管專題",
    title: "學生協作平台服務設計",
    deadline: "距離成果發表還有 28 天",
    dot: "bg-mint",
    members: 4,
  },
  {
    id: 2,
    name: "行銷管理",
    title: "校園品牌行銷企劃",
    deadline: "12 月 26 日截止",
    dot: "bg-coral",
    members: 5,
  },
  {
    id: 3,
    name: "服務設計",
    title: "圖書館服務體驗優化",
    deadline: "1 月 8 日截止",
    dot: "bg-lilac",
    members: 4,
  },
];

const teamMembers = [
  { id: "yl", name: "怡伶", initials: "YL", color: "bg-coral" },
  { id: "jc", name: "家誠", initials: "JC", color: "bg-lilac" },
  { id: "wh", name: "文皓", initials: "WH", color: "bg-sky" },
  { id: "sy", name: "思妤", initials: "SY", color: "bg-mint" },
];

const memberSubtasks = [
  {
    memberId: "yl",
    tasks: [
      { title: "確認訪談題綱", done: true },
      { title: "建立受訪者招募表單", done: true },
      { title: "安排第一輪訪談", done: false },
    ],
  },
  {
    memberId: "jc",
    tasks: [
      { title: "完成競品資料蒐集", done: true },
      { title: "整理功能比較表", done: true },
      { title: "補充分析結論", done: true },
      { title: "製作分析頁面", done: false },
    ],
  },
  {
    memberId: "wh",
    tasks: [
      { title: "設計使用者問卷", done: true },
      { title: "補上協作工具追問", done: false },
      { title: "執行問卷預測", done: false },
    ],
  },
  {
    memberId: "sy",
    tasks: [
      { title: "建立簡報視覺規範", done: true },
      { title: "繪製使用者流程", done: false },
      { title: "整理發表素材", done: false },
    ],
  },
];

function Avatar({ initials, color }: { initials: string; color: string }) {
  return (
    <span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${color}`}>
      {initials}
    </span>
  );
}

function FirstUseTour({
  step,
  onBack,
  onNext,
  onClose,
}: {
  step: number;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const current = tourSteps[step];

  useEffect(() => {
    let frame = 0;
    const getTarget = () =>
      Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${current.target}"]`)).find(
        (element) => {
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        },
      );
    const updatePosition = () => {
      const target = getTarget();
      if (target) setTargetRect(target.getBoundingClientRect());
    };
    const target = getTarget();
    target?.scrollIntoView({ block: "center", inline: "nearest" });
    frame = window.requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [current.target]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  if (!targetRect) return null;

  const gap = 8;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const left = Math.max(0, targetRect.left - gap);
  const top = Math.max(0, targetRect.top - gap);
  const right = Math.min(viewportWidth, targetRect.right + gap);
  const bottom = Math.min(viewportHeight, targetRect.bottom + gap);
  // Keep the tutorial entirely outside the highlighted rectangle.
  const margin = 12;
  const spacing = 14;
  const regions = [
    { x: margin, y: bottom + spacing, w: viewportWidth - 2 * margin, h: viewportHeight - bottom - spacing - margin },
    { x: margin, y: margin, w: viewportWidth - 2 * margin, h: top - spacing - margin },
    { x: right + spacing, y: margin, w: viewportWidth - right - spacing - margin, h: viewportHeight - 2 * margin },
    { x: margin, y: margin, w: left - spacing - margin, h: viewportHeight - 2 * margin },
  ];
  const available = regions.filter((region) => region.w > 0 && region.h > 0);
  const score = (region: typeof regions[number]) =>
    Math.min(region.w, 336) * Math.min(region.h, 300) * (region.w >= 240 ? 1 : 0.25);
  const region = available.sort((a, b) => score(b) - score(a))[0];
  if (!region) return null;
  const tooltipWidth = Math.min(336, region.w);
  const tooltipLeft = Math.max(region.x, Math.min(
    region.x + region.w - tooltipWidth,
    targetRect.left + targetRect.width / 2 - tooltipWidth / 2,
  ));
  const tooltipTop = region.y;

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Collog 功能導覽">
      <div className="absolute left-0 right-0 top-0 bg-ink/72 backdrop-blur-[1px]" style={{ height: top }} />
      <div className="absolute bottom-0 left-0 right-0 bg-ink/72 backdrop-blur-[1px]" style={{ top: bottom }} />
      <div className="absolute left-0 bg-ink/72 backdrop-blur-[1px]" style={{ top, width: left, height: bottom - top }} />
      <div className="absolute right-0 bg-ink/72 backdrop-blur-[1px]" style={{ top, left: right, height: bottom - top }} />
      <div
        className="pointer-events-none fixed rounded-2xl ring-4 ring-mint shadow-[0_0_0_2px_rgba(255,255,255,0.85),0_0_28px_rgba(221,214,254,0.9)]"
        style={{ left, top, width: right - left, height: bottom - top }}
      />

      <div
        className="fixed rounded-3xl border border-white/60 bg-white p-5 text-ink shadow-2xl sm:p-6"
        style={{ left: tooltipLeft, top: tooltipTop, width: tooltipWidth, maxHeight: region.h, overflowY: "auto", overflowWrap: "anywhere" }}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-mint text-teal">
            <Icon name="sparkles" className="size-5" />
          </span>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full bg-canvas text-slate transition hover:text-ink"
            aria-label="略過功能導覽"
          >
            <Icon name="close" className="size-3.5" />
          </button>
        </div>
        <p className="text-[11px] font-extrabold tracking-[0.18em] text-teal">{current.eyebrow}</p>
        <h2 className="mt-1 text-xl font-black tracking-tight">{current.title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate">{current.description}</p>
        <div className="mt-5 flex items-center justify-between border-t border-ink/8 pt-4">
          <div className="flex items-center gap-1.5" aria-label={`第 ${step + 1} 步，共 ${tourSteps.length} 步`}>
            {tourSteps.map((item, index) => (
              <span
                key={item.target}
                className={`h-1.5 rounded-full transition-all ${
                  index === step ? "w-5 bg-teal" : "w-1.5 bg-ink/15"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button type="button" onClick={onBack} className="px-2 py-2 text-xs font-bold text-slate hover:text-ink">
                上一步
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className="rounded-xl bg-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-ink-soft"
            >
              {step === tourSteps.length - 1 ? "開始使用" : "下一步"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthScreen({ onComplete, onGuest }: { onComplete: () => void; onGuest: (name: string, id: string) => void }) {
  const [guestName, setGuestName] = useState("");
  const [guestId, setGuestId] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [method, setMethod] = useState<"options" | "email" | "phone">("options");
  const [phoneStep, setPhoneStep] = useState<"number" | "code">("number");
  const [loading, setLoading] = useState(false);

  const [notice, setNotice] = useState("");
  async function completeDemo(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!event || !supabase) { setNotice("帳號服務尚未設定。"); return; }
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    setLoading(true); setNotice("");
    try {
      const result = mode === "signup"
        ? await supabase.auth.signUp({ email, password, options: { data: { name: String(form.get("name") || "") }, emailRedirectTo: window.location.origin } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (result.data.session) onComplete();
      else { setNotice("請至信箱完成驗證，再回來登入。"); setMode("login"); }
    } catch (error) { setNotice(error instanceof Error ? error.message : "登入失敗，請再試一次。"); }
    finally { setLoading(false); }
  }
  function submitPhone(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setNotice("手機登入尚未開放。"); }

  const isSignup = mode === "signup";

  return (
    <main className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(25rem,0.92fr)_minmax(34rem,1.08fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col xl:p-16">
        <div className="absolute -left-24 top-24 size-72 rounded-full border-[58px] border-mint/10" />
        <div className="absolute -right-20 bottom-24 size-80 rounded-full bg-coral/10 blur-2xl" />
        <div className="relative z-10 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-mint text-ink">
            <span className="size-4 rounded-full border-[5px] border-current" />
          </span>
          <span className="text-2xl font-black tracking-tight">Collog</span>
        </div>

        <div className="relative z-10 my-auto max-w-xl py-16">
          <p className="mb-5 text-xs font-extrabold tracking-[0.22em] text-mint/65">STUDY BETTER, TOGETHER</p>
          <h1 className="text-5xl font-black leading-[1.15] tracking-tight xl:text-6xl">
            讓每一次分組，
            <br />
            都更有進度。
          </h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-white/55">
            從任務分配、會議票選到討論整理，把小組合作需要的工具，集中在同一個地方。
          </p>

          <div className="mt-12 grid max-w-lg grid-cols-2 gap-4">
            <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur">
              <span className="grid size-10 place-items-center rounded-2xl bg-coral text-ink">
                <Icon name="check" className="size-5" />
              </span>
              <p className="mt-6 text-3xl font-black">78%</p>
              <p className="mt-1 text-xs font-semibold text-white/45">本週專案完成率</p>
            </div>
            <div className="mt-8 rounded-3xl bg-mint p-5 text-ink shadow-2xl shadow-black/20">
              <div className="flex items-center justify-between">
                <Icon name="calendar" className="size-5 text-teal" />
                <span className="rounded-full bg-white/60 px-2 py-1 text-[10px] font-black text-teal">3 人有空</span>
              </div>
              <p className="mt-6 text-sm font-extrabold">專題進度會議</p>
              <p className="mt-1 text-xs font-semibold text-ink/50">週三 19:30</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/30">專為大學生小組協作打造</p>
      </section>

      <section className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-10 lg:px-12">
          <div className="flex items-center gap-2.5 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-ink text-mint">
              <span className="size-3.5 rounded-full border-4 border-current" />
            </span>
            <span className="text-xl font-black tracking-tight">Collog</span>
          </div>
          <div className="ml-auto flex items-center gap-2 text-xs font-semibold text-slate">
            <span>{isSignup ? "已經有帳號？" : "還沒有帳號？"}</span>
            <button
              type="button"
              onClick={() => {
                setMode(isSignup ? "login" : "signup");
                setMethod("options");
                setPhoneStep("number");
              }}
              className="rounded-xl border border-ink/10 bg-white px-3.5 py-2 font-extrabold text-ink transition hover:border-teal/35"
            >
              {isSignup ? "登入" : "免費註冊"}
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-coral-light px-3 py-1.5 text-[11px] font-bold text-coral-dark">
              <span className="size-1.5 rounded-full bg-coral-dark" />
              Email 帳號登入
            </div>

            {method !== "options" && (
              <button
                type="button"
                onClick={() => {
                  setMethod("options");
                  setPhoneStep("number");
                }}
                className="mb-6 flex items-center gap-2 text-xs font-extrabold text-slate transition hover:text-ink"
              >
                <Icon name="arrow" className="size-3.5 rotate-180" />
                返回所有登入方式
              </button>
            )}

            <p className="text-sm font-extrabold text-teal">{isSignup ? "建立你的協作空間" : "歡迎回來"}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              {method === "phone" && phoneStep === "code"
                ? "輸入驗證碼"
                : isSignup
                  ? "開始使用 Collog"
                  : "登入 Collog"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate">
              {method === "phone" && phoneStep === "code"
                ? "已將 6 位數驗證碼傳送到你的手機。展示模式下輸入任意 6 位數即可繼續。"
                : isSignup
                  ? "建立帳號後，即可使用本機工作空間。"
                  : "繼續處理你的任務、會議與小組討論。"}
            </p>

            {notice && <p role="status" className="mt-4 text-sm text-teal">{notice}</p>}
            {method === "options" && (
              <div className="mt-8 space-y-3">
                <form className="space-y-3 rounded-2xl border border-teal/20 bg-white p-4" onSubmit={(e) => { e.preventDefault(); if (guestName.trim() && guestId.trim()) onGuest(guestName.trim(), guestId.trim()); }}>
                  <p className="font-extrabold">快速體驗（免驗證）</p>
                  <p className="text-xs text-slate">僅限此裝置的展示資料，可使用虛構姓名與學號。</p>
                  <label className="block text-xs font-bold">姓名<input required maxLength={40} value={guestName} onChange={e => setGuestName(e.target.value)} className="mt-1 w-full rounded-xl border border-ink/15 p-3" /></label>
                  <label className="block text-xs font-bold">學號<input required maxLength={40} value={guestId} onChange={e => setGuestId(e.target.value)} className="mt-1 w-full rounded-xl border border-ink/15 p-3" /></label>
                  <button className="w-full rounded-xl bg-ink p-3 text-sm font-bold text-white" type="submit">開始使用 Collog</button>
                </form>
                
                <button
                  type="button"
                  onClick={() => setMethod("email")}
                  className="group flex w-full items-center rounded-2xl border border-ink/12 bg-white px-4 py-3.5 text-sm font-extrabold shadow-sm transition hover:-translate-y-0.5 hover:border-teal/35 hover:shadow-lg"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-mint/65 text-teal">
                    <Icon name="mail" className="size-4" />
                  </span>
                  <span className="flex-1 text-center">使用 Email {isSignup ? "註冊" : "登入"}</span>
                  <Icon name="arrow" className="size-4 text-slate transition group-hover:translate-x-0.5" />
                </button>
                

                <div className="flex items-center gap-3 py-2">
                  <span className="h-px flex-1 bg-ink/10" />
                  <span className="text-[11px] font-bold text-slate">選擇適合你的登入方式</span>
                  <span className="h-px flex-1 bg-ink/10" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    ["lock", "本機儲存"],
                    ["users", "協作展示"],
                    ["sparkles", "摘要展示"],
                  ].map(([icon, label]) => (
                    <div key={label} className="rounded-2xl bg-white/65 px-2 py-3">
                      <Icon name={icon as IconName} className="mx-auto size-4 text-teal" />
                      <p className="mt-1.5 text-[10px] font-bold text-slate">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {method === "email" && (
              <form onSubmit={completeDemo} className="mt-8 space-y-4">
                {isSignup && (
                  <label className="block">
                    <span className="mb-2 block text-xs font-extrabold">你的名字</span>
                    <input
                      required
                      autoFocus
                      name="name"
                      autoComplete="name"
                      placeholder="例如：林怡伶"
                      className="w-full rounded-2xl border border-ink/12 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate/55 focus:border-teal focus:ring-4 focus:ring-mint/40"
                    />
                  </label>
                )}
                <label className="block">
                  <span className="mb-2 block text-xs font-extrabold">Email</span>
                  <input
                    required
                    name="email"
                    type="email"
                    autoFocus={!isSignup}
                    autoComplete="email"
                    placeholder="name@university.edu.tw"
                    className="w-full rounded-2xl border border-ink/12 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate/55 focus:border-teal focus:ring-4 focus:ring-mint/40"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 flex items-center justify-between text-xs font-extrabold">
                    密碼
                    {!isSignup && <button type="button" disabled className="font-bold text-slate">忘記密碼（尚未開放）</button>}
                  </span>
                  <input
                    required
                    name="password"
                    type="password"
                    minLength={8}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    placeholder={isSignup ? "至少 8 個字元" : "輸入你的密碼"}
                    className="w-full rounded-2xl border border-ink/12 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate/55 focus:border-teal focus:ring-4 focus:ring-mint/40"
                  />
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-4 text-sm font-extrabold text-white shadow-xl shadow-ink/15 transition hover:-translate-y-0.5 hover:bg-ink-soft disabled:opacity-60"
                >
                  {loading ? "正在處理⋯" : isSignup ? "建立帳號" : "登入"}
                  {!loading && <Icon name="arrow" className="size-4" />}
                </button>
              </form>
            )}

            {method === "phone" && (
              <form onSubmit={submitPhone} className="mt-8 space-y-4">
                {phoneStep === "number" ? (
                  <label className="block">
                    <span className="mb-2 block text-xs font-extrabold">手機號碼</span>
                    <div className="flex overflow-hidden rounded-2xl border border-ink/12 bg-white focus-within:border-teal focus-within:ring-4 focus-within:ring-mint/40">
                      <span className="flex items-center border-r border-ink/10 px-4 text-sm font-bold text-slate">+886</span>
                      <input
                        required
                        autoFocus
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        pattern="[0-9]{9,10}"
                        placeholder="912 345 678"
                        className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm outline-none placeholder:text-slate/55"
                      />
                    </div>
                    <span className="mt-2 block text-[11px] leading-5 text-slate">請輸入 9–10 位數字，系統會傳送一次性驗證碼。</span>
                  </label>
                ) : (
                  <label className="block">
                    <span className="mb-2 block text-xs font-extrabold">6 位數驗證碼</span>
                    <input
                      required
                      autoFocus
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      placeholder="000000"
                      className="w-full rounded-2xl border border-ink/12 bg-white px-4 py-4 text-center text-2xl font-black tracking-[0.45em] outline-none transition placeholder:text-slate/30 focus:border-teal focus:ring-4 focus:ring-mint/40"
                    />
                    <button type="button" className="mt-3 text-xs font-extrabold text-teal hover:underline">重新傳送驗證碼</button>
                  </label>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-4 text-sm font-extrabold text-white shadow-xl shadow-ink/15 transition hover:-translate-y-0.5 hover:bg-ink-soft disabled:opacity-60"
                >
                  {loading ? "正在驗證⋯" : phoneStep === "number" ? "傳送驗證碼" : isSignup ? "驗證並建立帳號" : "驗證並登入"}
                  {!loading && <Icon name="arrow" className="size-4" />}
                </button>
              </form>
            )}

            <p className="mt-8 text-center text-[11px] leading-5 text-slate">
              繼續即代表你同意 Collog 的
              <button type="button" className="mx-1 font-bold text-ink hover:underline">服務條款</button>
              與
              <button type="button" className="ml-1 font-bold text-ink hover:underline">隱私權政策</button>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

// Persist demo workspace data on this browser. No credentials are stored.
function useStoredState<T>(scope: string, key: string, initial: T) {
  const storageKey = `collog-workspace-v2:${scope}:${key}`;
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw === null) return initial;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved) && Array.isArray(initial)) {
        if (key === "tasks") return saved.map(t => {
          const sample = initialTasks.find(x => x.id === t.id && x.title === t.title && x.project === t.project);
          return sample && !t.deadline ? {...t, deadline:sample.deadline, date:sample.date} : t;
        }) as T;
        if (key === "meetings") return saved.map(m => {
          const sample = (initial as Meeting[]).find(x => x.id === m.id && x.title === m.title && x.project === m.project);
          return sample && Array.isArray(m.options) ? {...m, ...(sample.availability && !m.availability ? {availability:sample.availability, voteBy:sample.voteBy} : {}), options:m.options.map((o: Meeting["options"][number]) => {
            const match = sample.options.find(x => x.id === o.id);
            return match && !o.start ? {...o, start:match.start, label:match.label} : o;
          })} : m;
        }) as T;
      }
      return saved as T;
    } catch { return initial; }
  });
  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify(value)); }
    catch { console.warn(`Unable to save ${storageKey}`); }
  }, [storageKey, value]);
  return [value, setValue] as const;
}


function WorkspaceCalendar({ tasks, meetings, projects }: { tasks: Task[]; meetings: Meeting[]; projects: typeof initialProjects }) {
  const dateKey = (d: Date) => [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  const today = dateKey(new Date());
  const [month,setMonth] = useState(() => new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const [day,setDay] = useState(today);
  const [project,setProject] = useState("all");
  const [showDone,setShowDone] = useState(true);
  const events: {id:string; day:string; title:string; project:string; kind:string; url:string; done?:boolean; detail:string}[] = [];
  const undated: {id:string; title:string; project:string; detail:string; url:string}[] = [];
  for(const t of tasks) {
    if ((!showDone && t.done) || (project !== "all" && t.project !== project)) continue;
    if(t.deadline && /^\d{4}-\d{2}-\d{2}$/.test(t.deadline)) events.push({id:"t"+t.id,day:t.deadline,title:t.title,project:t.project,kind:"任務截止",url:taskCalendar(t),done:t.done,detail:t.date});
    else undated.push({id:"t"+t.id,title:t.title,project:t.project,detail:t.date,url:taskCalendar(t)});
  }
  for(const m of meetings) {
    if(project !== "all" && m.project !== project) continue;
    for(const o of m.options) {
      if(o.start && !Number.isNaN(new Date(o.start).getTime())) events.push({id:"m"+m.id+"-"+o.id,day:dateKey(new Date(o.start)),title:m.title,project:m.project,kind:"候選會議",url:meetingCalendar(m,o),detail:o.label});
      else undated.push({id:"m"+m.id+"-"+o.id,title:m.title,project:m.project,detail:o.label+"（候選會議）",url:meetingCalendar(m,o)});
    }
  }
  const offset = (month.getDay()+6)%7;
  const count = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const move = (n:number) => { const d=new Date(month.getFullYear(),month.getMonth()+n,1); setMonth(d); setDay(dateKey(d)); };
  const color = (name:string) => projects.find(p=>p.name===name)?.dot || "bg-teal";
  const selected = events.filter(e=>e.day===day);
  return <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-8 lg:px-12">
    <div><h1 className="text-3xl font-extrabold">個人行事曆</h1><p className="mt-2 text-sm text-slate">集中查看跨專案任務與候選會議，避免時程衝突。</p></div>
    <section className="rounded-3xl border border-ink/8 bg-white p-3 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button aria-label="上個月" onClick={()=>move(-1)} className="rounded-lg border border-ink/10 px-3 py-2">‹</button>
          <h2 className="text-lg font-extrabold">{month.getFullYear()} 年 {month.getMonth()+1} 月</h2>
          <button aria-label="下個月" onClick={()=>move(1)} className="rounded-lg border border-ink/10 px-3 py-2">›</button>
          <button onClick={()=>{setMonth(new Date(new Date().getFullYear(),new Date().getMonth(),1));setDay(today);}} className="rounded-lg bg-mint/40 px-3 py-2 text-xs font-bold">今天</button>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs"><select aria-label="篩選專案" value={project} onChange={e=>setProject(e.target.value)} className="rounded-lg border border-ink/10 p-2"><option value="all">所有專案</option>{projects.map(p=><option key={p.id} value={p.name}>{p.name}</option>)}</select><label className="flex items-center gap-1"><input type="checkbox" checked={showDone} onChange={e=>setShowDone(e.target.checked)}/>顯示已完成</label></div>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {["一","二","三","四","五","六","日"].map(d=><div key={d} className="py-2 text-center text-xs font-bold text-slate">{d}</div>)}
        {Array.from({length:offset},(_,i)=><div key={"blank"+i}/>)}
        {Array.from({length:count},(_,i)=>{const key=dateKey(new Date(month.getFullYear(),month.getMonth(),i+1));const items=events.filter(e=>e.day===key);return <button key={key} aria-label={key+"，"+items.length+" 個事項"} onClick={()=>setDay(key)} className={"min-w-0 min-h-14 rounded-xl border p-1 text-left sm:min-h-24 sm:p-2 "+(day===key?"border-teal bg-mint/35":"border-ink/8 hover:bg-canvas")}><span className={"text-xs font-bold "+(key===today?"text-teal underline":"")}>{i+1}</span><div className="mt-1 flex flex-wrap gap-1 sm:hidden">{items.slice(0,4).map(e=><span key={e.id} className={"size-2 rounded-full "+color(e.project)}/>)}{items.length>4&&<span className="text-[9px]">+{items.length-4}</span>}</div><div className="mt-1 hidden space-y-1 sm:block">{items.slice(0,2).map(e=><div key={e.id} className="flex items-center gap-1 rounded bg-canvas px-1 py-0.5 text-[10px]"><span className={"size-2 shrink-0 rounded-full "+color(e.project)}/><span className="truncate">{e.title}</span></div>)}{items.length>2&&<span className="text-[10px] text-slate">+{items.length-2} 項</span>}</div></button>;})}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">{projects.map(p=><span key={p.id} className="flex items-center gap-1 text-xs text-slate"><span className={"size-2.5 rounded-full "+p.dot}/>{p.name}</span>)}</div>
    </section>
    <section className="rounded-3xl border border-ink/8 bg-white p-5"><h2 className="mb-3 text-lg font-extrabold">{day}・當日事項</h2>{selected.length===0&&<p className="text-sm text-slate">當日沒有已設定日期的事項。</p>}{selected.map(e=><div key={e.id} className="mb-2 flex flex-wrap items-center gap-3 rounded-xl bg-canvas p-3"><span className={"size-3 rounded-full "+color(e.project)}/><div className="min-w-0 flex-1"><p className={"break-words text-sm font-bold "+(e.done?"line-through":"")}>{e.title}</p><p className="text-xs text-slate">{e.project}・{e.kind}・{e.detail}</p></div><a href={e.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-teal">加入 Google 日曆</a></div>)}</section>
    {undated.length>0&&<section className="rounded-3xl border border-ink/8 bg-white p-5"><h2 className="text-base font-extrabold">待確認完整日期</h2><p className="mb-3 text-xs text-slate">舊範例資料缺少完整日期，不自動推測年份或日期。</p>{undated.map(e=><div key={e.id} className="border-t border-ink/8 py-2 text-sm">{e.title} <span className="text-xs text-slate">・{e.project}・{e.detail}</span></div>)}</section>}
    <p className="text-xs text-slate">候選會議尚未正式確認；此行事曆只顯示本機資料，不會讀取 Google 日曆。</p>
  </div>;
}

type WorkspaceIdentity = { key: string; name: string; guest: boolean };
function readGuest(): WorkspaceIdentity | null {
  try { const v = JSON.parse(localStorage.getItem("collog-guest") || "null"); return v && typeof v.key === "string" && v.key.startsWith("guest:") && typeof v.name === "string" ? { ...v, guest: true } : null; } catch { return null; }
}
export default function App() {
  const [guest, setGuest] = useState<WorkspaceIdentity | null>(readGuest);
  const [account, setAccount] = useState<WorkspaceIdentity | null>(null);
  const [ready, setReady] = useState(!supabase);
  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setAccount(u ? { key: "account:" + u.id, name: String(u.user_metadata?.name || u.email || "使用者"), guest: false } : null);
      setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);
  if (!ready) return <main className="p-8">正在確認登入狀態⋯</main>;
  const identity = account || guest;
  if (!identity) return <AuthScreen onComplete={() => {}} onGuest={(name, id) => {
    const v = { key: "guest:" + id.toUpperCase(), name, guest: true };
    try { localStorage.setItem("collog-guest", JSON.stringify(v)); } catch {}
    setGuest(v);
  }} />;
  return <Workspace key={identity.key} identity={identity} onLogout={async () => {
    if (account && supabase) { const { error } = await supabase.auth.signOut(); if (error) { window.alert(error.message); return; } }
    try { localStorage.removeItem("collog-guest"); } catch {}
    setGuest(null);
  }} />;
}
function Workspace({ identity, onLogout }: { identity: WorkspaceIdentity; onLogout: () => Promise<void> }) {
  const workspaceMembers = teamMembers.map(member => member.id === "yl" ? { ...member, name: identity.name, initials: identity.name.slice(0, 2) } : member);
  const [activeNav, setActiveNav] = useState("總覽");
  const [tourStep, setTourStep] = useState<number | null>(null);
  const isAuthenticated = true;
  const tourKey = "collog-first-use-tour:" + identity.key;
  const [taskProjectViewId, setTaskProjectViewId] = useState<number | null>(null);
  const [chatProjectViewId, setChatProjectViewId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"全部" | "待完成" | "已完成">("全部");
  const [tasks, setTasks] = useStoredState(identity.key, "tasks", initialTasks);
  const [celebration, setCelebration] = useState<{ title: string; message: string } | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskAssigneeIds, setTaskAssigneeIds] = useState<string[]>(["yl"]);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [meetingMode,setMeetingMode]=useState<"grid"|"fixed">("grid");
  const [candidateCount,setCandidateCount]=useState(3);
  const [meetingProjectId, setMeetingProjectId] = useState(1);
  const [meetingFilterIds, setMeetingFilterIds] = useState<number[]>([]);
  const [meetingFilterOpen, setMeetingFilterOpen] = useState(false);
  const [meetingParticipantIds, setMeetingParticipantIds] = useState(workspaceMembers.map((member) => member.id));
  const [focusedMeetingId, setFocusedMeetingId] = useState<number | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showProjectProgress, setShowProjectProgress] = useState(false);
  const [showProjectSettings, setShowProjectSettings] = useState(false);
  const [showDeleteProjectConfirm, setShowDeleteProjectConfirm] = useState(false);
  const [deleteProjectText, setDeleteProjectText] = useState("");
  const [showSubgroupModal, setShowSubgroupModal] = useState(false);
  const [showChatRoomModal, setShowChatRoomModal] = useState(false);
  const [chatRoomName, setChatRoomName] = useState("");
  const [chatRoomMembers, setChatRoomMembers] = useState<string[]>([]);
  const [subgroupName, setSubgroupName] = useState("");
  const [subgroupDraftMembers, setSubgroupDraftMembers] = useState<string[]>([]);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [remindedTaskIds, setRemindedTaskIds] = useStoredState<number[]>(identity.key, "remindedTaskIds", []);
  const [projects, setProjects] = useStoredState(identity.key, "projects", initialProjects);
  const [resources, setResources] = useStoredState<ProjectResource[]>(identity.key, "googleResources", []);
  const [selectedProjectId, setSelectedProjectId] = useStoredState(identity.key, "selectedProjectId", 1);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [importantNote, setImportantNote] = useState(false);
  const [noteAudience, setNoteAudience] = useState("all");
  const [chatDraft, setChatDraft] = useState("");
  const [chatAudienceId, setChatAudienceId] = useState("all");
  const [aiThinking, setAiThinking] = useState(false);
  const [messages, setMessages] = useStoredState<ChatMessage[]>(identity.key, "messages", [
    {
      id: 1,
      project: "資管專題",
      authorId: "jc",
      text: "我把訪談問題初稿放到共用文件了，大家有空可以先看一下。",
      time: "19:18",
    },
    {
      id: 2,
      project: "資管專題",
      authorId: "wh",
      text: "收到，我晚點會補上關於現有協作工具的追問。",
      time: "19:24",
    },
    {
      id: 3,
      project: "資管專題",
      authorId: "yl",
      text: "謝謝！明天開會前完成留言就可以了。",
      time: "19:31",
    },
  ]);
  const [subgroups, setSubgroups] = useStoredState<Subgroup[]>(identity.key, "subgroups", [
    { id: "research", project: "資管專題", name: "使用者研究小組", memberIds: ["yl", "jc", "wh"] },
  ]);
  const [chatRooms, setChatRooms] = useStoredState<ChatRoom[]>(identity.key, "chatRooms", []);
  const [meetingVotes, setMeetingVotes] = useStoredState<Record<number, number[] | number>>(identity.key, "meetingVotes", {});
  const [meetings, setMeetings] = useStoredState<Meeting[]>(identity.key, "meetings", [
    {
      id: 1,
      project: "資管專題",
      title: "專題進度會議",
      topic: "確認訪談招募進度、問卷初稿，以及下週工作分配。",
      voteBy: "範例會議・模擬票選資料",
      participants: workspaceMembers.map((member) => member.id),
      availability: sampleAvailability(workspaceMembers.map(member=>member.id)),
      options: [
        { id: 11, label: "12/18（五）19:30", start: "2026-12-18T19:30", votes: 3 },
        { id: 12, label: "12/19（六）20:00", start: "2026-12-19T20:00", votes: 2 },
        { id: 13, label: "12/20（日）18:30", start: "2026-12-20T18:30", votes: 1 },
      ],
    },
  ]);
  const [notes, setNotes] = useStoredState(identity.key, "notes", [
    {
      id: 1,
      title: "專題進度會議",
      content: "第一輪訪談以 5 位有分組經驗的大學生為主，下週三前完成招募。",
      author: identity.name,
      time: "昨天 21:42",
      important: true,
      project: "資管專題",
      audienceId: "all",
    },
    {
      id: 2,
      title: "使用者訪談準備",
      content: "訪談時間控制在 30 分鐘內，問題以目前的分組習慣、遇到的困難和工具切換經驗為主。",
      author: "家誠",
      time: "12 月 12 日",
      important: false,
      project: "資管專題",
      audienceId: "all",
    },
  ]);

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (task.assigneeIds && !task.assigneeIds.includes("yl")) return false;
        if (filter === "待完成") return !task.done;
        if (filter === "已完成") return task.done;
        return true;
      }),
    [filter, tasks],
  );

  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? projects[0];
  const taskViewProject = projects.find((project) => project.id === taskProjectViewId);
  const taskViewTasks = taskViewProject
    ? tasks.filter(
        (task) =>
          task.project === taskViewProject.name &&
          (!task.assigneeIds || task.assigneeIds.includes("yl")),
      )
    : [];
  const projectNotes = notes.filter((note) => note.project === selectedProject.name);
  const meetingFilterProjects = projects.filter((project) => meetingFilterIds.includes(project.id));
  const visibleMeetings =
    meetingFilterIds.length === 0
      ? meetings
      : meetings.filter((meeting) =>
          meetingFilterProjects.some((project) => project.name === meeting.project),
        );
  const projectSubgroups = subgroups.filter((group) => group.project === selectedProject.name);
  const projectChatRooms = [
    ...projectSubgroups,
    ...chatRooms.filter((room) => room.project === selectedProject.name),
  ];
  const activeChatRoom = projectChatRooms.find((room) => room.id === chatAudienceId);
  const activeChatMembers = activeChatRoom
    ? workspaceMembers.filter((member) => activeChatRoom.memberIds.includes(member.id))
    : workspaceMembers;
  const meetingProject = projects.find((project) => project.id === meetingProjectId) ?? selectedProject;
  const meetingProjectSubgroups = subgroups.filter((group) => group.project === meetingProject.name);
  const projectMessages = messages.filter(
    (message) =>
      message.project === selectedProject.name &&
      (chatAudienceId === "all" ? !message.groupId || message.groupId === "all" : message.groupId === chatAudienceId),
  );
  const activeReminders = tasks.filter((task) => remindedTaskIds.includes(task.id) && !task.done);
  const allMemberSubtasks = memberSubtasks.flatMap((member) => member.tasks);
  const completedMemberSubtasks = allMemberSubtasks.filter((task) => task.done).length;
  const teamProgress = Math.round((completedMemberSubtasks / allMemberSubtasks.length) * 100);
  const inviteLink =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/?invite=collog-p${selectedProject.id}-${selectedProject.name.length}`;

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(tourKey)) setTourStep(0);
    } catch {
      setTourStep(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const timers = tasks
      .filter((task) => !task.done && task.deadline && task.reminderHours)
      .map((task) => {
        const reminderAt =
          new Date(`${task.deadline}T23:59:00`).getTime() - Number(task.reminderHours) * 60 * 60 * 1000;
        const delay = Math.max(0, reminderAt - Date.now());
        if (delay > 2_147_000_000) return undefined;
        return window.setTimeout(() => {
          setRemindedTaskIds((current) => (current.includes(task.id) ? current : [...current, task.id]));
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(`任務即將到期：${task.title}`, {
              body: `${task.project}・截止日 ${task.date}，任務尚未完成。`,
            });
          }
        }, delay);
      });

    return () => timers.forEach((timer) => timer !== undefined && window.clearTimeout(timer));
  }, [tasks]);

  useEffect(() => {
    if (activeNav !== "會議" || !focusedMeetingId) return;
    const frame = window.requestAnimationFrame(() => {
      document.querySelector(`#meeting-${focusedMeetingId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeNav, focusedMeetingId]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    const deadline = String(form.get("deadline") || "");
    const reminderAmount = Number(form.get("reminderAmount")) || 0;
    const reminderUnit = String(form.get("reminderUnit") || "hour");
    const unitHours: Record<string, number> = { hour: 1, day: 24, week: 168 };
    const unitLabels: Record<string, string> = { hour: "小時", day: "天", week: "週" };
    const reminderHours = reminderAmount * unitHours[reminderUnit];
    if (!title || !deadline || !taskAssigneeIds.length) return;
    const date = new Intl.DateTimeFormat("zh-TW", { month: "numeric", day: "numeric" }).format(
      new Date(`${deadline}T00:00:00`),
    );
    setTasks((current) => [
      {
        id: Date.now(),
        title,
        project: String(form.get("project")),
        date,
        deadline,
        reminderHours,
        reminderText: reminderAmount ? `${reminderAmount} ${unitLabels[reminderUnit]}前` : undefined,
        assigneeIds: taskAssigneeIds,
        done: false,
        urgent: false,
      },
      ...current,
    ]);
    if (reminderHours && "Notification" in window && Notification.permission === "default") {
      void Notification.requestPermission();
    }
    setTaskAssigneeIds(["yl"]);
    setShowTaskModal(false);
  }

  function toggleTask(taskId: number) {
    const task = tasks.find((item) => item.id === taskId);
    setTasks((current) =>
      current.map((item) => (item.id === taskId ? { ...item, done: !item.done } : item)),
    );
    if (task && !task.done) {
      const messages = [
        "完成得很漂亮，繼續保持這個節奏。",
        "又往前推進了一步，你的努力正在累積。",
        "辛苦了，這項任務已經穩穩完成。",
      ];
      setCelebration({
        title: `「${task.title}」已完成`,
        message: messages[task.id % messages.length],
      });
      window.setTimeout(() => setCelebration(null), 3200);
    }
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!noteDraft.trim()) return;
    setNotes((current) => [
      {
        id: Date.now(),
        title: noteTitle.trim() || "未命名討論",
        content: noteDraft.trim(),
        author: identity.name,
        time: "剛剛",
        important: importantNote,
        project: selectedProject.name,
        audienceId: noteAudience,
      },
      ...current,
    ]);
    setNoteTitle("");
    setNoteDraft("");
    setImportantNote(false);
    setNoteAudience("all");
  }

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    if (!name) return;
    const id = Date.now();
    const colors = ["bg-mint", "bg-coral", "bg-lilac", "bg-sky"];
    const newProject = {
      id,
      name,
      title: String(form.get("title") || "").trim() || `${name}小組專案`,
      deadline: "尚未設定截止日期",
      dot: colors[projects.length % colors.length],
      members: 1,
    };
    setProjects((current) => [...current, newProject]);
    setSelectedProjectId(id);
    setActiveNav("總覽");
    setShowProjectModal(false);
    setShowInviteModal(true);
  }

  async function copyInviteLink() {
    await navigator.clipboard.writeText(inviteLink);
    setInviteCopied(true);
    window.setTimeout(() => setInviteCopied(false), 2000);
  }

  async function shareInviteLink() {
    if (navigator.share) {
      await navigator.share({
        title: `加入 ${selectedProject.name}`,
        text: `加入我的 Collog 專案「${selectedProject.name}」，一起安排會議與完成任務。`,
        url: inviteLink,
      });
    } else {
      await copyInviteLink();
    }
  }

  function createMeeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    const slots=[...new Set(Array.from({length:candidateCount},(_,i)=>String(form.get("slot"+i)||"")).filter(Boolean))].sort();
    const first=String(form.get("firstDate")||""),last=String(form.get("lastDate")||"");
    const start=Number(form.get("startHour")),end=Number(form.get("endHour"));
    const dates:string[]=[];
    const day=new Date(first+"T00:00:00Z");
    while(!Number.isNaN(day.getTime())&&day.toISOString().slice(0,10)<=last&&dates.length<8){dates.push(day.toISOString().slice(0,10));day.setUTCDate(day.getUTCDate()+1);}
    if(!title||!meetingParticipantIds.length){window.alert("請填寫會議名稱並選擇參加成員。");return;}
    if(meetingMode==="fixed"&&slots.length<2){window.alert("請提供至少兩個不同的候選時間。");return;}
    if(meetingMode==="grid"&&(!dates.length||dates.length>7||start>=end)){window.alert("請選擇 1–7 天的日期範圍，且結束時間須晚於開始時間。");return;}
    const id = Date.now();
    setMeetings((current) => [
      {
        id,
        project: meetingProject.name,
        title,
        topic: String(form.get("topic") || "").trim() || "尚未填寫討論內容",
        voteBy: "等待組員票選",
        participants: meetingParticipantIds,
        options: meetingMode==="fixed"?slots.map((slot,i)=>({id:id+i+1,start:slot,label:new Intl.DateTimeFormat("zh-TW",{month:"numeric",day:"numeric",weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(slot)),votes:0})):[],
        availability:meetingMode==="grid"?{dates,start,end,ballots:{}}:undefined,
      },
      ...current,
    ]);
    setSelectedProjectId(meetingProject.id);
    setMeetingFilterIds([meetingProject.id]);
    setShowMeetingModal(false);
  }

  function openMeetingModal() {
    setMeetingMode("grid");setCandidateCount(3);
    setMeetingProjectId(selectedProject.id);
    setMeetingParticipantIds(workspaceMembers.map((member) => member.id));
    setShowMeetingModal(true);
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = chatDraft.trim();
    if (!text) return;
    const time = new Intl.DateTimeFormat("zh-TW", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
    setMessages((current) => [
      ...current,
      { id: Date.now(), project: selectedProject.name, authorId: "yl", text, time, groupId: chatAudienceId },
    ]);
    setChatDraft("");

    if (text.toLowerCase().startsWith("/ai")) {
      setAiThinking(true);
      const request = text.slice(3).trim();
      window.setTimeout(() => {
        const recent = messages.filter(m => m.project === selectedProject.name && (chatAudienceId === "all" ? !m.groupId || m.groupId === "all" : m.groupId === chatAudienceId) && m.authorId !== "ai" && !m.text.trim().toLowerCase().startsWith("/ai")).slice(-40);
        const bullets = (items: string[]) => items.length ? items.map(t => "・" + t).join("\n") : "目前沒有符合的紀錄。";
        let response = "";
        if (/重點|摘要|summary/i.test(request)) {
          response = summarizeDiscussion(recent, id => workspaceMembers.find(u => u.id === id)?.name || "組員");
        } else if (/待辦|任務|工作|task/i.test(request)) {
          response = "目前待辦事項（規則式整理）\n\n" + bullets(tasks.filter(t => t.project === selectedProject.name && !t.done).map(t => t.title + "｜" + t.date));
        } else if (/決議|結論|decision/i.test(request)) {
          response = "可能的討論決議（請人工確認）\n\n" + bullets(recent.filter(m => /決定|確認|同意|結論|就這樣/.test(m.text)).map(m => m.text));
        } else if (/重點|整理|摘要|summary/i.test(request)) {
          response = summarizeDiscussion(recent, id => workspaceMembers.find(u => u.id === id)?.name || "組員");
        } else {
          response = "這是規則式展示助理，尚未串接 AI 模型。可輸入 /ai 整理討論重點、/ai 列出目前待辦、/ai 找出已確認的決議。";
        }
        setMessages((current) => [
          ...current,
          {
            id: Date.now(),
            project: selectedProject.name,
            authorId: "ai",
            text: response,
            time,
            groupId: chatAudienceId,
          },
        ]);
        setAiThinking(false);
      }, 650);
    }
  }

  function createSubgroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!subgroupName.trim() || subgroupDraftMembers.length < 2) return;
    setSubgroups((current) => [
      ...current,
      {
        id: `group-${Date.now()}`,
        project: selectedProject.name,
        name: subgroupName.trim(),
        memberIds: subgroupDraftMembers,
      },
    ]);
    setSubgroupName("");
    setSubgroupDraftMembers([]);
  }

  function createChatRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!chatRoomName.trim() || chatRoomMembers.length < 2) return;
    const id = `chat-${Date.now()}`;
    setChatRooms((current) => [
      ...current,
      { id, project: selectedProject.name, name: chatRoomName.trim(), memberIds: chatRoomMembers },
    ]);
    setChatAudienceId(id);
    setChatRoomName("");
    setChatRoomMembers([]);
    setShowChatRoomModal(false);
  }

  function deleteCurrentProject() {
    if (projects.length <= 1 || deleteProjectText !== selectedProject.name) return;
    const projectName = selectedProject.name;
    const remainingProjects = projects.filter((project) => project.id !== selectedProject.id);
    setProjects(remainingProjects);
    setResources(current => current.filter(r => r.projectId !== selectedProject.id));
    setTasks((current) => current.filter((task) => task.project !== projectName));
    setMeetings((current) => current.filter((meeting) => meeting.project !== projectName));
    setNotes((current) => current.filter((note) => note.project !== projectName));
    setMessages((current) => current.filter((message) => message.project !== projectName));
    setSubgroups((current) => current.filter((group) => group.project !== projectName));
    setChatRooms((current) => current.filter((room) => room.project !== projectName));
    setSelectedProjectId(remainingProjects[0].id);
    setTaskProjectViewId(null);
    setChatAudienceId("all");
    setFocusedMeetingId(null);
    setDeleteProjectText("");
    setShowDeleteProjectConfirm(false);
    setShowProjectProgress(false);
    setActiveNav("總覽");
  }

  function voteForMeeting(meetingId: number, optionId: number) {
    const storedSelection = meetingVotes[meetingId];
    const selectedOptions = Array.isArray(storedSelection)
      ? storedSelection
      : storedSelection === undefined
        ? []
        : [storedSelection];
    const alreadySelected = selectedOptions.includes(optionId);
    setMeetings((current) =>
      current.map((meeting) =>
        meeting.id === meetingId
          ? {
              ...meeting,
              options: meeting.options.map((option) => ({
                ...option,
                votes: option.id === optionId
                  ? Math.max(0, option.votes + (alreadySelected ? -1 : 1))
                  : option.votes,
              })),
            }
          : meeting,
      ),
    );
    setMeetingVotes((current) => ({
      ...current,
      [meetingId]: alreadySelected
        ? selectedOptions.filter((id) => id !== optionId)
        : [...selectedOptions, optionId],
    }));
  }

  function finishTour() {
    try {
      window.localStorage.setItem(tourKey, "completed");
    } catch {
      // The tour still closes when storage is unavailable.
    }
    setTourStep(null);
  }

  const signOutOfDemo = onLogout;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {celebration && (
        <div className="fixed left-1/2 top-5 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <div className="relative animate-[celebrate-in_350ms_ease-out] overflow-hidden rounded-2xl border border-lilac bg-white p-4 shadow-2xl shadow-ink/15">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-teal">
                <Icon name="sparkles" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-ink">{celebration.title}</p>
                <p className="mt-1 text-xs leading-5 text-slate">{celebration.message}</p>
              </div>
              <button
                aria-label="關閉鼓勵訊息"
                onClick={() => setCelebration(null)}
                className="grid size-7 place-items-center rounded-full bg-canvas text-slate hover:text-ink"
              >
                <Icon name="close" className="size-3" />
              </button>
            </div>
            <span className="absolute -right-3 -top-3 size-12 rounded-full bg-coral/35" />
            <span className="absolute bottom-2 right-10 size-2 rounded-full bg-lilac" />
          </div>
        </div>
      )}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto bg-ink text-white lg:flex">
        <div className="flex h-28 items-end gap-3 px-8 pb-5">
          <span className="grid size-10 place-items-center rounded-xl bg-mint text-ink">
            <span className="h-4 w-4 rounded-full border-[5px] border-current" />
          </span>
          <span className="text-2xl font-extrabold tracking-tight">Collog</span>
        </div>

        <nav className="px-4">
          <p className="mb-3 px-4 text-xs font-semibold tracking-widest text-white/40">工作空間</p>
          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                data-tour={`nav-${item.label}`}
                onClick={() => {
                  setActiveNav(item.label);
                  if (item.label === "我的任務") setTaskProjectViewId(null);
                  if (item.label === "聊天室") setChatProjectViewId(null);
                  if (item.label === "會議") setMeetingFilterIds([]);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  activeNav === item.label ? "bg-white text-ink shadow-sm" : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={item.icon} className="size-5" />
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="mt-9 px-8">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold tracking-widest text-white/40">我的專案</p>
            <button
              aria-label="新增專案"
              onClick={() => setShowProjectModal(true)}
              className="text-white/50 transition hover:text-white"
            >
              <Icon name="plus" className="size-4" />
            </button>
          </div>
          <div className="space-y-4 text-sm font-medium">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => {
                  setSelectedProjectId(project.id);
                  setActiveNav("總覽");
                }}
                className={`flex w-full items-center gap-3 text-left transition hover:text-white ${
                  selectedProjectId === project.id ? "text-white" : "text-white/55"
                }`}
              >
                <span className={`size-2.5 shrink-0 rounded-full ${project.dot}`} />
                <span className="truncate">{project.name}</span>{initialProjects.some(p => p.id === project.id) && <span className="shrink-0 text-[10px] text-white/50">範例</span>}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowProjectModal(true)}
            className="mt-6 flex w-full items-center gap-2 rounded-xl border border-dashed border-white/20 px-3 py-2.5 text-xs font-semibold text-white/45 transition hover:border-white/40 hover:text-white"
          >
            <Icon name="plus" className="size-4" />
            建立新專案
          </button>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <button className="mb-2 w-full rounded-xl border border-white/20 p-2 text-xs" onClick={() => { setActiveNav("總覽"); setTourStep(0); }}>重新觀看使用指南</button>
          <div className="flex items-center gap-3 rounded-xl p-2">
            <Avatar initials={identity.name.slice(0, 2)} color="bg-coral text-ink" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{identity.name}</span>
              <span className="block truncate text-xs text-white/45">{identity.guest ? "快速體驗" : "正式帳號"}・本機儲存</span>
            </span>
          </div>
          <button
            onClick={signOutOfDemo}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 px-3 py-2.5 text-xs font-bold text-white/60 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
          >
            <Icon name="logout" className="size-4" />
            登出帳號
          </button>
        </div>
      </aside>

      <main className="pb-28 lg:ml-64 lg:pb-10">
        <header className="flex min-h-24 items-center justify-between border-b-2 border-ink/8 bg-white px-4 py-4 shadow-sm sm:px-8 lg:h-28 lg:px-12 lg:py-0">
          <div className="flex translate-x-1 translate-y-2 items-center gap-3 lg:hidden">
            <span className="grid size-9 translate-x-1 place-items-center rounded-xl bg-ink text-mint">
              <span className="h-3.5 w-3.5 rounded-full border-4 border-current" />
            </span>
            <span
              className="h-[30px] -translate-x-1 translate-y-1 text-right text-xl font-normal not-italic tracking-tight"
              style={{ fontFamily: '"M PLUS 1p", sans-serif', fontStyle: "normal", fontWeight: 400 }}
            >
              Collog
            </span>
          </div>
          <div className="hidden lg:block">
            <p className="text-sm text-slate">2025 年 12 月 15 日・星期一</p>
          </div>
          <div className="relative -translate-x-4 translate-y-2 flex items-center gap-2 sm:translate-x-0 sm:translate-y-0 sm:gap-3">
            <button
              aria-label="查看提醒"
              onClick={() => setReminderOpen((open) => !open)}
              className={`relative order-2 grid size-10 place-items-center rounded-xl border transition sm:order-none ${
                activeReminders.length
                  ? "border-coral/50 bg-coral-light text-coral-dark"
                  : "border-ink/10 bg-white text-slate hover:border-teal hover:text-teal"
              }`}
            >
              <Icon name="bell" className="size-4" />
              {activeReminders.length > 0 && (
                <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-coral text-[10px] font-extrabold text-ink">
                  {activeReminders.length}
                </span>
              )}
            </button>
            {reminderOpen && (
              <div className="fixed left-4 right-4 top-24 z-40 rounded-2xl border border-ink/8 bg-white p-4 shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-80">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold tracking-widest text-slate">REMINDERS</p>
                    <p className="mt-1 text-base font-extrabold">任務提醒</p>
                  </div>
                  <button
                    aria-label="關閉提醒"
                    onClick={() => setReminderOpen(false)}
                    className="grid size-8 place-items-center rounded-full bg-canvas text-slate"
                  >
                    <Icon name="close" className="size-3.5" />
                  </button>
                </div>
                {activeReminders.length ? (
                  <div className="space-y-2">
                    {activeReminders.map((task) => (
                      <div key={task.id} className="rounded-xl bg-coral-light p-3">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-coral text-ink">
                            <Icon name="bell" className="size-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{task.title}</p>
                            <p className="mt-1 text-xs text-coral-dark">{task.project}・{task.date} 截止</p>
                            <p className="mt-1 text-xs text-slate">任務尚未完成，記得確認進度。</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-canvas px-4 py-7 text-center">
                    <Icon name="check" className="mx-auto mb-2 size-5 text-teal" />
                    <p className="text-sm font-bold">目前沒有待處理的提醒</p>
                    <p className="mt-1 text-xs text-slate">有任務接近期限時會顯示在這裡。</p>
                  </div>
                )}
              </div>
            )}
            {activeNav === "總覽" && (
              <button
                onClick={() => {
                  setReminderOpen(false);
                  setShowProjectModal(true);
                }}
                data-tour="create-project"
                className="flex size-10 items-center justify-center gap-2 rounded-xl bg-ink text-sm font-bold text-white shadow-lg shadow-ink/10 transition hover:-translate-y-0.5 hover:bg-ink-soft sm:w-auto sm:px-4"
              >
                <Icon name="plus" className="size-4" />
                <span className="hidden sm:inline">建立新專案</span>
              </button>
            )}
            {activeNav === "我的任務" && (
              <button
                onClick={() => {
                  if (activeNav === "討論紀錄") {
                    document.querySelector("#note-editor")?.scrollIntoView({ behavior: "smooth" });
                    (document.querySelector("#note-title") as HTMLInputElement | null)?.focus();
                  } else {
                    setShowTaskModal(true);
                  }
                }}
                className={`flex items-center rounded-xl bg-ink text-sm font-bold text-white shadow-lg shadow-ink/10 transition hover:-translate-y-0.5 hover:bg-ink-soft ${
                  activeNav === "我的任務"
                    ? "size-10 justify-center"
                    : "size-10 justify-center sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5"
                }`}
              >
                <Icon name="plus" className="size-4" />
                {activeNav !== "我的任務" && (
                  <>
                    <span className="hidden sm:inline">新增備忘</span>
                    <span className="sm:hidden"></span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={signOutOfDemo}
              aria-label="登出帳號"
              className="order-3 flex h-10 items-center gap-1.5 rounded-xl border border-ink/10 bg-white px-2.5 text-[11px] font-extrabold text-slate transition hover:border-coral/50 hover:text-coral-dark"
            >
              <Icon name="logout" className="size-3.5" />
              登出
            </button>
          </div>
        </header>

        {activeNav === "我的任務" ? (
          <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
            {taskProjectViewId === null ? (
              <>
                <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="mb-2 text-sm font-bold text-teal">跨專案工作總覽</p>
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">我的任務</h1>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate">
                      先選擇一個專案，再查看自己在該專案中負責的任務、期限與完成狀態。
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-sm">
                      <p className="text-xl font-black text-ink">{projects.length}</p>
                      <p className="text-[10px] font-bold text-slate">進行中專案</p>
                    </div>
                    <div className="rounded-2xl bg-coral-light px-4 py-3 text-center">
                      <p className="text-xl font-black text-coral-dark">{tasks.filter((task) => !task.done).length}</p>
                      <p className="text-[10px] font-bold text-coral-dark">待完成任務</p>
                    </div>
                  </div>
                </section>

                <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {projects.map((project) => {
                    const projectTasks = tasks.filter(
                      (task) =>
                        task.project === project.name &&
                        (!task.assigneeIds || task.assigneeIds.includes("yl")),
                    );
                    const projectFinished = projectTasks.filter((task) => task.done).length;
                    const projectProgress = projectTasks.length
                      ? Math.round((projectFinished / projectTasks.length) * 100)
                      : 0;
                    return (
                      <button
                        key={project.id}
                        onClick={() => {
                          setSelectedProjectId(project.id);
                          setTaskProjectViewId(project.id);
                        }}
                        className="group rounded-3xl border border-ink/8 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-teal/30 hover:shadow-xl"
                      >
                        <div className="mb-7 flex items-start justify-between">
                          <span className={`size-3 rounded-full ${project.dot}`} />
                          <span className="grid size-9 place-items-center rounded-full bg-canvas text-slate transition group-hover:bg-ink group-hover:text-white">
                            <Icon name="arrow" className="size-4" />
                          </span>
                        </div>
                        <p className="text-xs font-bold tracking-widest text-slate">PROJECT</p>
                        <h2 className="mt-1 text-xl font-extrabold">{project.name}</h2>
                        <p className="mt-2 line-clamp-1 text-sm text-slate">{project.title}</p>

                        <div className="mt-7">
                          <div className="mb-2 flex items-end justify-between">
                            <span className="text-xs font-semibold text-slate">
                              {projectFinished} / {projectTasks.length} 項完成
                            </span>
                            <span className="text-lg font-black text-teal">{projectProgress}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-canvas">
                            <div className="h-full rounded-full bg-teal" style={{ width: `${projectProgress}%` }} />
                          </div>
                        </div>

                      <div className="mt-5 flex items-center justify-between border-t border-ink/8 pt-4">
                          <span className="text-xs font-bold text-coral-dark">
                            {projectTasks.filter((task) => !task.done).length} 項待完成
                          </span>
                          <span className="text-xs font-bold text-teal">查看我的任務</span>
                        </div>
                      </button>
                    );
                  })}
                </section>
              </>
            ) : taskViewProject ? (
              <>
                <section className="mb-7">
                  <button
                    onClick={() => setTaskProjectViewId(null)}
                    className="mb-5 flex items-center gap-2 text-sm font-bold text-slate transition hover:text-teal"
                  >
                    <Icon name="arrow" className="size-4 rotate-180" />
                    返回所有專案
                  </button>
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="mb-2 text-sm font-bold text-teal">{taskViewProject.name}</p>
                      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">我的任務</h1>
                      <p className="mt-3 text-sm text-slate">{taskViewProject.title}</p>
                    </div>
                    <button
                      onClick={() => setShowTaskModal(true)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-extrabold text-white transition hover:bg-ink-soft"
                    >
                      <Icon name="plus" className="size-4" />
                      新增任務
                    </button>
                  </div>
                </section>

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
                  <section className="rounded-3xl border border-ink/8 bg-white p-5 sm:p-7">
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold tracking-widest text-slate">ASSIGNED TO ME</p>
                        <h2 className="mt-1 text-xl font-extrabold">負責的任務</h2>
                      </div>
                      <span className="rounded-full bg-canvas px-3 py-1 text-xs font-bold text-slate">
                        {taskViewTasks.length} 項
                      </span>
                    </div>

                    <div className="divide-y divide-ink/8">
                      {taskViewTasks.map((task) => (
                        <div key={task.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                          <button
                            aria-label={task.done ? "標記為未完成" : "標記為完成"}
                            onClick={() => toggleTask(task.id)}
                            className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition ${
                              task.done
                                ? "border-teal bg-teal text-white"
                                : "border-ink/20 text-transparent hover:border-teal"
                            }`}
                          >
                            <Icon name="check" className="size-3.5" />
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-bold ${task.done ? "text-slate line-through" : ""}`}>
                              {task.title}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate">
                              <span className="flex items-center gap-1">
                                <Icon name="calendar" className="size-3" />
                                {task.date} 截止
                              </span>
                              <a href={taskCalendar(task)} target="_blank" rel="noopener noreferrer" className="font-bold text-teal hover:underline">加入 Google 日曆</a>
                              {task.reminderText && (
                                <span className="flex items-center gap-1 text-teal">
                                  <Icon name="bell" className="size-3" />
                                  {task.reminderText}提醒
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                              task.done ? "bg-mint/40 text-teal" : task.urgent ? "bg-coral-light text-coral-dark" : "bg-canvas text-slate"
                            }`}
                          >
                            {task.done ? "已完成" : "待完成"}
                          </span>
                        </div>
                      ))}
                      {taskViewTasks.length === 0 && (
                        <div className="py-16 text-center">
                          <Icon name="check" className="mx-auto mb-3 size-6 text-teal" />
                          <p className="text-sm font-bold">這個專案還沒有指派給你的任務</p>
                          <p className="mt-1 text-xs text-slate">新增任務後會顯示在這裡。</p>
                        </div>
                      )}
                    </div>
                  </section>

                  <aside className="rounded-3xl bg-ink p-6 text-white">
                    {(() => {
                      const finished = taskViewTasks.filter((task) => task.done).length;
                      const taskProgress = taskViewTasks.length
                        ? Math.round((finished / taskViewTasks.length) * 100)
                        : 0;
                      return (
                        <>
                          <p className="text-xs font-bold tracking-widest text-white/45">MY PROGRESS</p>
                          <p className="mt-2 text-4xl font-black text-mint">{taskProgress}%</p>
                          <p className="mt-1 text-sm text-white/55">個人完成進度</p>
                          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15">
                            <div className="h-full rounded-full bg-mint" style={{ width: `${taskProgress}%` }} />
                          </div>
                          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                            <div>
                              <p className="text-xl font-black">{finished}</p>
                              <p className="text-xs text-white/45">已完成</p>
                            </div>
                            <div>
                              <p className="text-xl font-black">{taskViewTasks.length - finished}</p>
                              <p className="text-xs text-white/45">待完成</p>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </aside>
                </div>
              </>
            ) : null}
          </div>
        ) : activeNav === "聊天室" ? (
          <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
            {chatProjectViewId === null ? (
              <>
                <section className="mb-5">
                  <p className="mb-2 text-sm font-bold text-teal">跨專案討論空間</p>
                  <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">小組聊天室</h1>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate">
                    選擇一個專案，進入該專案的全體頻道、子小組與自訂聊天室。
                  </p>
                </section>

                <section className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {projects.map((project) => {
                    const projectMessageCount = messages.filter((message) => message.project === project.name).length;
                    const projectChannelCount =
                      1 +
                      subgroups.filter((group) => group.project === project.name).length +
                      chatRooms.filter((room) => room.project === project.name).length;
                    const latestMessage = [...messages]
                      .reverse()
                      .find((message) => message.project === project.name);
                    return (
                      <button
                        key={project.id}
                        onClick={() => {
                          setSelectedProjectId(project.id);
                          setChatProjectViewId(project.id);
                          setChatAudienceId("all");
                        }}
                        className="group min-w-0 rounded-2xl border border-ink/8 bg-white p-3.5 text-left shadow-sm transition hover:border-teal/30 hover:shadow-md"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${project.dot} text-ink`}>
                            <Icon name="chat" className="size-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h2 className="truncate text-base font-extrabold">{project.name}</h2>
                            <p className="truncate text-xs text-slate">{project.title}</p>
                          </div>
                          <Icon name="arrow" className="size-4 shrink-0 text-slate group-hover:text-teal" />
                        </div>
                        <p className="mt-3 truncate text-xs leading-5 text-slate">
                          {latestMessage?.text ?? "尚無訊息，開始第一段對話吧。"}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-1 border-t border-ink/8 pt-2 text-xs">
                          <span className="font-bold text-teal">{projectChannelCount} 個聊天室</span>
                          <span className="text-slate">{projectMessageCount} 則訊息</span>
                        </div>
                      </button>
                    );
                  })}
                </section>
              </>
            ) : (
            <>
            <section className="mb-7">
              <button
                onClick={() => setChatProjectViewId(null)}
                className="mb-5 flex items-center gap-2 text-sm font-bold text-slate transition hover:text-teal"
              >
                <Icon name="arrow" className="size-4 rotate-180" />
                返回所有專案
              </button>
              <p className="mb-2 text-sm font-bold text-teal">{selectedProject.name}</p>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">小組聊天室</h1>
              <p className="mt-3 text-sm text-slate">
                討論想法、快速確認進度，或輸入 <strong className="text-teal">/ai</strong> 請 AI 模擬助理協助整理。
              </p>
            </section>

            <div className="grid min-h-[38rem] overflow-hidden rounded-3xl border border-ink/8 bg-white shadow-sm lg:grid-cols-[minmax(0,1fr)_17rem]">
              <section className="flex min-h-[38rem] flex-col">
                <div className="flex items-center justify-between border-b border-ink/8 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-2xl bg-mint text-teal">
                      <Icon name="chat" className="size-5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-extrabold">{selectedProject.name} 討論區</h2>
                      <p className="mt-0.5 text-xs text-slate">{activeChatMembers.length} 位成員</p>
                    </div>
                  </div>
                  <div className="flex -space-x-2">
                    {activeChatMembers.slice(0, 4).map((member) => (
                      <Avatar
                        key={member.id}
                        initials={member.initials}
                        color={`border-2 border-white ${member.color} text-ink`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 overflow-x-auto border-b border-ink/8 px-5 py-3">
                  <button
                    onClick={() => setChatAudienceId("all")}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                      chatAudienceId === "all" ? "bg-ink text-white" : "bg-canvas text-slate"
                    }`}
                  >
                    全體組員
                  </button>
                  {projectChatRooms.map((group) => (
                    <button
                      key={group.id}
                      onClick={() => setChatAudienceId(group.id)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                        chatAudienceId === group.id ? "bg-ink text-white" : "bg-mint/35 text-teal"
                      }`}
                    >
                      {group.name}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setChatRoomName("");
                      setChatRoomMembers(workspaceMembers.map((member) => member.id));
                      setShowChatRoomModal(true);
                    }}
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-dashed border-teal/35 bg-white text-teal transition hover:border-teal hover:bg-mint/35"
                    aria-label="新增聊天室"
                  >
                    <Icon name="plus" className="size-3.5" />
                  </button>
                </div>

                <div className="flex-1 space-y-5 overflow-y-auto bg-canvas/45 px-5 py-6 sm:px-7">
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-ink/8" />
                    <span className="text-[11px] font-bold text-slate">今天</span>
                    <span className="h-px flex-1 bg-ink/8" />
                  </div>

                  {projectMessages.length ? (
                    projectMessages.map((message) => {
                      const ai = message.authorId === "ai";
                      const author = workspaceMembers.find((member) => member.id === message.authorId) ?? workspaceMembers[0];
                      const mine = message.authorId === "yl";
                      return (
                        <div key={message.id} className={`flex items-end gap-3 ${mine ? "flex-row-reverse" : ""}`}>
                          {ai ? (
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-teal">
                              <Icon name="sparkles" className="size-4" />
                            </span>
                          ) : (
                            <Avatar initials={author.initials} color={`${author.color} text-ink`} />
                          )}
                          <div className={`max-w-[75%] ${mine ? "text-right" : ""}`}>
                            {!mine && (
                              <p className={`mb-1.5 text-xs font-bold ${ai ? "text-teal" : "text-slate"}`}>
                                {ai ? "Collog AI" : author.name}
                              </p>
                            )}
                            <div
                              className={`whitespace-pre-line rounded-2xl px-4 py-3 text-left text-sm leading-6 ${
                                mine
                                  ? "rounded-br-md bg-ink text-white"
                                  : ai
                                    ? "rounded-bl-md border border-teal/15 bg-mint/35 text-ink"
                                    : "rounded-bl-md border border-ink/8 bg-white text-ink"
                              }`}
                            >
                              {message.text}
                            </div>
                            <p className="mt-1.5 text-[10px] text-slate">{message.time}</p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex h-full min-h-72 flex-col items-center justify-center text-center">
                      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-mint/50 text-teal">
                        <Icon name="chat" className="size-6" />
                      </span>
                      <p className="text-sm font-extrabold">開始這個專案的第一段對話</p>
                      <p className="mt-1 text-xs text-slate">傳送訊息給所有專案成員。</p>
                    </div>
                  )}
                  {aiThinking && (
                    <div className="flex items-end gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-teal">
                        <Icon name="sparkles" className="size-4" />
                      </span>
                      <div>
                        <p className="mb-1.5 text-xs font-bold text-teal">Collog AI</p>
                        <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-mint/35 px-4 py-3">
                          <span className="size-1.5 animate-pulse rounded-full bg-teal" />
                          <span className="size-1.5 animate-pulse rounded-full bg-teal [animation-delay:150ms]" />
                          <span className="size-1.5 animate-pulse rounded-full bg-teal [animation-delay:300ms]" />
                          <span className="ml-1 text-xs text-slate">正在整理對話</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={sendMessage} className="border-t border-ink/8 bg-white p-4 sm:p-5">
                  <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                    {[
                      "/ai 整理討論重點",
                      "/ai 列出目前待辦",
                      "/ai 找出已確認的決議",
                    ].map((command) => (
                      <button
                        key={command}
                        type="button"
                        onClick={() => setChatDraft(command)}
                        className="flex shrink-0 items-center gap-1.5 rounded-full border border-teal/15 bg-mint/25 px-3 py-1.5 text-xs font-bold text-teal transition hover:bg-mint/55"
                      >
                        <Icon name="sparkles" className="size-3" />
                        {command}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-end gap-3 rounded-2xl border border-ink/12 bg-canvas p-2 focus-within:border-teal focus-within:ring-2 focus-within:ring-mint">
                    <textarea
                      value={chatDraft}
                      onChange={(event) => setChatDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          event.currentTarget.form?.requestSubmit();
                        }
                      }}
                      rows={1}
                      placeholder={`傳訊息，或輸入 /ai 呼叫 AI⋯`}
                      className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 outline-none placeholder:text-slate/60"
                    />
                    <button
                      type="submit"
                      disabled={!chatDraft.trim()}
                      className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-35"
                      aria-label="傳送訊息"
                    >
                      <Icon name="arrow" className="size-4 -rotate-90" />
                    </button>
                  </div>
                  <p className="mt-2 px-1 text-[10px] text-slate">
                    Enter 傳送・Shift + Enter 換行・輸入 /ai 查看 AI 能做什麼
                  </p>
                </form>
              </section>

              <aside className="hidden border-l border-ink/8 bg-canvas/45 p-6 lg:block">
                <p className="text-xs font-bold tracking-widest text-slate">PROJECT MEMBERS</p>
                <h2 className="mt-1 text-lg font-extrabold">專案成員</h2>
                <div className="mt-6 space-y-4">
                  {activeChatMembers.map((member, index) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <span className="relative">
                        <Avatar initials={member.initials} color={`${member.color} text-ink`} />
                        {index < 3 && (
                          <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-canvas bg-teal" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{member.name}</p>
                        <p className="text-xs text-slate">{index < 3 ? "在線" : "離線"}</p>
                      </div>
                      {member.id === "yl" && <span className="text-[10px] font-bold text-teal">你</span>}
                    </div>
                  ))}
                </div>
                <div className="mt-8 rounded-2xl bg-mint/35 p-4">
                  <Icon name="sparkles" className="mb-3 size-5 text-teal" />
                  <p className="text-sm font-bold">Collog AI 小幫手</p>
                  <p className="mt-1 text-xs leading-5 text-slate">在聊天室輸入 /ai，可以整理重點、待辦與討論決議。</p>
                  <button
                    onClick={() => setChatDraft("/ai ")}
                    className="mt-3 text-xs font-extrabold text-teal hover:underline"
                  >
                    開始使用 AI
                  </button>
                </div>
                <div className="mt-4 rounded-2xl bg-lilac/35 p-4">
                  <Icon name="note" className="mb-3 size-5 text-teal" />
                  <p className="text-sm font-bold">重要結論記得整理</p>
                  <p className="mt-1 text-xs leading-5 text-slate">討論完成後，可以到討論紀錄建立共享備忘。</p>
                  <button
                    onClick={() => setActiveNav("討論紀錄")}
                    className="mt-3 text-xs font-extrabold text-teal hover:underline"
                  >
                    前往討論紀錄
                  </button>
                </div>
              </aside>
            </div>
            </>
            )}
          </div>
        ) : activeNav === "會議" ? (
          <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
            {!visibleMeetings.some(m=>m.id===focusedMeetingId) ? <section className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-sm font-bold text-teal">
                  {meetingFilterIds.length === 0
                    ? "所有專案"
                    : meetingFilterProjects.map((project) => project.name).join("、")}
                </p>
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">會議安排</h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate">
                  查看會議與票選結果。
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <button
                    onClick={() => setMeetingFilterOpen((open) => !open)}
                    className="flex w-full items-center gap-2 rounded-xl border border-ink/10 bg-white px-4 py-3 text-left text-sm font-bold text-ink shadow-sm transition hover:border-teal/40 sm:min-w-56"
                    aria-expanded={meetingFilterOpen}
                  >
                    <Icon name="calendar" className="size-4 shrink-0 text-teal" />
                    <span className="min-w-0 flex-1 truncate">
                      {meetingFilterIds.length === 0
                        ? "所有專案的會議"
                        : `${meetingFilterProjects.length} 個專案的會議`}
                    </span>
                    <Icon name="arrow" className={`size-3.5 shrink-0 transition ${meetingFilterOpen ? "-rotate-90" : "rotate-90"}`} />
                  </button>

                  {meetingFilterOpen && (
                    <div className="absolute right-0 top-13 z-30 w-full min-w-64 rounded-2xl border border-ink/8 bg-white p-2 shadow-2xl">
                      <button
                        onClick={() => {
                          setMeetingFilterIds([]);
                          setFocusedMeetingId(null);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition hover:bg-canvas"
                      >
                        <span className={`grid size-5 place-items-center rounded-md border-2 ${
                          meetingFilterIds.length === 0 ? "border-teal bg-teal text-white" : "border-ink/20 text-transparent"
                        }`}>
                          <Icon name="check" className="size-3" />
                        </span>
                        所有專案
                      </button>
                      <div className="my-1 h-px bg-ink/8" />
                      {projects.map((project) => {
                        const checked = meetingFilterIds.length === 0 || meetingFilterIds.includes(project.id);
                        return (
                          <button
                            key={project.id}
                            onClick={() => {
                              setMeetingFilterIds((current) => {
                                if (current.length === 0) return [project.id];
                                const next = current.includes(project.id)
                                  ? current.filter((id) => id !== project.id)
                                  : [...current, project.id];
                                return next.length ? next : [];
                              });
                              setFocusedMeetingId(null);
                            }}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition hover:bg-canvas"
                          >
                            <span className={`grid size-5 place-items-center rounded-md border-2 ${
                              checked ? "border-teal bg-teal text-white" : "border-ink/20 text-transparent"
                            }`}>
                              <Icon name="check" className="size-3" />
                            </span>
                            <span className={`size-2.5 rounded-full ${project.dot}`} />
                            {project.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <button
                  onClick={openMeetingModal}
                  className="flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-ink-soft"
                >
                  <Icon name="plus" className="size-4" />
                  建立新會議
                </button>
              </div>
            </section> : <button type="button" onClick={()=>setFocusedMeetingId(null)} className="mb-4 text-sm font-bold text-teal">‹ 返回會議列表</button>}

            {visibleMeetings.length ? (
              <div className={"grid gap-4 "+(visibleMeetings.some(m=>m.id===focusedMeetingId)?"grid-cols-1":"sm:grid-cols-2")}>
                {(visibleMeetings.some(m=>m.id===focusedMeetingId)?visibleMeetings.filter(m=>m.id===focusedMeetingId):visibleMeetings).map((meeting) => {
                  const highestVotes = Math.max(0,...meeting.options.map(option=>option.votes));
                  if(focusedMeetingId!==meeting.id){
                    const av=meeting.availability;
                    const ballots=av?Object.entries(av.ballots).filter(([id])=>meeting.participants.includes(id)):[];
                    const counts:Record<string,number>={};
                    ballots.forEach(([,slots])=>new Set(slots).forEach(slot=>{counts[slot]=(counts[slot]||0)+1;}));
                    const peak=Math.max(0,...Object.values(counts));
                    const best=Object.keys(counts).sort().find(k=>counts[k]===peak);
                    const fixed=meeting.options.find(o=>o.votes===highestVotes&&highestVotes>0);
                    return <button type="button" key={meeting.id} onClick={()=>{setFocusedMeetingId(meeting.id);window.scrollTo(0,0);}} className="min-w-0 rounded-2xl border border-ink/8 bg-white p-4 text-left shadow-sm hover:border-teal/40">
                      <p className="text-xs text-slate">{meeting.project} · {av?"自由框選":"指定時段票選"}</p>
                      <h2 className="mt-1 text-lg font-extrabold">{meeting.title}</h2>
                      <p className="mt-1 truncate text-sm text-slate">{meeting.topic}</p>
                      <div className="mt-3 rounded-xl bg-canvas p-3 text-sm"><p className="text-xs text-slate">目前最佳時段{av?"（起始時間）":""}</p><strong>{av?(best?best.slice(5).replace("T"," "):"尚未填寫"):(fixed?.label||"尚未票選")}</strong>{(av?peak:highestVotes)>0&&<span className="ml-2 text-xs text-teal">{av?peak+" 人有空":highestVotes+" 票"}</span>}</div>
                      <div className="mt-3 flex justify-between gap-2 text-xs"><span className="text-slate">{av?ballots.length+" / "+meeting.participants.length+" 人已填寫":meeting.options.length+" 個候選時段"}</span><strong className="text-teal">查看會議 ›</strong></div>
                    </button>;
                  }
                  return (
                    <article
                      id={`meeting-${meeting.id}`}
                      key={meeting.id}
                      className={`rounded-3xl border bg-white p-5 shadow-sm transition sm:p-7 ${
                        focusedMeetingId === meeting.id
                          ? "border-teal ring-4 ring-mint/55"
                          : "border-ink/8"
                      }`}
                    >
                      <div className="mb-6 flex items-start justify-between gap-4">
                        <div>
                          <div className="mb-3 flex flex-wrap gap-2">
                            <span className="inline-block rounded-full bg-mint px-3 py-1 text-xs font-extrabold text-teal">
                              開放票選中
                            </span>
                            <span className="rounded-full bg-canvas px-3 py-1 text-xs font-bold text-slate">{meeting.availability?"自由框選時間":"指定時段票選"}</span>
                            <span className="inline-block rounded-full bg-canvas px-3 py-1 text-xs font-extrabold text-slate">
                              {meeting.project}
                            </span>
                          </div>
                          <h2 className="text-xl font-extrabold">{meeting.title}</h2>
                          <p className="mt-3 text-xs font-bold tracking-widest text-teal">討論重點</p>
                          <p className="mt-1 text-sm leading-6 text-slate">{meeting.topic}</p>
                        </div>
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-canvas text-teal">
                          <Icon name="calendar" />
                        </span>
                      </div>

                      {meeting.availability ? <AvailabilityGrid meeting={meeting} members={workspaceMembers} onSave={(person,slots)=>setMeetings(old=>old.map(m=>m.id===meeting.id&&m.availability?{...m,availability:{...m.availability,ballots:{...m.availability.ballots,[person]:slots}}}:m))}/> : <>
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-bold tracking-widest text-slate">選擇你有空的時間（可複選）</p>
                        <p className="text-xs text-coral-dark">{meeting.voteBy}</p>
                      </div>
                      <div className="space-y-2">
                        {meeting.options.map((option) => {
                          const storedSelection = meetingVotes[meeting.id];
                          const selected = Array.isArray(storedSelection)
                            ? storedSelection.includes(option.id)
                            : storedSelection === option.id;
                          const leading = option.votes === highestVotes && highestVotes > 0;
                          return (
                            <button
                              key={option.id}
                              onClick={() => voteForMeeting(meeting.id, option.id)}
                              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                                selected
                                  ? "border-teal bg-mint/35"
                                  : "border-ink/10 hover:border-teal hover:bg-canvas"
                              }`}
                            >
                              <span
                                className={`grid size-5 shrink-0 place-items-center rounded-md border-2 ${
                                  selected ? "border-teal bg-teal text-white" : "border-ink/20 text-transparent"
                                }`}
                              >
                                <Icon name="check" className="size-3" />
                              </span>
                              <span className="flex-1 text-sm font-bold">{option.label}</span>
                              {leading && (
                                <span className="rounded-full bg-coral-light px-2 py-1 text-[10px] font-extrabold text-coral-dark">
                                  目前最多人
                                </span>
                              )}
                              <span className="min-w-9 text-right text-xs font-bold text-slate">{option.votes} 票</span>
                            </button>
                          );
                        })}
                      </div>
                      </>}
                        <details className="mt-4 space-y-2 rounded-xl bg-canvas p-3 text-xs"><summary className="cursor-pointer font-bold">更多會議工具 · Google 日曆 / Meet</summary>
                        {!meeting.availability && <p className="font-bold">Google 日曆｜候選時間（尚未確認）</p>}
                        {meeting.options.map(option => <a key={option.id} href={meetingCalendar(meeting,option)} target="_blank" rel="noopener noreferrer" className="block font-bold text-teal hover:underline">{option.label}・加入日曆{!option.start && "（請手動確認日期）"}</a>)}
                        <div className="flex flex-wrap gap-3">
                          <a href={meeting.meetUrl || "https://meet.google.com/"} target="_blank" rel="noopener noreferrer" className="font-bold text-teal hover:underline">{meeting.meetUrl ? "前往 Google Meet" : "開啟 Google Meet"}</a>
                          <button type="button" className="font-bold text-teal hover:underline" onClick={() => { const raw = window.prompt("貼上 Google Meet 連結（留空可移除）",meeting.meetUrl || ""); if(raw === null) return; const url = googleLink(raw,true); if(raw.trim() && !url) { window.alert("請輸入有效的 https://meet.google.com/ 連結"); return; } setMeetings(old => old.map(m => m.id === meeting.id ? {...m,meetUrl:url || undefined} : m)); }}>設定會議連結</button>
                        </div>
                      </details>
                      <div className="mt-5 flex items-center justify-between border-t border-ink/8 pt-4">
                        <div className="flex -space-x-2">
                          {workspaceMembers
                            .filter((member) => meeting.participants.includes(member.id))
                            .map((member) => (
                              <Avatar
                                key={member.id}
                                initials={member.initials}
                                color={`border-2 border-white ${member.color} text-ink`}
                              />
                            ))}
                        </div>
                        <p className="flex items-center gap-2 text-xs text-slate">
                          <Icon name="users" className="size-4" />
                          可複選並隨時修改
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <section className="rounded-3xl border border-dashed border-ink/15 bg-white px-6 py-20 text-center">
                <span className="mx-auto mb-5 grid size-16 place-items-center rounded-3xl bg-mint/50 text-teal">
                  <Icon name="calendar" className="size-7" />
                </span>
                <h2 className="text-xl font-extrabold">
                  {meetingFilterIds.length === 0 ? "目前還沒有任何會議" : "所選專案還沒有會議"}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate">
                  建立第一場會議並提出候選時段，讓組員不用在聊天室來回確認時間。
                </p>
                <button
                  onClick={openMeetingModal}
                  className="mt-6 rounded-xl bg-ink px-6 py-3 text-sm font-extrabold text-white"
                >
                  建立第一場會議
                </button>
              </section>
            )}
          </div>
        ) : activeNav === "行事曆" ? (
          <WorkspaceCalendar tasks={tasks} meetings={meetings} projects={projects} />
        ) : activeNav === "討論紀錄" ? (
          <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
            <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-sm font-bold text-teal">{selectedProject.name}</p>
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">討論紀錄</h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate">
                  把會議中的重點、決議與待確認事項直接留在這裡，所有組員都能同步查看。
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate">
                <Icon name="users" className="size-4" />
                4 位組員共享
              </div>
            </section>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.8fr)]">
              <form
                id="note-editor"
                onSubmit={saveNote}
                className="rounded-3xl border border-ink/8 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-6 flex items-center gap-4">
                  <span className="grid size-11 place-items-center rounded-2xl bg-mint text-ink">
                    <Icon name="note" />
                  </span>
                  <div>
                    <p className="text-xs font-bold tracking-widest text-teal">TEAM MEMO</p>
                    <h2 className="mt-1 text-xl font-extrabold">新增討論備忘</h2>
                  </div>
                </div>

                <label className="mb-2 block text-sm font-bold" htmlFor="note-audience">分享對象</label>
                <select
                  id="note-audience"
                  value={noteAudience}
                  onChange={(event) => setNoteAudience(event.target.value)}
                  className="mb-5 w-full rounded-xl border border-ink/12 bg-canvas px-4 py-3 text-sm outline-none focus:border-teal"
                >
                  <option value="all">全體組員</option>
                  {projectSubgroups.map((group) => (
                    <option key={group.id} value={group.id}>{group.name}</option>
                  ))}
                </select>

                <label className="mb-2 block text-sm font-bold" htmlFor="note-title">討論主題</label>
                <input
                  id="note-title"
                  value={noteTitle}
                  onChange={(event) => setNoteTitle(event.target.value)}
                  placeholder="例如：期末成果簡報討論"
                  className="mb-5 w-full rounded-xl border border-ink/12 bg-canvas px-4 py-3 text-sm outline-none transition placeholder:text-slate/60 focus:border-teal focus:ring-2 focus:ring-mint"
                />

                <div className="mb-2 flex items-center justify-between gap-3">
                  <label className="block text-sm font-bold" htmlFor="note-content">重點內容</label>
                  <span className="text-xs text-slate">支援分行整理多項重點</span>
                </div>
                <textarea
                  id="note-content"
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                  placeholder={"記下這次討論的重點⋯\n\n例如：\n・確定訪談對象與人數\n・分配下週要完成的工作\n・仍待確認的問題"}
                  className="min-h-64 w-full resize-y rounded-2xl border border-ink/12 bg-canvas px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-slate/55 focus:border-teal focus:ring-2 focus:ring-mint"
                />

                <div className="mt-5 flex flex-col justify-between gap-4 border-t border-ink/8 pt-5 sm:flex-row sm:items-center">
                  <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={importantNote}
                      onChange={(event) => setImportantNote(event.target.checked)}
                      className="size-4 accent-teal"
                    />
                    標記為重要決議
                  </label>
                  <button
                    type="submit"
                    disabled={!noteDraft.trim()}
                    className="flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-extrabold text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Icon name="check" className="size-4" />
                    儲存備忘錄
                  </button>
                </div>
              </form>

              <section className="rounded-3xl border border-ink/8 bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-bold tracking-widest text-slate">PAST NOTES</p>
                    <h2 className="mt-1 text-xl font-extrabold">過去紀錄</h2>
                  </div>
                  <span className="rounded-full bg-canvas px-3 py-1 text-xs font-bold text-slate">{projectNotes.length} 則</span>
                </div>

                <div className="space-y-3">
                  {projectNotes.map((note) => (
                    <article
                      key={note.id}
                      className={`rounded-2xl border p-4 transition ${
                        note.important ? "border-coral/35 bg-coral-light/70" : "border-ink/8 bg-canvas/60"
                      }`}
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          {note.important && (
                            <span className="mb-2 inline-block rounded-full bg-coral px-2.5 py-1 text-[10px] font-extrabold text-ink">
                              重要決議
                            </span>
                          )}
                          <h3 className="text-sm font-extrabold">{note.title}</h3>
                        </div>
                        <Icon name="note" className="size-4 shrink-0 text-teal" />
                      </div>
                      <p className="whitespace-pre-line text-sm leading-6 text-ink/75">{note.content}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-ink/8 pt-3 text-xs text-slate">
                        <span>{note.author} 記錄</span>
                        <span>{note.time}</span>
                      </div>
                    </article>
                  ))}
                  {projectNotes.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-ink/15 px-5 py-10 text-center">
                      <Icon name="note" className="mx-auto mb-3 size-6 text-slate" />
                      <p className="text-sm font-bold">這個專案還沒有討論紀錄</p>
                      <p className="mt-1 text-xs text-slate">完成第一次討論後，把重點記在左側吧。</p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        ) : (
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          <section className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">今天也一起把事情完成吧</h1>
            </div>
            <p className="text-sm text-slate">你有 <strong className="text-coral-dark">2 項任務</strong> 即將到期</p>
          </section>

          <section className="mb-6 rounded-2xl border border-lilac/70 bg-lilac/35 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/80 text-teal shadow-sm">
                  <Icon name="note" className="size-5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[10px] font-bold tracking-widest text-teal">最新決議</p>
                    <span className="rounded-full bg-white/75 px-2 py-0.5 text-[10px] font-bold text-slate">
                      {selectedProject.name}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-extrabold leading-relaxed sm:text-lg">
                    下週三前完成 5 位學生訪談招募
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 border-t border-ink/8 pt-3 text-[11px] text-slate sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <Icon name="clock" className="size-3.5" />
                昨天 21:42・專題進度會議
              </div>
            </div>
          </section>

          <section className="mb-6 rounded-3xl bg-ink p-5 shadow-xl shadow-ink/10 sm:p-6">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-white/40">PROJECT PROGRESS</p>
                <h2 className="mt-1 text-xl font-extrabold text-white">所有專案進度</h2>
              </div>
              <span className="rounded-full bg-white/8 px-3 py-1 text-xs font-bold text-white/55">
                {projects.length} 個進行中
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project, projectIndex) => {
                const projectTasks = tasks.filter((task) => task.project === project.name);
                const projectFinished = projectTasks.filter((task) => task.done).length;
                const projectProgress = projectTasks.length
                  ? Math.round((projectFinished / projectTasks.length) * 100)
                  : 0;
                const pendingTasks = projectTasks.length - projectFinished;
                const nextMeeting = meetings.find((meeting) => meeting.project === project.name);
                return (
                  <div
                    key={project.id}
                    data-tour={projectIndex === 0 ? "project-progress" : undefined}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedProjectId(project.id);
                      setShowProjectProgress(true);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        setSelectedProjectId(project.id);
                        setShowProjectProgress(true);
                      }
                    }}
                    className={`group cursor-pointer rounded-2xl border bg-white/6 p-5 text-left transition hover:-translate-y-0.5 hover:bg-white/10 ${
                      selectedProject.id === project.id
                        ? "border-mint/45 ring-1 ring-mint/25"
                        : "border-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`size-2.5 shrink-0 rounded-full ${project.dot}`} />
                          <h3 className="truncate text-base font-extrabold text-white">{project.name}</h3>
                        </div>
                        <p className="mt-1 truncate text-xs text-white/45">{project.title}</p>
                      </div>
                      <span className="text-2xl font-black text-mint">{projectProgress}%</span>
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-mint" style={{ width: `${projectProgress}%` }} />
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs">
                      <span className={`font-bold ${pendingTasks ? "text-coral" : "text-mint"}`}>
                        {pendingTasks ? `${pendingTasks} 項待完成` : "任務皆已完成"}
                      </span>
                      <span className="flex items-center gap-1 text-white/45">
                        <Icon name="calendar" className="size-3.5" />
                        {nextMeeting?.options[0]?.label ?? "暫無會議"}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedProjectId(project.id);
                          setInviteCopied(false);
                          setShowInviteModal(true);
                        }}
                        className="flex items-center gap-1 text-[11px] font-bold text-white/50 hover:text-white"
                      >
                        <Icon name="users" className="size-3.5" />
                        {project.members} 位成員
                      </button>
                      <span className="flex items-center gap-1 text-[11px] font-extrabold text-mint">
                        查看進度
                        <Icon name="arrow" className="size-3 transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mb-6 rounded-3xl border border-ink/8 bg-white p-5 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-xl font-extrabold">專案資源</h2><p className="text-xs text-slate">Google Drive、文件與簡報連結・僅儲存於此裝置</p></div>
              <select aria-label="資源所屬專案" value={selectedProject.id} onChange={e => setSelectedProjectId(Number(e.target.value))} className="rounded-xl border border-ink/10 p-2 text-sm">{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            </div>
            <form className="flex flex-col gap-2 sm:flex-row" onSubmit={e => { e.preventDefault(); const f = e.currentTarget; const data = new FormData(f); const title = String(data.get("resourceTitle")||"").trim(); const url = googleLink(String(data.get("resourceUrl")||"")); if(!title || !url) { window.alert("請輸入名稱及有效的 Google 文件或 Drive HTTPS 連結"); return; } setResources(old => [...old,{id:Date.now(),projectId:selectedProject.id,title,url}]); f.reset(); }}>
              <input name="resourceTitle" required maxLength={100} placeholder="資源名稱" className="min-w-0 rounded-xl border border-ink/10 p-3 text-sm"/>
              <input name="resourceUrl" required type="url" placeholder="https://drive.google.com/..." className="min-w-0 flex-1 rounded-xl border border-ink/10 p-3 text-sm"/>
              <button type="submit" className="rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white">新增連結</button>
            </form>
            <div className="mt-4 space-y-2">
              {resources.filter(r => r.projectId === selectedProject.id).map(r => <div key={r.id} className="flex items-center gap-3 rounded-xl bg-canvas p-3"><Icon name="link" className="size-4 shrink-0 text-teal"/><a href={googleLink(r.url)||undefined} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-sm font-bold text-teal hover:underline">{r.title}</a><button type="button" aria-label={"移除 "+r.title} onClick={() => setResources(old => old.filter(x => x.id !== r.id))} className="text-xs text-slate">移除</button></div>)}
              {!resources.some(r => r.projectId === selectedProject.id) && <p className="text-sm text-slate">尚未新增資源。文件權限仍由 Google 管理。</p>}
            </div>
          </section>
          <div>
            <section className="rounded-3xl border border-ink/8 bg-white p-5 sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold tracking-widest text-slate">MY TASKS</p>
                  <h2 className="mt-1 text-xl font-extrabold">我的任務</h2>
                </div>
                <div className="flex rounded-xl bg-canvas p-1">
                  {(["全部", "待完成", "已完成"] as const).map((item) => (
                    <button
                      key={item}
                      onClick={() => setFilter(item)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        filter === item ? "bg-white text-ink shadow-sm" : "text-slate hover:text-ink"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-ink/8">
                {filteredTasks.map((task) => (
                  <div key={task.id} className="group flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <button
                      aria-label={task.done ? "標記為未完成" : "標記為完成"}
                      onClick={() => toggleTask(task.id)}
                      className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition ${
                        task.done ? "border-teal bg-teal text-white" : "border-ink/20 text-transparent hover:border-teal"
                      }`}
                    >
                      <Icon name="check" className="size-3.5" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-bold ${task.done ? "text-slate line-through" : ""}`}>{task.title}</p>
                      <p className="mt-1 flex items-center gap-2 text-xs text-slate">
                        {task.project}
                        {task.reminderHours && (
                          <span className="flex items-center gap-1 text-teal">
                            <Icon name="bell" className="size-3" />
                            {task.reminderText ?? "已設定提醒"}
                          </span>
                        )}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                        task.urgent && !task.done ? "bg-coral-light text-coral-dark" : "bg-canvas text-slate"
                      }`}
                    >
                      {task.date}
                      <a href={taskCalendar(task)} target="_blank" rel="noopener noreferrer" className="ml-2 font-bold text-teal hover:underline">Google 日曆</a>
                    </span>
                  </div>
                ))}
                {filteredTasks.length === 0 && <p className="py-12 text-center text-sm text-slate">這裡還沒有任務</p>}
              </div>
            </section>

          </div>
        </div>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-ink/8 bg-white/95 px-2 py-2 backdrop-blur lg:hidden">
        {navItems.map((item) => (
          <button
            key={item.label}
            data-tour={`nav-${item.label}`}
            onClick={() => {
              setActiveNav(item.label);
              if (item.label === "我的任務") setTaskProjectViewId(null);
              if (item.label === "聊天室") setChatProjectViewId(null);
              if (item.label === "會議") setMeetingFilterIds([]);
            }}
            className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-bold ${
              activeNav === item.label ? "bg-mint/50 text-ink" : "text-slate"
            }`}
          >
            <Icon name={item.icon} className="size-5" />
            {item.label}
          </button>
        ))}
      </nav>

      {tourStep !== null && (
        <FirstUseTour
          step={tourStep}
          onBack={() => setTourStep((current) => Math.max(0, (current ?? 0) - 1))}
          onNext={() => {
            if (tourStep === tourSteps.length - 1) finishTour();
            else setTourStep(tourStep + 1);
          }}
          onClose={finishTour}
        />
      )}

      {showChatRoomModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-5 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && setShowChatRoomModal(false)}
        >
          <form onSubmit={createChatRoom} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-teal">NEW CHAT ROOM</p>
                <h2 className="mt-1 text-2xl font-extrabold">新增聊天室</h2>
                <p className="mt-2 text-sm text-slate">{selectedProject.name}・選擇要加入的組員</p>
              </div>
              <button
                type="button"
                aria-label="關閉"
                onClick={() => setShowChatRoomModal(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas text-slate"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <label className="mb-2 block text-sm font-bold" htmlFor="chat-room-name">聊天室名稱</label>
            <input
              autoFocus
              id="chat-room-name"
              value={chatRoomName}
              onChange={(event) => setChatRoomName(event.target.value)}
              placeholder="例如：簡報製作小組"
              className="mb-5 w-full rounded-xl border border-ink/12 bg-canvas px-4 py-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-mint"
            />

            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold">參加成員</p>
              <span className="text-xs font-bold text-teal">已選 {chatRoomMembers.length} 人</span>
            </div>
            <label className="mb-2 flex cursor-pointer items-center gap-3 rounded-xl bg-mint/35 p-3 text-sm font-extrabold">
              <input
                type="checkbox"
                checked={chatRoomMembers.length === workspaceMembers.length}
                onChange={(event) =>
                  setChatRoomMembers(event.target.checked ? workspaceMembers.map((member) => member.id) : [])
                }
                className="size-4 accent-teal"
              />
              <Icon name="users" className="size-4 text-teal" />
              全選所有組員
            </label>

            <div className="grid gap-2 sm:grid-cols-2">
              {workspaceMembers.map((member) => {
                const selected = chatRoomMembers.includes(member.id);
                return (
                  <label
                    key={member.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${
                      selected ? "border-teal/30 bg-canvas" : "border-ink/8"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        setChatRoomMembers((current) =>
                          selected ? current.filter((id) => id !== member.id) : [...current, member.id],
                        )
                      }
                      className="size-4 accent-teal"
                    />
                    <Avatar initials={member.initials} color={`${member.color} text-ink`} />
                    <span className="text-sm font-bold">{member.name}</span>
                  </label>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={!chatRoomName.trim() || chatRoomMembers.length < 2}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="chat" className="size-4" />
              建立聊天室
            </button>
            <p className="mt-2 text-center text-xs text-slate">請輸入名稱並至少選擇 2 位成員</p>
          </form>
        </div>
      )}

      {showSubgroupModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-5 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && setShowSubgroupModal(false)}
        >
          <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-teal">{selectedProject.name}・SUBGROUPS</p>
                <h2 className="mt-1 text-2xl font-extrabold">管理子小組</h2>
                <p className="mt-2 text-sm text-slate">建立一次後，即可套用到會議、備忘錄與聊天室。</p>
              </div>
              <button
                aria-label="關閉"
                onClick={() => setShowSubgroupModal(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas text-slate"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <div className="mb-6 grid grid-cols-2 rounded-xl bg-canvas p-1">
              <button
                type="button"
                onClick={() => {
                  setShowSubgroupModal(false);
                  setShowInviteModal(true);
                }}
                className="flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold text-slate transition hover:bg-white hover:text-ink"
              >
                <Icon name="link" className="size-4" />
                邀請成員
              </button>
              <button
                type="button"
                aria-current="page"
                className="flex items-center justify-center gap-2 rounded-lg bg-white px-3 py-2.5 text-sm font-extrabold text-ink shadow-sm"
              >
                <Icon name="users" className="size-4 text-teal" />
                管理子小組
              </button>
            </div>

            {projectSubgroups.length > 0 && (
              <div className="mb-7 space-y-3">
                {projectSubgroups.map((group) => (
                  <div key={group.id} className="flex items-center justify-between rounded-2xl bg-canvas p-4">
                    <div>
                      <p className="text-sm font-extrabold">{group.name}</p>
                      <div className="mt-2 flex -space-x-2">
                        {workspaceMembers
                          .filter((member) => group.memberIds.includes(member.id))
                          .map((member) => (
                            <Avatar
                              key={member.id}
                              initials={member.initials}
                              color={`border-2 border-canvas ${member.color} text-ink`}
                            />
                          ))}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-teal">{group.memberIds.length} 位成員</span>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={createSubgroup} className="rounded-2xl border border-ink/8 p-5">
              <p className="mb-4 text-sm font-extrabold">建立新的子小組</p>
              <label className="mb-2 block text-sm font-bold" htmlFor="subgroup-name">小組名稱</label>
              <input
                id="subgroup-name"
                value={subgroupName}
                onChange={(event) => setSubgroupName(event.target.value)}
                placeholder="例如：訪談小組"
                className="mb-4 w-full rounded-xl border border-ink/12 bg-canvas px-4 py-3 text-sm outline-none focus:border-teal"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                {workspaceMembers.map((member) => {
                  const checked = subgroupDraftMembers.includes(member.id);
                  return (
                    <label key={member.id} className="flex cursor-pointer items-center gap-3 rounded-xl bg-canvas p-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSubgroupDraftMembers((current) =>
                            checked ? current.filter((id) => id !== member.id) : [...current, member.id],
                          )
                        }
                        className="size-4 accent-teal"
                      />
                      <Avatar initials={member.initials} color={`${member.color} text-ink`} />
                      <span className="text-sm font-bold">{member.name}</span>
                    </label>
                  );
                })}
              </div>
              <button
                type="submit"
                disabled={!subgroupName.trim() || subgroupDraftMembers.length < 2}
                className="mt-5 w-full rounded-xl bg-ink py-3 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                建立子小組
              </button>
              <p className="mt-2 text-center text-xs text-slate">請輸入名稱並至少選擇 2 位成員</p>
            </form>
          </section>
        </div>
      )}

      {showProjectProgress && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-5 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && setShowProjectProgress(false)}
        >
          <section className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-canvas p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-widest text-teal">{selectedProject.name}・TEAM PROGRESS</p>
                <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">{selectedProject.title}</h2>
                <p className="mt-2 text-sm text-slate">查看每位組員負責的子任務與目前完成進度。</p>
              </div>
              <button
                type="button"
                aria-label="關閉"
                onClick={() => {
                  setShowProjectSettings(false);
                  setShowProjectProgress(false);
                }}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-slate shadow-sm transition hover:text-ink"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <div className="mb-6 rounded-3xl bg-ink p-5 text-white sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold tracking-widest text-white/45">TEAM OVERVIEW</p>
                  <p className="mt-2 text-xl font-extrabold">小組整體完成度</p>
                  <p className="mt-1 text-sm text-white/55">
                    已完成 {completedMemberSubtasks} / {allMemberSubtasks.length} 項子任務
                  </p>
                </div>
                <p className="text-4xl font-black text-mint">{teamProgress}%</p>
              </div>
              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-mint" style={{ width: `${teamProgress}%` }} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {workspaceMembers.map((member) => {
                const work = memberSubtasks.find((item) => item.memberId === member.id);
                const memberTasks = work?.tasks ?? [];
                const memberFinished = memberTasks.filter((task) => task.done).length;
                const memberProgress = memberTasks.length
                  ? Math.round((memberFinished / memberTasks.length) * 100)
                  : 0;
                return (
                  <article key={member.id} className="rounded-3xl border border-ink/8 bg-white p-5">
                    <div className="mb-5 flex items-center gap-3">
                      <Avatar initials={member.initials} color={`${member.color} text-ink`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold">{member.name}</h3>
                          {member.id === "yl" && (
                            <span className="rounded-full bg-mint/50 px-2 py-0.5 text-[10px] font-bold text-teal">
                              組長
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate">{memberFinished} / {memberTasks.length} 項完成</p>
                      </div>
                      <span className="text-lg font-black text-teal">{memberProgress}%</span>
                    </div>

                    <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-canvas">
                      <div
                        className={`h-full rounded-full ${memberProgress === 100 ? "bg-teal" : member.color}`}
                        style={{ width: `${memberProgress}%` }}
                      />
                    </div>

                    <div className="space-y-2">
                      {memberTasks.map((task) => (
                        <div key={task.title} className="flex items-center gap-3 rounded-xl bg-canvas/70 px-3 py-2.5">
                          <span
                            className={`grid size-5 shrink-0 place-items-center rounded-full ${
                              task.done ? "bg-teal text-white" : "border-2 border-ink/15 text-transparent"
                            }`}
                          >
                            <Icon name="check" className="size-3" />
                          </span>
                          <span className={`text-xs font-semibold ${task.done ? "text-slate line-through" : "text-ink"}`}>
                            {task.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-8 border-t border-ink/8 pt-5">
              <button
                type="button"
                onClick={() => setShowProjectSettings((open) => !open)}
                className="flex items-center gap-2 text-xs font-bold text-slate transition hover:text-ink"
              >
                <Icon name="arrow" className={`size-3.5 transition ${showProjectSettings ? "rotate-90" : ""}`} />
                專案設定
              </button>
              {showProjectSettings && (
                <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-coral/20 bg-coral-light/35 p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-extrabold text-coral-dark">刪除這個專案</p>
                    <p className="mt-1 text-xs leading-5 text-slate">
                      專案完成且不再需要時才使用。所有相關內容都會永久移除。
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={projects.length <= 1}
                    onClick={() => {
                      setDeleteProjectText("");
                      setShowDeleteProjectConfirm(true);
                    }}
                    className="shrink-0 rounded-xl border border-coral/35 bg-white px-4 py-2.5 text-xs font-extrabold text-coral-dark transition hover:bg-coral-light disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    刪除專案
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {showDeleteProjectConfirm && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/65 p-5 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-coral-light text-coral-dark">
              <Icon name="close" className="size-5" />
            </span>
            <p className="text-xs font-bold tracking-widest text-coral-dark">DELETE PROJECT</p>
            <h2 className="mt-1 text-2xl font-extrabold">確定要刪除這個專案嗎？</h2>
            <p className="mt-2 text-sm font-bold text-coral-dark">即將刪除：{selectedProject.name}</p>
            <p className="mt-3 text-sm leading-6 text-slate">
              刪除後，這個專案的任務、會議、備忘錄、聊天室訊息與子小組都會一起移除，而且無法復原。
            </p>

            <label className="mb-2 mt-6 block text-sm font-bold" htmlFor="delete-project-confirm">
              輸入「{selectedProject.name}」以確認
            </label>
            <input
              autoFocus
              id="delete-project-confirm"
              value={deleteProjectText}
              onChange={(event) => setDeleteProjectText(event.target.value)}
              placeholder={selectedProject.name}
              className="w-full rounded-xl border border-coral/35 bg-coral-light/40 px-4 py-3 text-sm outline-none focus:border-coral-dark focus:ring-2 focus:ring-coral/25"
            />

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setDeleteProjectText("");
                  setShowDeleteProjectConfirm(false);
                }}
                className="rounded-xl border border-ink/10 px-5 py-3 text-sm font-bold text-slate transition hover:text-ink"
              >
                取消
              </button>
              <button
                type="button"
                onClick={deleteCurrentProject}
                disabled={deleteProjectText !== selectedProject.name}
                className="rounded-xl bg-coral-dark px-5 py-3 text-sm font-extrabold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35"
              >
                永久刪除專案
              </button>
            </div>
          </section>
        </div>
      )}

      {showInviteModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-5 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && setShowInviteModal(false)}
        >
          <section className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-teal">MEMBER MANAGEMENT</p>
                <h2 className="mt-1 text-2xl font-extrabold">成員管理</h2>
                <p className="mt-2 text-sm text-slate">{selectedProject.name}</p>
              </div>
              <button
                type="button"
                aria-label="關閉"
                onClick={() => setShowInviteModal(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas text-slate transition hover:text-ink"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <div className="mb-6 grid grid-cols-2 rounded-xl bg-canvas p-1">
              <button
                type="button"
                className="flex items-center justify-center gap-2 rounded-lg bg-white px-3 py-2.5 text-sm font-extrabold text-ink shadow-sm"
              >
                <Icon name="link" className="size-4 text-teal" />
                邀請成員
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInviteModal(false);
                  setShowSubgroupModal(true);
                }}
                className="flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold text-slate transition hover:bg-white hover:text-ink"
              >
                <Icon name="users" className="size-4" />
                管理子小組
              </button>
            </div>

            <div className="rounded-2xl bg-mint/35 p-5">
              <span className="mb-4 grid size-11 place-items-center rounded-2xl bg-white text-teal shadow-sm">
                <Icon name="link" />
              </span>
              <h3 className="text-base font-extrabold">分享專案邀請連結</h3>
              <p className="mt-2 text-sm leading-6 text-slate">
                此連結僅供介面展示，目前尚未支援跨帳號加入或資料共享。
              </p>
            </div>

            <label className="mb-2 mt-6 block text-sm font-bold" htmlFor="invite-link">邀請連結</label>
            <div className="flex overflow-hidden rounded-xl border border-ink/12 bg-canvas focus-within:border-teal">
              <input
                readOnly
                id="invite-link"
                value={inviteLink}
                onFocus={(event) => event.target.select()}
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-slate outline-none"
              />
              <button
                type="button"
                onClick={copyInviteLink}
                className={`shrink-0 border-l border-ink/10 px-4 text-sm font-extrabold transition ${
                  inviteCopied ? "bg-mint text-teal" : "bg-white text-ink hover:bg-mint/30"
                }`}
              >
                {inviteCopied ? "已複製" : "複製"}
              </button>
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl border border-ink/8 p-4">
              <Icon name="users" className="mt-0.5 size-4 shrink-0 text-teal" />
              <div>
                <p className="text-sm font-bold">未來多人協作功能</p>
                <p className="mt-1 text-xs leading-5 text-slate">
                  正式多人協作完成後，組員將能共享任務、會議及討論紀錄。
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="rounded-xl border border-ink/10 px-5 py-3 text-sm font-bold text-slate transition hover:border-ink/25 hover:text-ink"
              >
                完成
              </button>
              <button
                type="button"
                onClick={shareInviteLink}
                className="flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-extrabold text-white transition hover:bg-ink-soft"
              >
                <Icon name="link" className="size-4" />
                分享邀請連結
              </button>
            </div>
          </section>
        </div>
      )}

      {showMeetingModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-5 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && setShowMeetingModal(false)}
        >
          <form
            onSubmit={createMeeting}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-7 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-teal">NEW MEETING</p>
                <h2 className="mt-1 text-2xl font-extrabold">建立新會議</h2>
                <p className="mt-2 text-sm text-slate">{meetingProject.name}・建立後開放組員票選</p>
              </div>
              <button
                type="button"
                aria-label="關閉"
                onClick={() => setShowMeetingModal(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas text-slate transition hover:text-ink"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <label className="mb-2 block text-sm font-bold" htmlFor="meeting-project">所屬專案</label>
            <select
              id="meeting-project"
              value={meetingProjectId}
              onChange={(event) => {
                setMeetingProjectId(Number(event.target.value));
                setMeetingParticipantIds(workspaceMembers.map((member) => member.id));
              }}
              className="mb-5 w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-mint"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>

            <label className="mb-2 block text-sm font-bold" htmlFor="meeting-title">會議名稱</label>
            <input
              autoFocus
              required
              id="meeting-title"
              name="title"
              placeholder="例如：期末成果簡報討論"
              className="mb-5 w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm outline-none transition placeholder:text-slate/60 focus:border-teal focus:ring-2 focus:ring-mint"
            />

            <label className="mb-2 block text-sm font-bold" htmlFor="meeting-topic">討論主題</label>
            <textarea
              id="meeting-topic"
              name="topic"
              placeholder={"簡單列出這次要討論的內容⋯\n例如：確認簡報架構、分配報告段落"}
              className="mb-6 min-h-28 w-full resize-y rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate/60 focus:border-teal focus:ring-2 focus:ring-mint"
            />

            <p className="mb-2 text-sm font-bold">時間票選方式</p>
            <div className="mb-4 grid grid-cols-2 gap-2">
              {(["grid","fixed"] as const).map(mode=><button key={mode} type="button" aria-pressed={meetingMode===mode} onClick={()=>setMeetingMode(mode)} className={"rounded-xl border p-3 text-left text-sm "+(meetingMode===mode?"border-teal bg-mint/35":"border-ink/10")}><strong>{mode==="grid"?"自由框選時間":"指定時段票選"}</strong><span className="mt-1 block text-xs text-slate">{mode==="grid"?"找出大家共同空檔":"從已提出的時間中複選"}</span></button>)}
            </div>
            <div hidden={meetingMode!=="grid"}>
            <p className="mb-2 text-sm font-bold">候選日期與每日時間（最多 7 天）</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label>開始日期<input required={meetingMode==="grid"} type="date" disabled={meetingMode!=="grid"} name="firstDate" className="block w-full rounded-lg border p-2"/></label>
              <label>結束日期<input required={meetingMode==="grid"} type="date" disabled={meetingMode!=="grid"} name="lastDate" className="block w-full rounded-lg border p-2"/></label>
              <label>每日開始<select name="startHour" defaultValue="10" className="block w-full rounded-lg border p-2">{Array.from({length:24},(_,i)=><option key={i} value={i}>{i}:00</option>)}</select></label>
              <label>每日結束<select name="endHour" defaultValue="25" className="block w-full rounded-lg border p-2">{Array.from({length:25},(_,i)=><option key={i} value={i+1}>{i+1}:00{i+1>24?"（隔日）":""}</option>)}</select></label>
            </div>

            </div>
            <div hidden={meetingMode!=="fixed"} className="space-y-2">
              <p className="text-sm font-bold">候選時間（至少兩個不同時段）</p>
              {Array.from({length:candidateCount},(_,i)=><label key={i} className="flex items-center gap-2 rounded-xl border border-ink/10 p-3 text-sm"><span>{i+1}.</span><input type="datetime-local" name={"slot"+i} disabled={meetingMode!=="fixed"} required={meetingMode==="fixed"&&i<2} className="min-w-0 flex-1 bg-transparent"/>{i>=2&&<span className="text-xs text-slate">選填</span>}</label>)}
              {candidateCount<8&&<button type="button" onClick={()=>setCandidateCount(n=>n+1)} className="text-sm font-bold text-teal">＋ 新增候選時間</button>}
              <p className="text-xs text-slate">可複選；日曆連結預設會議長度一小時。</p>
            </div>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">參加成員</p>
                  <p className="mt-1 text-xs text-slate">勾選要邀請參加這場會議的組員</p>
                </div>
                <span className="text-xs font-bold text-teal">
                  已選 {meetingParticipantIds.length} 人
                </span>
              </div>
              {meetingProjectSubgroups.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {meetingProjectSubgroups.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setMeetingParticipantIds(group.memberIds)}
                      className="rounded-full border border-teal/20 bg-mint/25 px-3 py-1.5 text-xs font-bold text-teal hover:bg-mint/55"
                    >
                      <Icon name="users" className="mr-1 inline size-3" />
                      {group.name}
                    </button>
                  ))}
                </div>
              )}

              <label className="mb-2 flex cursor-pointer items-center gap-3 rounded-xl bg-mint/35 p-3 text-sm font-extrabold">
                <input
                  type="checkbox"
                  checked={meetingParticipantIds.length === workspaceMembers.length}
                  onChange={(event) =>
                    setMeetingParticipantIds(event.target.checked ? workspaceMembers.map((member) => member.id) : [])
                  }
                  className="size-4 accent-teal"
                />
                <Icon name="users" className="size-4 text-teal" />
                全選所有組員
              </label>

              <div className="grid gap-2 sm:grid-cols-2">
                {workspaceMembers.map((member) => {
                  const selected = meetingParticipantIds.includes(member.id);
                  return (
                    <label
                      key={member.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                        selected ? "border-teal/35 bg-canvas" : "border-ink/8 bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() =>
                          setMeetingParticipantIds((current) =>
                            current.includes(member.id)
                              ? current.filter((id) => id !== member.id)
                              : [...current, member.id],
                          )
                        }
                        className="size-4 accent-teal"
                      />
                      <Avatar initials={member.initials} color={`${member.color} text-ink`} />
                      <span className="text-sm font-bold">{member.name}</span>
                      {member.id === "yl" && <span className="ml-auto text-[10px] text-slate">你</span>}
                    </label>
                  );
                })}
              </div>
              {!meetingParticipantIds.length && (
                <p className="mt-2 text-xs font-semibold text-coral-dark">請至少選擇一位參加成員</p>
              )}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-lilac/35 p-4">
              <Icon name="users" className="mt-0.5 size-4 shrink-0 text-teal" />
              <p className="text-xs leading-5 text-slate">
                會議建立後，受邀成員能看到討論主題並票選有空的時間；最高票時段會自動標示。
              </p>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowMeetingModal(false)}
                className="rounded-xl border border-ink/10 px-5 py-3 text-sm font-bold text-slate transition hover:border-ink/25 hover:text-ink"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={!meetingParticipantIds.length}
                className="flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-extrabold text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon name="calendar" className="size-4" />
                建立並開始票選
              </button>
            </div>
          </form>
        </div>
      )}

      {showTaskModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-5 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && setShowTaskModal(false)}
        >
          <form onSubmit={addTask} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-teal">QUICK ADD</p>
                <h2 className="mt-1 text-2xl font-extrabold">新增一項任務</h2>
              </div>
              <button
                type="button"
                aria-label="關閉"
                onClick={() => setShowTaskModal(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas text-slate hover:text-ink"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>
            <label className="mb-2 block text-sm font-bold" htmlFor="task-title">任務名稱</label>
            <input
              autoFocus
              id="task-title"
              name="title"
              placeholder="例如：完成訪談逐字稿"
              className="mb-5 w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm outline-none transition placeholder:text-slate/60 focus:border-teal focus:ring-2 focus:ring-mint"
            />
            <label className="mb-2 block text-sm font-bold" htmlFor="task-project">所屬專案</label>
            <select
              id="task-project"
              name="project"
              className="mb-7 w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm outline-none focus:border-teal"
              defaultValue={selectedProject.name}
            >
              {projects.map((project) => (
                <option key={project.id}>{project.name}</option>
              ))}
            </select>
            <div className="mb-7">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold">負責組員</p>
                <span className="text-xs font-bold text-teal">已選 {taskAssigneeIds.length} 人</span>
              </div>
              <label className="mb-2 flex cursor-pointer items-center gap-3 rounded-xl bg-mint/35 p-3 text-sm font-extrabold">
                <input
                  type="checkbox"
                  checked={taskAssigneeIds.length === workspaceMembers.length}
                  onChange={(event) =>
                    setTaskAssigneeIds(event.target.checked ? workspaceMembers.map((member) => member.id) : [])
                  }
                  className="size-4 accent-teal"
                />
                <Icon name="users" className="size-4 text-teal" />
                全選所有組員
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {workspaceMembers.map((member) => {
                  const selected = taskAssigneeIds.includes(member.id);
                  return (
                    <label
                      key={member.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${
                        selected ? "border-teal/30 bg-canvas" : "border-ink/8"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() =>
                          setTaskAssigneeIds((current) =>
                            selected ? current.filter((id) => id !== member.id) : [...current, member.id],
                          )
                        }
                        className="size-4 accent-teal"
                      />
                      <Avatar initials={member.initials} color={`${member.color} text-ink`} />
                      <span className="text-sm font-bold">{member.name}</span>
                    </label>
                  );
                })}
              </div>
              {!taskAssigneeIds.length && (
                <p className="mt-2 text-xs font-semibold text-coral-dark">請至少選擇一位負責組員</p>
              )}
            </div>
            <div className="mb-7 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold" htmlFor="task-deadline">截止日期（DDL）</label>
                <input
                  required
                  id="task-deadline"
                  name="deadline"
                  type="date"
                  className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm outline-none transition focus:border-teal focus:ring-2 focus:ring-mint"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold" htmlFor="task-reminder">提前多久提醒</label>
                <div className="flex rounded-xl border border-ink/15 bg-canvas transition focus-within:border-teal focus-within:ring-2 focus-within:ring-mint">
                  <input
                    id="task-reminder"
                    name="reminderAmount"
                    type="number"
                    min="0.5"
                    step="0.5"
                    placeholder="例如 2"
                    aria-label="提前提醒數值"
                    className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-slate/60"
                  />
                  <select
                    name="reminderUnit"
                    aria-label="提醒時間單位"
                    defaultValue="day"
                    className="border-l border-ink/10 bg-transparent px-3 text-sm font-semibold text-teal outline-none"
                  >
                    <option value="hour">小時前</option>
                    <option value="day">天前</option>
                    <option value="week">週前</option>
                  </select>
                </div>
                <p className="mt-2 text-xs text-slate">留空代表不提醒</p>
              </div>
            </div>
            <div className="mb-6 flex items-start gap-3 rounded-2xl bg-mint/30 p-4">
              <Icon name="bell" className="mt-0.5 size-4 shrink-0 text-teal" />
              <p className="text-xs leading-5 text-slate">
                到達提醒時間時，若任務仍未完成，Collog 會在提醒中心通知你；允許瀏覽器通知後也會同步顯示系統通知。
              </p>
            </div>
            <button
              disabled={!taskAssigneeIds.length}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3.5 text-sm font-extrabold text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="plus" className="size-4" />
              建立任務
            </button>
          </form>
        </div>
      )}

      {showProjectModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-5 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && setShowProjectModal(false)}
        >
          <form onSubmit={createProject} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-teal">NEW PROJECT</p>
                <h2 className="mt-1 text-2xl font-extrabold">建立新專案</h2>
                <p className="mt-2 text-sm text-slate">先填寫基本資訊，建立本機專案。</p>
              </div>
              <button
                type="button"
                aria-label="關閉"
                onClick={() => setShowProjectModal(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas text-slate transition hover:text-ink"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <label className="mb-2 block text-sm font-bold" htmlFor="project-name">專案名稱</label>
            <input
              autoFocus
              required
              id="project-name"
              name="name"
              placeholder="例如：社會學期末報告"
              className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm outline-none transition placeholder:text-slate/60 focus:border-teal focus:ring-2 focus:ring-mint"
            />

            <label className="mb-2 mt-5 block text-sm font-bold" htmlFor="project-title">專案主題</label>
            <input
              id="project-title"
              name="title"
              placeholder="簡短描述這次小組要完成的內容"
              className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm outline-none transition placeholder:text-slate/60 focus:border-teal focus:ring-2 focus:ring-mint"
            />

            <div className="mt-6 rounded-2xl bg-mint/35 p-4">
              <div className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-teal">
                  <Icon name="link" className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold">邀請功能展示</p>
                  <p className="mt-1 text-xs leading-5 text-slate">系統會為專案準備任務、會議與討論紀錄空間，不需要額外設定流程。</p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowProjectModal(false)}
                className="rounded-xl border border-ink/10 px-5 py-3 text-sm font-bold text-slate transition hover:border-ink/25 hover:text-ink"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-extrabold text-white transition hover:bg-ink-soft"
              >
                <Icon name="plus" className="size-4" />
                建立專案
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
