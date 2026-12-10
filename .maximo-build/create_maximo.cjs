const pptxgen = require('C:/Users/FAFALI/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pptxgenjs');
const pptx = new pptxgen();
pptx.layout='LAYOUT_WIDE'; pptx.author='OpenAI'; pptx.subject='IBM Maximo beginner guide'; pptx.title='IBM Maximo: Core Features and Beginner Setup'; pptx.company=''; pptx.lang='en-US';
pptx.theme={headFontFace:'Arial',bodyFontFace:'Arial',lang:'en-US'};
const C={navy:'08111F',panel:'101C2B',panel2:'142337',white:'F4F7FB',muted:'B7C5D4',cyan:'53D3E0',blue:'5C8DFF',lime:'B9E769',line:'263B52',dark:'0B1522'};
const SW=13.333333, SH=7.5;
function inch(px){return px/96;}
function rect(s,x,y,w,h,fill,line='none',lw=0,r=0){s.addShape(r?'roundRect':'rect',{x:inch(x),y:inch(y),w:inch(w),h:inch(h),rectRadius:r?0.08:0,fill:{color:fill,transparency:fill==='none'?100:0},line:{color:line==='none'?fill:line,transparency:line==='none'?100:0,width:lw}});}
function ellipse(s,x,y,w,h,fill='none',line='none',lw=0){s.addShape('ellipse',{x:inch(x),y:inch(y),w:inch(w),h:inch(h),fill:{color:fill,transparency:fill==='none'?100:0},line:{color:line==='none'?fill:line,transparency:line==='none'?100:0,width:lw}});}
function txt(s,text,x,y,w,h,size,color=C.white,bold=false,opts={}){s.addText(text,{x:inch(x),y:inch(y),w:inch(w),h:inch(h),fontFace:'Arial',fontSize:size,color,bold,margin:0,breakLine:false,vertAlign:opts.valign||'mid',align:opts.align||'left',wrap:true,fit:'shrink',paraSpaceAfterPt:0,bullet:opts.bullet,transparency:0});}
function addBase(title,kicker='MAXIMO 101',sub=''){
 const s=pptx.addSlide(); s.background={color:C.navy};
 rect(s,0,0,9,720,C.cyan);
 txt(s,kicker,66,35,400,26,9.75,C.cyan,true);
 txt(s,title,66,76,1145,58,25.5,C.white,true);
 if(sub)txt(s,sub,68,135,1120,38,12.75,C.muted,false);
 rect(s,66,678,1148,1,C.line);
 txt(s,'IBM MAXIMO  |  BEGINNER GUIDE',68,684,430,20,7.5,'7F93A9',true);
 txt(s,String(pptx._slides.length).padStart(2,'0'),1170,684,42,20,7.5,'7F93A9',true,{align:'right'});
 return s;
}
function dot(s,x,y,r,color){ellipse(s,x-r,y-r,r*2,r*2,color);}
function bullets(s,items,x,y,w,gap=56,size=13.0){items.forEach((v,i)=>{dot(s,x+6,y+i*gap+13,3,C.cyan);txt(s,v,x+24,y+i*gap,w-24,gap-5,size,C.white,false,{valign:'top'});});}
function note(s,refs){s.addNotes('Sources:\n'+refs.map(([n,u])=>`${n}: ${u}`).join('\n'));}
function divider(s,x,y,w,c=C.line){rect(s,x,y,w,2,c);}
// 1
{
 const s=pptx.addSlide();s.background={color:C.navy};rect(s,0,0,9,720,C.cyan);
 ellipse(s,804,84,365,365,'none','24415D',2.25);ellipse(s,850,130,273,273,'none','2A5870',1.5);ellipse(s,915,195,143,143,C.panel2,C.cyan,1.5);rect(s,978,256,18,18,C.lime);
 rect(s,0,543,1280,177,'0C1725');txt(s,'IBM MAXIMO',78,85,655,86,42,C.white,true);txt(s,'Core features and beginner setup',80,185,680,64,22.5,C.cyan,true);
 txt(s,'A practical introduction to asset and maintenance management',82,274,700,42,14.25,C.muted);rect(s,82,355,100,4,C.lime);
 txt(s,'Start with Maximo Manage. Add suite applications when the need is clear.',82,386,630,65,14.25,C.white);
 txt(s,'A plain-language guide for new users and project teams',82,582,750,30,11.25,C.muted);txt(s,'PRODUCT OVERVIEW  /  2026',82,632,400,20,8.25,'7F93A9',true);
 note(s,[['IBM Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview']]);
}
// 2
{
 const s=addBase('What Maximo is','PRODUCT MAP','Maximo helps teams manage physical assets and the work that keeps them available.');
 txt(s,'Enterprise asset management (EAM)',70,198,620,40,17.25,C.white,true);txt(s,'A shared record of assets, locations, maintenance history, materials, and work.',70,247,580,76,14.25,C.muted,false,{valign:'top'});
 divider(s,70,365,540);txt(s,'Maximo Application Suite (MAS)',70,395,620,40,16.5,C.white,true);txt(s,'The suite groups applications for asset management, monitoring, health, inspection, and related tasks. Organizations deploy the applications they need.',70,444,590,105,13.5,C.muted,false,{valign:'top'});
 rect(s,760,203,405,354,C.panel,'24415D',0.75);txt(s,'MAXIMO APPLICATION SUITE',790,224,345,28,9.75,C.cyan,true);
 rect(s,790,277,345,93,C.panel2,C.cyan,1.5);txt(s,'MAXIMO MANAGE',814,290,305,30,14.25,C.white,true);txt(s,'Assets  |  Work  |  Inventory  |  PM',814,329,305,26,11.25,C.muted);
 txt(s,'OPTIONAL SUITE APPLICATIONS',792,396,340,22,8.25,'91A6BB',true);txt(s,'Monitor    Health    Predict    Mobile',792,432,345,38,12,C.white);
 txt(s,'Availability depends on your version, entitlement, and deployment.',792,494,345,40,9.75,C.muted,false,{valign:'top'});
 note(s,[['IBM Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],['IBM Maximo Application Suite applications','https://www.ibm.com/docs/en/masv-and-l/cd?topic=applications-industry-solutions-add-ons-tools']]);
}
// 3
{
 const s=addBase('Core features in Maximo Manage','CORE FEATURES','The everyday maintenance loop connects asset records, work orders, planned maintenance, and materials.');
 const cols=[{x:72,n:'01',h:'Asset & location records',b:'Identify equipment, place it in a hierarchy, and track status, meter readings, and maintenance cost.'},{x:360,n:'02',h:'Work management',b:'Record requests, create work orders, plan tasks and labor, assign work, then record actuals and history.'},{x:648,n:'03',h:'Preventive maintenance',b:'Schedule recurring or meter-based maintenance and generate planned work orders.'},{x:936,n:'04',h:'Inventory & purchasing',b:'Track spare parts, storerooms, reorder points, requisitions, receipts, issues, and transfers.'}];
 cols.forEach((c,i)=>{txt(s,c.n,c.x,220,60,42,20.25,i===0?C.lime:C.cyan,true);divider(s,c.x,276,238,i===0?C.lime:C.line);txt(s,c.h,c.x,298,238,65,14.25,C.white,true,{valign:'top'});txt(s,c.b,c.x,377,238,165,12,C.muted,false,{valign:'top'});});
 txt(s,'Supporting tools can include workflow, safety plans, inspections, reporting, and mobile access, depending on your setup.',73,578,1082,44,12,C.white);
 note(s,[['Assets module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-assets-module'],['Work Orders module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-work-orders-module'],['Inventory module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-inventory-module'],['Preventive maintenance overview','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-preventive-maintenance-module']]);
}
// 4
{
 const s=addBase('How maintenance flows through Maximo','WORKFLOW','A work order ties the asset, planned work, people, materials, and completed history together.');
 const steps=[['REQUEST','Problem or planned job'],['PLAN','Tasks, labor, parts'],['APPROVE','Priority and authorization'],['SCHEDULE','People and timing'],['EXECUTE','Complete and report'],['LEARN','History informs next plan']];const sx=[70,268,466,664,862,1060],sy=271;
 steps.forEach((a,i)=>{ellipse(s,sx[i],sy,142,142,i===4?C.panel2:C.panel,i===4?C.cyan:C.line,i===4?2.25:1.5);txt(s,String(i+1).padStart(2,'0'),sx[i],sy+16,142,25,9.75,i===4?C.lime:C.cyan,true,{align:'center'});txt(s,a[0],sx[i]+7,sy+50,128,32,11.25,C.white,true,{align:'center'});txt(s,a[1],sx[i]-17,sy+163,176,55,10.5,C.muted,false,{align:'center',valign:'top'});if(i<steps.length-1){rect(s,sx[i]+147,sy+70,35,2,'49657E');s.addShape('chevron',{x:inch(sx[i]+177),y:inch(sy+61),w:inch(14),h:inch(20),fill:{color:C.cyan},line:{color:C.cyan,transparency:100}});}});
 rect(s,72,525,1126,70,'102336');txt(s,'Begin with one work type, such as corrective maintenance, and follow it from request to closeout.',98,538,1070,42,13.5,C.white);
 note(s,[['Work order management','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=work-order-management'],['Work Orders module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-work-orders-module']]);
}
// 5
{
 const s=addBase('Who uses Maximo','PEOPLE & PERMISSIONS','People see different applications and actions based on their role and security permissions.');
 const roles=[{y:207,role:'REQUESTER',task:'Reports a problem or asks for service',data:'Location  |  asset  |  problem details'},{y:299,role:'TECHNICIAN',task:'Performs assigned work and records actuals',data:'Tasks  |  labor  |  materials  |  findings'},{y:391,role:'SUPERVISOR',task:'Reviews, prioritizes, assigns, and schedules work',data:'Backlog  |  ownership  |  schedule'},{y:483,role:'PLANNER / ADMIN',task:'Maintains job plans, PMs, data, and configuration',data:'Standards  |  master data  |  controls'}];
 roles.forEach((r,i)=>{if(i%2===0)rect(s,70,r.y,1135,76,C.panel);txt(s,r.role,88,r.y+10,225,27,9.75,i===3?C.lime:C.cyan,true);txt(s,r.task,328,r.y+7,500,32,12.75,C.white,true);txt(s,r.data,328,r.y+40,820,25,10.5,C.muted);});
 txt(s,'Tip: start with role-based access and only the actions each person needs for their job.',88,592,1080,38,12.75,C.white);
 note(s,[['IBM Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],['Work order management','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=work-order-management']]);
}
// 6
{
 const s=addBase('Setup has two layers','SETUP OVERVIEW','A Maximo environment includes the technical platform and the business configuration inside the application.');
 rect(s,72,202,530,342,C.panel,'24415D',0.75);txt(s,'1  PLATFORM & SUITE',102,225,465,34,13.5,C.cyan,true);
 bullets(s,['Choose IBM-managed or customer-managed hosting','Confirm supported version, entitlements, sizing, identity, network, certificates, and backups','Install the suite and deploy/activate Maximo Manage'],102,285,448,65,12.75);
 rect(s,655,202,550,342,C.panel,'24415D',0.75);txt(s,'2  BUSINESS CONFIGURATION',685,225,480,34,13.5,C.lime,true);
 bullets(s,['Define organization, site, item set, and company set','Configure security groups, users, roles, and approvals','Load clean assets, locations, labor, items, storerooms, and job plans'],685,285,470,65,12.75);
 txt(s,'New learners should usually start in an existing training or sandbox environment. Production installation needs an IBM-supported plan and platform expertise.',76,580,1120,60,12.75,C.white,false,{valign:'top'});
 note(s,[['Installing Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing'],['Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],['Prerequisite software','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-prerequisite-software']]);
}
// 7
{
 const s=addBase('Beginner configuration sequence','SETUP CHECKLIST','A small, consistent pilot makes data and workflow decisions easier to validate.');
 const items=[['01','Map the structure','Decide what is shared across the organization and what belongs to each site.'],['02','Load core records','Start with locations and a small asset list. Use stable IDs and naming rules.'],['03','Define the work process','Agree on request, approval, priority, status, assignment, and closeout rules.'],['04','Add maintenance plans','Create a job plan, then a preventive maintenance schedule for a common asset.'],['05','Add materials and people','Load labor and craft data, common spare parts, storerooms, and reorder details.'],['06','Pilot and improve','Run sample work orders end to end. Fix data and role issues before wider rollout.']];
 items.forEach((it,i)=>{const col=i<3?0:1,row=i%3,x=78+col*572,y=205+row*126;txt(s,it[0],x,y,60,38,18,i===5?C.lime:C.cyan,true);txt(s,it[1],x+70,y,430,30,13.5,C.white,true);txt(s,it[2],x+70,y+36,440,67,11.25,C.muted,false,{valign:'top'});if(row<2)divider(s,x+70,y+110,460);});
 txt(s,'Use an import template or integration for bulk data after the pilot rules are stable.',81,603,1100,34,12,C.white);
 note(s,[['Organizations','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=module-organizations'],['Managing organizations','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=administering-organizations'],['When to create multiple organizations and sites','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=capability-when-create-multiple-organizations-sites']]);
}
// 8
{
 const s=addBase('Pick a deployment route','TECHNICAL SETUP','The user-facing steps depend on who operates the platform and which MAS version you run.');
 txt(s,'IBM-MANAGED',80,217,480,40,17.25,C.cyan,true);txt(s,'IBM operates the environment. Your team focuses on tenant setup, access, data, and application configuration.',80,274,470,110,13.5,C.white,false,{valign:'top'});
 divider(s,80,420,465);txt(s,'CUSTOMER-MANAGED',80,454,480,40,16.5,C.lime,true);txt(s,'Your organization plans and operates the platform, commonly on Red Hat OpenShift. Infrastructure, sizing, security, upgrades, and recovery need owners.',80,510,480,103,12.75,C.white,false,{valign:'top'});
 rect(s,642,205,560,399,C.panel,'24415D',0.75);txt(s,'FOR A CUSTOMER-MANAGED INSTALL',673,232,492,26,9.75,C.cyan,true);
 bullets(s,['Review IBM’s current planning and prerequisites','Select a supported installation path','Size the OpenShift environment for chosen apps','Configure DNS, certificates, identity, storage, backup','Install the suite, then deploy and activate Manage'],674,284,478,57,12);
 txt(s,'Exact requirements change by version and enabled applications. Follow the documentation for the version you deploy.',674,566,500,45,10.5,C.muted,false,{valign:'top'});
 note(s,[['Installing Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing'],['Deployment options for Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-deployment-options-maximo-application-suite'],['Prerequisite software','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-prerequisite-software'],['Deploying applications','https://www.ibm.com/docs/en/masv-and-l/cd?topic=deploying-applications']]);
}
// 9
{
 const s=addBase('A first practice exercise','LEARN BY DOING','Trace one familiar piece of equipment from its asset record through a completed work order.');
 const tasks=[['Find an asset','Search by ID or description. Check its location, status, and history.'],['Create a sample work order','Record a simple problem and connect the correct asset and location.'],['Plan the work','Add steps and estimate labor. Include a part if the repair needs one.'],['Move it through the process','Follow your training status flow and record work performed.'],['Close with useful detail','Enter actual labor and materials, then record the cause and remedy.']];
 tasks.forEach((t,i)=>{const y=202+i*78;ellipse(s,83,y+5,38,38,i===4?C.lime:C.panel2,i===4?C.lime:C.cyan,0.75);txt(s,String(i+1),83,y+7,38,34,11.25,C.navy,true,{align:'center'});txt(s,t[0],149,y,260,32,13.5,C.white,true);txt(s,t[1],409,y,740,49,12,C.muted,false,{valign:'top'});if(i<4)rect(s,101,y+45,2,32,C.line);});
 txt(s,'Practice in a training system and follow your organization’s approved workflow.',84,612,1080,32,12,C.cyan,true);
 note(s,[['Work orders','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=overview-work-orders'],['Work order management','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=work-order-management']]);
}
// 10
{
 const s=addBase('Glossary and IBM references','QUICK REFERENCE','Use the IBM documentation that matches your installed Maximo version for exact screens and prerequisites.');
 const terms=[['Asset','A maintainable piece of equipment or other tracked object.'],['Location','A place where an asset is installed or work happens.'],['Work order','A record that plans and tracks a specific job.'],['PM','Preventive maintenance schedule that can generate planned work.'],['Organization / site','Data-sharing and operational boundaries inside Manage.']];
 terms.forEach((t,i)=>{const y=205+i*58;txt(s,t[0],76,y,214,30,12,C.cyan,true);txt(s,t[1],294,y,424,40,10.5,C.white,false,{valign:'top'});});rect(s,758,199,1,382,C.line);txt(s,'IBM DOCUMENTATION',791,203,390,26,9.75,C.lime,true);
 const refs=[['MAS overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],['Installation','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing'],['MAS setup','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing-setting-up-maximo-application-suite'],['Organizations & sites','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=module-organizations'],['Assets','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=assets-overview'],['Inventory','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-inventory-module']];
 refs.forEach((r,i)=>{txt(s,r[0],791,245+i*52,370,26,11.25,C.white,true);txt(s,r[1],791,271+i*52,393,29,7.5,C.muted,false,{valign:'top'});});
 txt(s,'Core feature labels can differ by Maximo release. Verify current application names and support requirements before configuring production.',77,602,1120,44,11.25,C.white);
 note(s,refs);
}
const out='C:/Users/FAFALI/Documents/SEN/output/IBM_Maximo_Beginner_Guide.pptx';
pptx.writeFile({fileName:out});
