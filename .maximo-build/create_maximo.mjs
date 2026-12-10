import fs from 'node:fs/promises';
import path from 'node:path';
const { Presentation, PresentationFile } = await import('file:///C:/Users/FAFALI/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs');

const W = 1280, H = 720;
const C = { navy:'#08111F', panel:'#101C2B', panel2:'#142337', white:'#F4F7FB', muted:'#B7C5D4', cyan:'#53D3E0', blue:'#5C8DFF', lime:'#B9E769', line:'#263B52', dark:'#0B1522' };
const FONT='Arial';
const ppt=Presentation.create({slideSize:{width:W,height:H}});
ppt.theme.defaultFont=FONT;

function shape(slide, geom, pos, fill='none', stroke='none', sw=0, radius){
  return slide.shapes.add({geometry:geom,position:pos,fill,line:{style:'solid',fill:stroke,width:sw},...(radius?{borderRadius:radius}:{})});
}
function text(slide, txt, pos, size, color=C.white, bold=false, opts={}){
  const s=shape(slide,'textbox',pos,'none');
  s.text.defaultTextStyle={fontSize:size,typeface:FONT,color,bold,verticalAlignment:opts.valign||'middle',alignment:opts.align||'left',wrap:true,...(opts.style||{})};
  s.text.set(txt);
  return s;
}
function addDot(slide,x,y,r,color){shape(slide,'ellipse',{left:x-r,top:y-r,width:r*2,height:r*2},color);}
function base(title,kicker='MAXIMO 101',sub=''){
 const s=ppt.slides.add();
  s.background.fill=C.navy;
  // Editorial left rail and top rule, kept subtle to leave room for content.
  shape(s,'rect',{left:0,top:0,width:9,height:H},C.cyan);
  text(s,kicker,{left:66,top:35,width:400,height:26},13,C.cyan,true);
  text(s,title,{left:66,top:76,width:1145,height:58},34,C.white,true);
  if(sub) text(s,sub,{left:68,top:135,width:1120,height:38},17,C.muted,false);
  shape(s,'rect',{left:66,top:678,width:1148,height:1},C.line);
  text(s,'IBM MAXIMO  •  BEGINNER GUIDE',{left:68,top:684,width:430,height:20},10,'#7F93A9',true);
  text(String(ppt.slides.items.length).padStart(2,'0'),{left:1170,top:684,width:42,height:20},10,'#7F93A9',true,{align:'right'});
  return s;
}
function sectionLabel(s,label,x,y,w=300){text(s,label.toUpperCase(),{left:x,top:y,width:w,height:24},12,C.cyan,true);}
function bullet(s,items,x,y,w,lineGap=56,size=18,color=C.white){
  items.forEach((it,i)=>{addDot(s,x+6,y+i*lineGap+13,3,C.cyan);text(s,it,{left:x+24,top:y+i*lineGap,width:w-24,height:lineGap-5},size,color,false,{valign:'top'});});
}
function note(s,urls){s.speakerNotes.text='Sources:\n'+urls.map(([name,url])=>`${name}: ${url}`).join('\n');}

// 1 — cover
{
 const s=ppt.slides.add(); s.background.fill=C.navy;
 shape(s,'rect',{left:0,top:0,width:9,height:H},C.cyan);
 // Native editable geometry: abstract equipment rings/asset marker.
 shape(s,'ellipse',{left:804,top:84,width:365,height:365},'none','#24415D',3);
 shape(s,'ellipse',{left:850,top:130,width:273,height:273},'none','#2A5870',2);
 shape(s,'ellipse',{left:915,top:195,width:143,height:143},C.panel2,'#53D3E0',2);
 shape(s,'rect',{left:978,top:256,width:18,height:18},C.lime);
 shape(s,'rect',{left:0,top:543,width:1280,height:177},'#0C1725');
 text(s,'IBM MAXIMO',{left:78,top:85,width:655,height:86},56,C.white,true);
 text(s,'Core features and beginner setup',{left:80,top:185,width:680,height:64},30,C.cyan,true);
 text(s,'A practical introduction to asset and maintenance management',{left:82,top:274,width:700,height:42},19,C.muted,false);
 shape(s,'rect',{left:82,top:355,width:100,height:4},C.lime);
 text(s,'Start with Maximo Manage. Add suite applications when the need is clear.',{left:82,top:386,width:630,height:65},19,C.white,false);
 text(s,'A plain-language guide for new users and project teams',{left:82,top:582,width:750,height:30},15,C.muted,false);
 text(s,'PRODUCT OVERVIEW  /  2026',{left:82,top:632,width:400,height:20},11,'#7F93A9',true);
 note(s,[['IBM Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview']]);
}

// 2 — product map
{
 const s=base('What Maximo is','PRODUCT MAP','Maximo helps teams manage physical assets and the work that keeps them available.');
 text(s,'Enterprise asset management (EAM)',{left:70,top:198,width:620,height:40},23,C.white,true);
 text(s,'A shared record of assets, locations, maintenance history, materials, and work.',{left:70,top:247,width:580,height:76},19,C.muted,false,{valign:'top'});
 shape(s,'rect',{left:70,top:365,width:540,height:2},C.line);
 text(s,'Maximo Application Suite (MAS)',{left:70,top:395,width:620,height:40},22,C.white,true);
 text(s,'The suite groups applications for asset management, monitoring, health, inspection, and related tasks. Organizations deploy the applications they need.',{left:70,top:444,width:590,height:105},18,C.muted,false,{valign:'top'});
 // Layered suite diagram, native and editable.
 shape(s,'rect',{left:760,top:203,width:405,height:354},C.panel,'#24415D',1);
 text(s,'MAXIMO APPLICATION SUITE',{left:790,top:224,width:345,height:28},13,C.cyan,true);
 shape(s,'rect',{left:790,top:277,width:345,height:93},C.panel2,C.cyan,2);
 text(s,'MAXIMO MANAGE',{left:814,top:290,width:305,height:30},19,C.white,true);
 text(s,'Assets • Work • Inventory • PM',{left:814,top:329,width:305,height:26},15,C.muted,false);
 text(s,'OPTIONAL SUITE APPLICATIONS',{left:792,top:396,width:340,height:22},11,'#91A6BB',true);
 text(s,'Monitor   Health   Predict   Mobile',{left:792,top:432,width:345,height:38},16,C.white,false);
 text(s,'Availability depends on your version, entitlement, and deployment.',{left:792,top:494,width:345,height:40},13,C.muted,false,{valign:'top'});
 note(s,[['IBM Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],['IBM Maximo Application Suite applications','https://www.ibm.com/docs/en/masv-and-l/cd?topic=applications-industry-solutions-add-ons-tools']]);
}

// 3 — feature set
{
 const s=base('Core features in Maximo Manage','CORE FEATURES','The everyday maintenance loop connects asset records, work orders, planned maintenance, and materials.');
 const cols=[
  {x:72,n:'01',h:'Asset & location records',b:'Identify equipment, place it in a hierarchy, and track status, meter readings, and maintenance cost.'},
  {x:360,n:'02',h:'Work management',b:'Record requests, create work orders, plan tasks and labor, assign work, then record actuals and history.'},
  {x:648,n:'03',h:'Preventive maintenance',b:'Schedule recurring or meter-based maintenance and generate planned work orders.'},
  {x:936,n:'04',h:'Inventory & purchasing',b:'Track spare parts, storerooms, reorder points, requisitions, receipts, issues, and transfers.'},
 ];
 cols.forEach((c,i)=>{
   text(s,c.n,{left:c.x,top:220,width:60,height:42},27,i===0?C.lime:C.cyan,true);
   shape(s,'rect',{left:c.x,top:276,width:238,height:2},i===0?C.lime:C.line);
   text(s,c.h,{left:c.x,top:298,width:238,height:65},19,C.white,true,{valign:'top'});
   text(s,c.b,{left:c.x,top:377,width:238,height:165},16,C.muted,false,{valign:'top'});
 });
 text(s,'Supporting tools can include workflow, safety plans, inspections, reporting, and mobile access, depending on your setup.',{left:73,top:578,width:1082,height:44},16,C.white,false);
 note(s,[['Assets module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-assets-module'],['Work Orders module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-work-orders-module'],['Inventory module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-inventory-module'],['Preventive maintenance overview','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-preventive-maintenance-module']]);
}

// 4 — workflow
{
 const s=base('How maintenance flows through Maximo','WORKFLOW','A work order ties the asset, planned work, people, materials, and completed history together.');
 const steps=[
  ['REQUEST','Problem or planned job'],['PLAN','Tasks, labor, parts'],['APPROVE','Priority and authorization'],['SCHEDULE','People and timing'],['EXECUTE','Complete and report'],['LEARN','History informs next plan']
 ];
 const sx=[70,268,466,664,862,1060], sy=271;
 steps.forEach((a,i)=>{
   shape(s,'ellipse',{left:sx[i],top:sy,width:142,height:142},i===4?C.panel2:C.panel,i===4?C.cyan:C.line,i===4?3:2);
   text(s,String(i+1).padStart(2,'0'),{left:sx[i],top:sy+16,width:142,height:25},13,i===4?C.lime:C.cyan,true,{align:'center'});
   text(s,a[0],{left:sx[i]+7,top:sy+50,width:128,height:32},15,C.white,true,{align:'center'});
   text(s,a[1],{left:sx[i]-17,top:sy+163,width:176,height:55},14,C.muted,false,{align:'center',valign:'top'});
   if(i<steps.length-1){
     shape(s,'rect',{left:sx[i]+147,top:sy+70,width:44,height:2},'#49657E');
     shape(s,'chevron',{left:sx[i]+180,top:sy+61,width:14,height:20},C.cyan);
   }
 });
 shape(s,'rect',{left:72,top:525,width:1126,height:70},'#102336');
 text(s,'Begin with one work type, such as corrective maintenance, and follow it from request to closeout.',{left:98,top:538,width:1070,height:42},18,C.white,false);
 note(s,[['Work order management','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=work-order-management'],['Work Orders module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-work-orders-module']]);
}

// 5 — role view
{
 const s=base('Who uses Maximo','PEOPLE & PERMISSIONS','People see different applications and actions based on their role and security permissions.');
 const roles=[
  {y:207,role:'REQUESTER',task:'Reports a problem or asks for service',data:'Location • asset • problem details'},
  {y:299,role:'TECHNICIAN',task:'Performs assigned work and records actuals',data:'Tasks • labor • materials • findings'},
  {y:391,role:'SUPERVISOR',task:'Reviews, prioritizes, assigns, and schedules work',data:'Backlog • ownership • schedule'},
  {y:483,role:'PLANNER / ADMIN',task:'Maintains job plans, PMs, data, and configuration',data:'Standards • master data • controls'},
 ];
 roles.forEach((r,i)=>{
  if(i%2===0) shape(s,'rect',{left:70,top:r.y,width:1135,height:76},C.panel);
  text(s,r.role,{left:88,top:r.y+10,width:225,height:27},13,i===3?C.lime:C.cyan,true);
  text(s,r.task,{left:328,top:r.y+7,width:500,height:32},17,C.white,true);
  text(s,r.data,{left:328,top:r.y+40,width:820,height:25},14,C.muted,false);
 });
 text(s,'Tip: start with role-based access and only the actions each person needs for their job.',{left:88,top:592,width:1080,height:38},17,C.white,false);
 note(s,[['IBM Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],['Work order management','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=work-order-management']]);
}

// 6 — setup levels
{
 const s=base('Setup has two layers','SETUP OVERVIEW','A Maximo environment includes the technical platform and the business configuration inside the application.');
 shape(s,'rect',{left:72,top:202,width:530,height:342},C.panel,'#24415D',1);
 text(s,'1  PLATFORM & SUITE',{left:102,top:225,width:465,height:34},18,C.cyan,true);
 bullet(s,['Choose IBM-managed or customer-managed hosting','Confirm supported version, entitlements, sizing, identity, network, certificates, and backups','Install the suite and deploy/activate Maximo Manage'],102,285,448,65,17);
 shape(s,'rect',{left:655,top:202,width:550,height:342},C.panel,'#24415D',1);
 text(s,'2  BUSINESS CONFIGURATION',{left:685,top:225,width:480,height:34},18,C.lime,true);
 bullet(s,['Define organization, site, item set, and company set','Configure security groups, users, roles, and approvals','Load clean assets, locations, labor, items, storerooms, and job plans'],685,285,470,65,17);
 text(s,'New learners should usually start in an existing training or sandbox environment. Production installation needs an IBM-supported plan and platform expertise.',{left:76,top:580,width:1120,height:60},17,C.white,false,{valign:'top'});
 note(s,[['Installing Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing'],['Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],['Prerequisite software','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-prerequisite-software']]);
}

// 7 — starter configuration
{
 const s=base('Beginner configuration sequence','SETUP CHECKLIST','A small, consistent pilot makes data and workflow decisions easier to validate.');
 const items=[
  ['01','Map the structure','Decide what is shared across the organization and what belongs to each site.'],
  ['02','Load core records','Start with locations and a small asset list. Use stable IDs and naming rules.'],
  ['03','Define the work process','Agree on request, approval, priority, status, assignment, and closeout rules.'],
  ['04','Add maintenance plans','Create a job plan, then a preventive maintenance schedule for a common asset.'],
  ['05','Add materials and people','Load labor and craft data, common spare parts, storerooms, and reorder details.'],
  ['06','Pilot and improve','Run sample work orders end to end. Fix data and role issues before wider rollout.'],
 ];
 items.forEach((it,i)=>{
   const col=i<3?0:1, row=i%3, x=78+col*572, y=205+row*126;
   text(s,it[0],{left:x,top:y,width:60,height:38},24,i===5?C.lime:C.cyan,true);
   text(s,it[1],{left:x+70,top:y,width:430,height:30},18,C.white,true);
   text(s,it[2],{left:x+70,top:y+36,width:440,height:67},15,C.muted,false,{valign:'top'});
   if(row<2) shape(s,'rect',{left:x+70,top:y+110,width:460,height:1},C.line);
 });
 text(s,'Use an import template or integration for bulk data after the pilot rules are stable.',{left:81,top:603,width:1100,height:34},16,C.white,false);
 note(s,[['Organizations','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=module-organizations'],['Managing organizations','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=administering-organizations'],['When to create multiple organizations and sites','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=capability-when-create-multiple-organizations-sites']]);
}

// 8 — deployment decision
{
 const s=base('Pick a deployment route','TECHNICAL SETUP','The user-facing steps depend on who operates the platform and which MAS version you run.');
 text(s,'IBM-MANAGED',{left:80,top:217,width:480,height:40},23,C.cyan,true);
 text(s,'IBM operates the environment. Your team focuses on tenant setup, access, data, and application configuration.',{left:80,top:274,width:470,height:110},18,C.white,false,{valign:'top'});
 shape(s,'rect',{left:80,top:420,width:465,height:2},C.line);
 text(s,'CUSTOMER-MANAGED',{left:80,top:454,width:480,height:40},22,C.lime,true);
 text(s,'Your organization plans and operates the platform, commonly on Red Hat OpenShift. Infrastructure, sizing, security, upgrades, and recovery need owners.',{left:80,top:510,width:480,height:103},17,C.white,false,{valign:'top'});
 shape(s,'rect',{left:642,top:205,width:560,height:399},C.panel,'#24415D',1);
 text(s,'FOR A CUSTOMER-MANAGED INSTALL',{left:673,top:232,width:492,height:26},13,C.cyan,true);
 const checklist=['Review IBM’s current planning and prerequisites','Select a supported installation path','Size the OpenShift environment for chosen apps','Configure DNS, certificates, identity, storage, backup','Install the suite, then deploy and activate Manage'];
 bullet(s,checklist,674,284,478,57,16);
 text(s,'Exact requirements change by version and enabled applications. Follow the documentation for the version you deploy.',{left:674,top:566,width:500,height:45},14,C.muted,false,{valign:'top'});
 note(s,[['Installing Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing'],['Deployment options for Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-deployment-options-maximo-application-suite'],['Prerequisite software','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-prerequisite-software'],['Deploying applications','https://www.ibm.com/docs/en/masv-and-l/cd?topic=deploying-applications']]);
}

// 9 — day one
{
 const s=base('A first practice exercise','LEARN BY DOING','Trace one familiar piece of equipment from its asset record through a completed work order.');
 const tasks=[
  ['Find an asset','Search by ID or description. Check its location, status, and history.'],
  ['Create a sample work order','Record a simple problem and connect the correct asset and location.'],
  ['Plan the work','Add steps and estimate labor. Include a part if the repair needs one.'],
  ['Move it through the process','Follow your training status flow and record work performed.'],
  ['Close with useful detail','Enter actual labor and materials, then record the cause and remedy.'],
 ];
 tasks.forEach((t,i)=>{
   const y=202+i*78;
   shape(s,'ellipse',{left:83,top:y+5,width:38,height:38},i===4?C.lime:C.panel2,i===4?C.lime:C.cyan,1);
   text(s,String(i+1),{left:83,top:y+7,width:38,height:34},15,C.navy,true,{align:'center'});
   text(s,t[0],{left:149,top:y,width:260,height:32},18,C.white,true);
   text(s,t[1],{left:409,top:y,width:740,height:49},16,C.muted,false,{valign:'top'});
   if(i<4) shape(s,'rect',{left:101,top:y+45,width:2,height:32},C.line);
 });
 text(s,'Practice in a training system and follow your organization’s approved workflow.',{left:84,top:612,width:1080,height:32},16,C.cyan,true);
 note(s,[['Work orders','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=overview-work-orders'],['Work order management','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=work-order-management']]);
}

// 10 — glossary & sources
{
 const s=base('Glossary and IBM references','QUICK REFERENCE','Use the IBM documentation that matches your installed Maximo version for exact screens and prerequisites.');
 const terms=[
  ['Asset','A maintainable piece of equipment or other tracked object.'],
  ['Location','A place where an asset is installed or work happens.'],
  ['Work order','A record that plans and tracks a specific job.'],
  ['PM','Preventive maintenance schedule that can generate planned work.'],
  ['Organization / site','Data-sharing and operational boundaries inside Manage.'],
 ];
 terms.forEach((t,i)=>{
   const y=205+i*58;
   text(s,t[0],{left:76,top:y,width:214,height:30},16,C.cyan,true);
   text(s,t[1],{left:294,top:y,width:424,height:40},14,C.white,false,{valign:'top'});
 });
 shape(s,'rect',{left:758,top:199,width:1,height:382},C.line);
 text(s,'IBM DOCUMENTATION',{left:791,top:203,width:390,height:26},13,C.lime,true);
 const refs=[
  ['MAS overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],
  ['Installation','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing'],
  ['MAS setup','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing-setting-up-maximo-application-suite'],
  ['Organizations & sites','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=module-organizations'],
  ['Assets','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=assets-overview'],
  ['Inventory','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-inventory-module'],
 ];
 refs.forEach((r,i)=>{
  text(s,r[0],{left:791,top:245+i*52,width:370,height:26},15,C.white,true);
  text(s,r[1],{left:791,top:271+i*52,width:393,height:29},10,C.muted,false,{valign:'top'});
 });
 text(s,'Core feature labels can differ by Maximo release. Verify current application names and support requirements before configuring production.',{left:77,top:602,width:1120,height:44},15,C.white,false);
 note(s,refs);
}

const outDir='C:/Users/FAFALI/Documents/SEN/output';
await fs.mkdir(outDir,{recursive:true});
const pptx=await PresentationFile.exportPptx(ppt);
await pptx.save(path.join(outDir,'IBM_Maximo_Beginner_Guide.pptx'));
const preview=path.join(outDir,'maximo-preview');
await fs.mkdir(preview,{recursive:true});
for(let i=0;i<ppt.slides.items.length;i++){
  const blob=await ppt.slides.items[i].export({format:'png',scale:1});
  await fs.writeFile(path.join(preview,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await blob.arrayBuffer()));
}
console.log(`Created ${ppt.slides.items.length} slides`);
