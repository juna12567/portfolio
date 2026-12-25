(function(){
"use strict";
const menuBtn=document.getElementById("menuBtn"),mobileNav=document.getElementById("mobileNav");
function setMenu(open){
  mobileNav.hidden=!open;
  menuBtn.setAttribute("aria-expanded",String(open));
  menuBtn.innerHTML=open?'Close <span aria-hidden="true">×</span>':'Menu <span aria-hidden="true">→</span>';
}
menuBtn.addEventListener("click",()=>setMenu(mobileNav.hidden));
mobileNav.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false);});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&!mobileNav.hidden){setMenu(false);menuBtn.focus();}
});

const projects={
 zoom:{meta:"Web Application · 2025 · Case detail",title:"Zoom Booking",role:"Designed and built as IT intern, PT Aerofood ACS",
  img:"assets/img/zoom-booking.webp",alt:"Illustrative booking interface crop for the Zoom Booking system",
  body:["The problem was ordinary and expensive in small ways: meeting rooms and Zoom/Breakout Rooms were booked without one clear view of who held which slot, so conflicts surfaced late.","I designed and built a booking application with schedule-conflict checks, a booking list, an admin panel and booking history, then black-box tested it for internal use during the internship.","The same system is now the object of my undergraduate thesis on usability and user experience, evaluated with task scenarios, observation, SUS, UEQ and interviews. Internal screens and company data are not published here; the image is an illustrative crop."],
  tools:"JavaScript · Web application · Black-box testing · SUS / UEQ evaluation",links:""},
 osce:{meta:"3D Design · 2026 — Now",title:"OSCE Farma 3D",role:"UI team — 3D assets and station rooms",
  img:"assets/img/osce-farma.webp",alt:"3D preview of an OSCE pharmacy dispensing and counselling station room",
  body:["Station rooms and equipment assets for a pharmacy OSCE simulation, modelled for precision against references and kept low-poly so the simulation stays light.","Work is reviewed as rendered previews before approval, then exported and validated as GLB for the simulation team."],
  tools:"Blender · GLB/glTF · Precision QA",links:""},
 edlink:{meta:"UI/UX Design · 2026",title:"Edlink Heuristic Evaluation",role:"Team coursework — evaluator",img:"",
  body:["A heuristic evaluation of a Figma learning-app prototype built by our UX course team.","Findings were prioritised by severity so the redesign conversation started from user impact, not taste. The checklist diagram on the home page summarises the evaluation frame."],
  tools:"Figma · Heuristic evaluation · Prototyping",links:""},
 pillars:{meta:"Short Movie · 2025 — Now",title:"Pillars Production Films",role:"Founder and CEO",
  img:"assets/img/pillars-jejak.webp",alt:"Poster for JEJAK, a film by Pillars Production",
  body:["Pillars Production is the short-film production house I founded and lead with four co-founders.","Six short movies are listed on the studio site, including Sentuhan Terakhir and Akses Tak Terbatas. My work is production leadership across creative decisions, schedule and delivery."],
  tools:"Direction of production · Video editing",links:'<a href="https://inter-dog-61790764.figma.site/" target="_blank" rel="noopener">Visit the Pillars Production site →</a>'},
 amerop:{meta:"Business / Motion · 2025",title:"Amerop Business Academy",role:"Proposal shortlisted",img:"",
  body:["A business proposal that passed the initial stage at Amerop Business Academy.","The proposal was presented with motion-graphic material, combining the business case with visual storytelling."],
  tools:"Business plan · Motion graphics",links:""}
};
const dialog=document.getElementById("detailDialog");
let lastFocus=null;
function openDialog(fill){
  lastFocus=document.activeElement;fill();
  if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
  document.getElementById("dialogClose").focus();
}
document.querySelectorAll(".work-open").forEach(btn=>{
  btn.addEventListener("click",()=>{
    const p=projects[btn.dataset.project];if(!p)return;
    openDialog(()=>{
      document.getElementById("detailMeta").textContent=p.meta;
      document.getElementById("detailTitle").textContent=p.title;
      document.getElementById("detailRole").textContent=p.role;
      document.getElementById("detailBody").innerHTML=
        (p.img?'<img src="'+p.img+'" alt="'+p.alt+'">':"")+
        p.body.map(t=>"<p>"+t+"</p>").join("");
      document.getElementById("detailTools").textContent=p.tools;
      document.getElementById("detailLinks").innerHTML=p.links||"";
    });
  });
});
document.querySelectorAll(".cert").forEach(btn=>{
  btn.addEventListener("click",()=>{
    openDialog(()=>{
      document.getElementById("detailMeta").textContent="Certificate — safe summary";
      document.getElementById("detailTitle").textContent=btn.querySelector("strong").textContent;
      document.getElementById("detailRole").textContent=btn.querySelector("span").textContent;
      document.getElementById("detailBody").innerHTML="<p>"+btn.dataset.cert+"</p><p>Signatures, QR codes and personal numbers are not published.</p>";
      document.getElementById("detailTools").textContent="";
      document.getElementById("detailLinks").innerHTML="";
    });
  });
});
document.getElementById("dialogClose").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener("close",()=>{if(lastFocus)lastFocus.focus();});
})();
