const pptxgen = require('C:/Users/FAFALI/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pptxgenjs');
const p = new pptxgen();
p.layout='LAYOUT_WIDE'; p.author='OpenAI'; p.subject='IBM Maximo beginner guide'; p.title='IBM Maximo | Core Features and Beginner Setup'; p.lang='en-US'; p.theme={headFontFace:'Aptos Display',bodyFontFace:'Aptos',lang:'en-US'};
const C={navy:'0F2742',blue:'0F62FE',cyan:'00A6B2',ink:'192B3C',muted:'536779',pale:'F3F7FA',line:'D4DEE7',white:'FFFFFF',lime:'B8D85A',steel:'A7BACB',deep:'071A2B'};
const I=n=>n/96;
function tx(s,t,x,y,w,h,sz=18,color=C.ink,bold=false,opts={}){s.addText(t,{x:I(x),y:I(y),w:I(w),h:I(h),fontFace:opts.font||'Aptos',fontSize:sz,color,bold,margin:0,breakLine:false,vertAlign:opts.valign||'mid',align:opts.align||'left',wrap:true,fit:'shrink',charSpacing:opts.track||0,transparency:0,paraSpaceAfterPt:0});}
function rect(s,x,y,w,h,color,lineColor=color,lw=0,r=0){s.addShape(r?'roundRect':'rect',{x:I(x),y:I(y),w:I(w),h:I(h),rectRadius:r?.08:0,fill:{color},line:{color:lineColor,transparency:lw?0:100,width:lw}});}
function line(s,x1,y1,x2,y2,color=C.line,width=1){s.addShape('line',{x:I(x1),y:I(y1),w:I(x2-x1),h:I(y2-y1),line:{color,width,beginArrowType:'none',endArrowType:'none'}});}
function circle(s,cx,cy,r,fill,lineColor=fill,lw=0){s.addShape('ellipse',{x:I(cx-r),y:I(cy-r),w:I(2*r),h:I(2*r),fill:{color:fill},line:{color:lineColor,transparency:lw?0:100,width:lw}});}
function note(s,refs,extra=''){s.addNotes([extra,...refs.map(([n,u])=>`${n}: ${u}`)].filter(Boolean).join('\n'));}
function linkText(s,t,x,y,w,h,sz,url){s.addText(t,{x:I(x),y:I(y),w:I(w),h:I(h),fontFace:'Aptos',fontSize:sz,color:C.blue,bold:true,margin:0,breakLine:false,vertAlign:'mid',wrap:true,fit:'shrink',hyperlink:{url}});}
const R={
 suite:['IBM Maximo Application Suite overview','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview'],
 apps:['IBM Maximo Application Suite applications','https://www.ibm.com/docs/en/masv-and-l/cd?topic=applications-industry-solutions-add-ons-tools'],
 install:['Installing Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing'],
 setup:['Setting up Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=installing-setting-up-maximo-application-suite'],
 prereq:['Prerequisite software','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-prerequisite-software'],
 deploy:['Deploying applications','https://www.ibm.com/docs/en/masv-and-l/cd?topic=deploying-applications'],
 opts:['Deployment options for Maximo Application Suite','https://www.ibm.com/docs/en/masv-and-l/cd?topic=overview-deployment-options-maximo-application-suite'],
 assets:['Assets overview','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=assets-overview'],
 assetsm:['Assets module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-assets-module'],
 wo:['Work Orders module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-work-orders-module'],
 work:['Work order management','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=work-order-management'],
 inv:['Inventory module','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-inventory-module'],
 org:['Organizations','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=module-organizations'],
 orgs:['Managing organizations','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=administering-organizations'],
 sites:['When to create multiple organizations and sites','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=capability-when-create-multiple-organizations-sites'],
 pm:['Preventive maintenance overview','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=manage-preventive-maintenance-module'],
 woOverview:['Work orders','https://www.ibm.com/docs/en/masv-and-l/maximo-manage/cd?topic=overview-work-orders'],
};
function addBase(title,kicker,sub=''){
 const s=p.addSlide();s.background={color:C.white};
 rect(s,0,0,12,720,C.blue);tx(s,kicker.toUpperCase(),72,31,500,24,10,C.blue,true,{track:1.1});
 tx(s,title,72,65,1138,52,29,C.navy,true,{font:'Aptos Display'});
 if(sub)tx(s,sub,74,126,1120,43,16,C.muted,false,{valign:'top'});
 line(s,72,674,1208,674,C.line,.8);tx(s,'IBM MAXIMO  /  BEGINNER GUIDE',73,683,500,18,9,C.muted,true,{track:.6});tx(s,String(p._slides.length).padStart(2,'0'),1167,683,40,18,9,C.muted,true,{align:'right'});
 return s;
}
function label(s,t,x,y,w=400,color=C.blue){tx(s,t.toUpperCase(),x,y,w,20,10,color,true,{track:.9});}
function bullet(s,t,x,y,w,size=15,color=C.ink){circle(s,x+4,y+11,2.5,C.cyan);tx(s,t,x+18,y,w-18,42,size,color,false,{valign:'top'});}

// 1. Cover
{
 const s=p.addSlide();s.background={color:C.navy};
 rect(s,0,0,18,720,C.blue);rect(s,63,62,92,5,C.cyan);
 tx(s,'IBM MAXIMO',64,114,660,66,43,C.white,true,{font:'Aptos Display'});
 tx(s,'Core features and beginner setup',66,195,735,60,28,C.white,false,{font:'Aptos Display'});
 tx(s,'A practical introduction to enterprise asset management',68,275,720,38,17,'C6D5E2');
 line(s,68,352,774,352,'37516A',1);
 tx(s,'Start with Maximo Manage. Add suite applications as the need grows.',68,386,660,70,18,C.white,false,{valign:'top'});
 // Sparse, editable lifecycle motif used as a content diagram.
 const nodes=[{x:890,t:'ASSET'},{x:1012,t:'WORK'},{x:1134,t:'HISTORY'}];
 line(s,890,211,1134,211,'4A667D',2);
 nodes.forEach((n,i)=>{circle(s,n.x,211,25,i===1?C.cyan:C.navy,i===1?C.cyan:'8FA4B6',i===1?0:1.2);tx(s,String(i+1),n.x-25,198,50,26,13,i===1?C.navy:C.white,true,{align:'center'});tx(s,n.t,n.x-55,252,110,24,10,'C6D5E2',true,{align:'center',track:.5});});
 tx(s,'Beginner guide  /  2026',68,631,430,24,11,'91A6BA',true,{track:.5});
 note(s,[R.suite]);
}
// 2. Product map
{
 const s=addBase('Maximo at a glance','PRODUCT MAP','One connected system for asset records, maintenance work, and materials.');
 label(s,'Enterprise asset management',76,202,470);tx(s,'Manage physical assets across their service life and connect maintenance activity to the asset record.',76,234,470,86,20,C.ink,false,{valign:'top'});
 line(s,76,351,556,351,C.line,1);
 label(s,'Maximo Application Suite',76,378,470);tx(s,'MAS provides a suite of applications. Teams deploy the products their work requires.',76,410,470,80,18,C.ink,false,{valign:'top'});
 // Editable nested suite map
 rect(s,650,198,556,369,C.pale,C.pale,0,0);
 tx(s,'MAXIMO APPLICATION SUITE',680,221,470,26,11,C.muted,true,{track:1});
 rect(s,680,265,496,116,C.navy,C.navy);
 label(s,'Core application',705,283,410,C.cyan);tx(s,'Maximo Manage',705,312,425,40,25,C.white,true,{font:'Aptos Display'});
 tx(s,'Assets   /   Work orders   /   Inventory   /   PM',705,354,435,24,14,'D3DFE9');
 tx(s,'EXTEND BY REQUIREMENT',682,409,440,22,10,C.blue,true,{track:.9});
 tx(s,'Monitor  ·  Health  ·  Predict  ·  Mobile',682,443,470,31,18,C.ink,true);
 tx(s,'Application availability depends on version, entitlement, and deployment.',682,495,470,42,13,C.muted,false,{valign:'top'});
 note(s,[R.suite,R.apps]);
}
// 3. Core features
{
 const s=addBase('The core work of Maximo Manage','CORE FEATURES','Four capabilities form a practical maintenance foundation.');
 const items=[
  ['01','Asset records','Maintain equipment and location records, hierarchies, status, meter data, and maintenance history.'],
  ['02','Work management','Capture requests, plan job tasks, assign labor, report actual work, and close work orders.'],
  ['03','Preventive maintenance','Schedule recurring or meter-based maintenance and generate planned work.'],
  ['04','Inventory and purchasing','Track parts and storerooms, set reorder points, and restock through purchasing.'],
 ];
 items.forEach((it,i)=>{const x=76+i*284;tx(s,it[0],x,216,58,44,22,i===0?C.cyan:C.blue,true,{font:'Aptos Display'});line(s,x,272,x+236,272,i===0?C.cyan:C.line,2);tx(s,it[1],x,296,236,60,18,C.navy,true,{valign:'top'});tx(s,it[2],x,371,236,132,15,C.muted,false,{valign:'top'});});
 rect(s,76,551,1128,72,C.pale,C.pale);tx(s,'Additional capabilities',96,565,200,24,12,C.blue,true);tx(s,'Workflow, safety, inspections, reporting, and mobile access depend on your configuration and release.',300,562,870,42,15,C.ink,false);
 note(s,[R.assetsm,R.wo,R.pm,R.inv]);
}
// 4. Work lifecycle
{
 const s=addBase('The work order lifecycle','WORKFLOW','A work order links the job to its asset, people, parts, and completed history.');
 const stages=[['01','REQUEST','Problem or planned work'],['02','PLAN','Tasks, labor, parts'],['03','APPROVE','Priority and authority'],['04','SCHEDULE','People and timing'],['05','EXECUTE','Perform and report'],['06','CLOSE','Actuals and history']];
 const sx=[158,350,542,734,926,1118], y=303;
 line(s,sx[0],y,sx[5],y,'B8C8D6',2);
 stages.forEach((a,i)=>{circle(s,sx[i],y,23,i===4?C.blue:C.white,i===4?C.blue:C.cyan,1.8);tx(s,a[0],sx[i]-22,y-14,44,28,11,i===4?C.white:C.navy,true,{align:'center'});const left=sx[i]-86;label(s,a[1],left,359,172,i===4?C.blue:C.muted);tx(s,a[2],left,390,172,62,15,C.ink,false,{valign:'top'});});
 rect(s,76,508,1128,92,C.navy,C.navy);label(s,'Start with one common work type',102,528,355,C.cyan);tx(s,'Follow a corrective maintenance job from request through closeout.',102,557,1018,30,18,C.white,true);
 note(s,[R.wo,R.work]);
}
// 5. Roles
{
 const s=addBase('Roles and responsibilities','PEOPLE & PERMISSIONS','Security permissions shape the applications and actions each person can use.');
 const rows=[
  ['REQUESTER','Reports a problem or requests service','Asset, location, problem details'],
  ['TECHNICIAN','Performs assigned work and records actuals','Tasks, labor, materials, findings'],
  ['SUPERVISOR','Prioritizes and schedules the team’s work','Backlog, ownership, schedule'],
  ['PLANNER / ADMIN','Maintains job plans, PMs, data, and configuration','Standards, master data, controls'],
 ];
 label(s,'ROLE',82,205,235);label(s,'RESPONSIBILITY',365,205,480);label(s,'COMMON INFORMATION',866,205,330);
 line(s,82,235,1195,235,C.navy,1.5);
 rows.forEach((r,i)=>{const y=250+i*83;if(i%2===0)rect(s,82,y,1113,74,C.pale,C.pale);tx(s,r[0],101,y+10,239,25,11,C.blue,true,{track:.4});tx(s,r[1],365,y+9,460,48,16,C.ink,true);tx(s,r[2],866,y+9,304,50,14,C.muted,false,{valign:'top'});});
 tx(s,'A good first configuration gives each role the access needed to complete its work.',84,603,1090,34,16,C.navy,true);
 note(s,[R.work,R.suite]);
}
// 6. Setup layers
{
 const s=addBase('Two layers of setup','SETUP OVERVIEW','Plan the technical environment and the maintenance operation as related workstreams.');
 label(s,'01   PLATFORM AND SUITE',82,205,470,C.blue);
 const left=[['Hosting','IBM-managed or customer-managed'],['Requirements','Supported version, entitlements, sizing'],['Foundation','Identity, network, certificates, backup'],['Applications','Install the suite, deploy and activate Manage']];
 left.forEach((r,i)=>{const yy=246+i*75;tx(s,r[0],84,yy,170,27,16,C.navy,true);tx(s,r[1],258,yy,338,45,15,C.muted,false,{valign:'top'});if(i<left.length-1)line(s,84,yy+57,596,yy+57,C.line,.8);});
 rect(s,648,195,1,365,C.line);
 label(s,'02   BUSINESS CONFIGURATION',694,205,480,C.cyan);
 const right=[['Structure','Organizations, sites, item and company sets'],['Access','Users, security groups, roles, approvals'],['Master data','Locations, assets, labor, parts, storerooms'],['Maintenance','Job plans, PM schedules, work process']];
 right.forEach((r,i)=>{const yy=246+i*75;circle(s,704,yy+13,13,i===3?C.cyan:C.pale,i===3?C.cyan:C.line,i===3?0:1);tx(s,String(i+1),691,yy+3,26,21,10,i===3?C.white:C.blue,true,{align:'center'});tx(s,r[0],731,yy,167,27,16,C.navy,true);tx(s,r[1],894,yy,302,45,15,C.muted,false,{valign:'top'});if(i<right.length-1)line(s,731,yy+57,1196,yy+57,C.line,.8);});
 tx(s,'New learners should begin in a training or sandbox environment. Production installs require version-specific planning.',84,588,1108,42,15,C.ink,false);
 note(s,[R.install,R.setup,R.prereq,R.org]);
}
// 7. Configuration sequence
{
 const s=addBase('A beginner configuration sequence','SETUP CHECKLIST','Use a small pilot to prove the data model and work process before scaling up.');
 const steps=[
  ['01','Map the organization','Decide what is shared and what each site manages separately.'],
  ['02','Load locations and assets','Set naming rules and use stable identifiers.'],
  ['03','Agree on the work process','Define request, approval, priority, assignment, and closeout rules.'],
  ['04','Plan common maintenance','Create a job plan and a PM schedule for a familiar asset.'],
  ['05','Add people and parts','Set up labor, common materials, storerooms, and reorder details.'],
  ['06','Run and review the pilot','Complete sample jobs and correct data or access gaps.'],
 ];
 steps.forEach((r,i)=>{const col=i<3?0:1,row=i%3,x=88+col*560,y=210+row*132;tx(s,r[0],x,y,48,34,18,i===5?C.cyan:C.blue,true,{font:'Aptos Display'});tx(s,r[1],x+58,y,430,29,16,C.navy,true);tx(s,r[2],x+58,y+38,435,57,14,C.muted,false,{valign:'top'});if(row<2)line(s,x+58,y+110,x+500,y+110,C.line,.8);});
 rect(s,88,612,1100,1,C.line);tx(s,'Bulk-load data after pilot rules and ownership are clear.',88,620,1050,28,14,C.blue,true);
 note(s,[R.org,R.orgs,R.sites,R.pm]);
}
// 8. Deployment routes
{
 const s=addBase('Choose a deployment route','TECHNICAL SETUP','The platform work changes depending on who operates the Maximo environment.');
 label(s,'IBM-MANAGED',86,210,490,C.blue);tx(s,'IBM operates the environment.',86,245,480,36,23,C.navy,true,{font:'Aptos Display'});tx(s,'Your team focuses on suite setup, user access, business data, and application configuration.',86,295,476,78,17,C.muted,false,{valign:'top'});
 line(s,86,404,560,404,C.line,1);
 label(s,'CUSTOMER-MANAGED',86,439,500,C.cyan);tx(s,'Your team operates the platform.',86,474,480,40,20,C.navy,true,{font:'Aptos Display'});tx(s,'Plan the supported OpenShift environment and assign owners for sizing, security, upgrades, and recovery.',86,521,476,83,16,C.muted,false,{valign:'top'});
 rect(s,642,202,556,411,C.pale,C.pale);label(s,'Customer-managed planning path',676,229,480,C.blue);
 const list=['Review current IBM prerequisites','Choose a supported installation path','Size the cluster for enabled applications','Configure DNS, identity, storage, certificates, and backup','Install the suite, then deploy and activate Manage'];
 list.forEach((t,i)=>{const yy=278+i*57;circle(s,687,yy+12,12,i===4?C.blue:C.white,i===4?C.blue:C.cyan,1);tx(s,String(i+1),675,yy+2,24,21,10,i===4?C.white:C.blue,true,{align:'center'});tx(s,t,716,yy,444,40,15,C.ink,i===4,{valign:'top'});});
 tx(s,'Exact prerequisites vary by release and selected applications.',676,572,470,24,12,C.muted,false);
 note(s,[R.install,R.opts,R.prereq,R.deploy]);
}
// 9. Exercise
{
 const s=addBase('First practice: complete one work order','LEARN BY DOING','Trace one familiar asset from its record through documented work completion.');
 const steps=[['Find','Locate the asset and review its location, status, and history.'],['Create','Record a sample problem and connect the asset and location.'],['Plan','Add the steps, labor estimate, and any required part.'],['Perform','Follow the training status flow and record the work performed.'],['Close','Enter actuals and document the cause and remedy.']];
 steps.forEach((r,i)=>{const y=204+i*78;tx(s,String(i+1).padStart(2,'0'),86,y,58,34,18,i===4?C.cyan:C.blue,true,{font:'Aptos Display'});tx(s,r[0],167,y,230,30,17,C.navy,true);tx(s,r[1],397,y,735,46,15,C.muted,false,{valign:'top'});line(s,167,y+53,1136,y+53,C.line,.75);});
 rect(s,86,610,1100,1,C.line);tx(s,'Practice in a training system and follow your organization’s approved workflow.',86,618,1080,30,14,C.blue,true);
 note(s,[R.woOverview,R.work]);
}
// 10. Reference / glossary
{
 const s=addBase('Glossary and further reading','QUICK REFERENCE','Use documentation for the exact Maximo release installed in your environment.');
 label(s,'GLOSSARY',82,205,540,C.blue);
 const terms=[['Asset','Maintainable equipment or another tracked object.'],['Location','A place where an asset is installed or work occurs.'],['Work order','A record that plans and tracks a specific job.'],['PM','Preventive maintenance schedule that can generate planned work.'],['Organization / site','Data-sharing and operational boundaries in Manage.']];
 terms.forEach((r,i)=>{const y=244+i*64;tx(s,r[0],84,y,206,29,15,C.navy,true);tx(s,r[1],294,y,345,42,13,C.muted,false,{valign:'top'});if(i<terms.length-1)line(s,84,y+50,638,y+50,C.line,.7);});
 rect(s,684,202,1,379,C.line);label(s,'IBM DOCUMENTATION',728,205,430,C.cyan);
 const docs=[['Suite overview',R.suite[1]],['Installation',R.install[1]],['Initial suite setup',R.setup[1]],['Organizations and sites',R.org[1]],['Asset records',R.assets[1]],['Inventory',R.inv[1]]];
 docs.forEach((r,i)=>{const y=246+i*53;linkText(s,r[0],730,y,440,32,15,r[1]);if(i<docs.length-1)line(s,730,y+40,1168,y+40,C.line,.65);});
 tx(s,'Feature names and deployment requirements vary by version.',84,600,1085,34,13,C.muted,false);
 note(s,[R.suite,R.install,R.setup,R.org,R.assets,R.inv]);
}
const out='C:/Users/FAFALI/Documents/SEN/output/IBM_Maximo_Beginner_Guide_Professional.pptx';
p.writeFile({fileName:out});
