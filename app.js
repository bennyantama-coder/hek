// ===== v35.7 PRO FIX: missing contractility + auto summary + final Word preview =====
function getKontrakLV(){
  const ef = num("ef");
  if(ef===null) return "";
  if(ef >= 55) return `Baik, EF ${ef} %`;
  if(ef >= 45) return `Menurun ringan, EF ${ef} %`;
  if(ef >= 30) return `Menurun sedang, EF ${ef} %`;
  return `Menurun berat, EF ${ef} %`;
}

function getFungsiSistolikLV(){
  const ef = num("ef");
  if(ef===null) return "";
  if(ef >= 55) return `Fungsi sistolik global LV baik, EF ${ef} %`;
  if(ef >= 45) return `Fungsi sistolik global LV menurun ringan, EF ${ef} %`;
  if(ef >= 30) return `Fungsi sistolik global LV menurun sedang, EF ${ef} %`;
  return `Fungsi sistolik global LV menurun berat, EF ${ef} %`;
}

function getKontrakRV(){
  const tapse = num("tapse");
  if(tapse===null) return "";
  return tapse >= 1.7 ? `Baik, TAPSE ${tapse} cm` : `Menurun, TAPSE ${tapse} cm`;
}

function getKontrakRVConclusion(){
  const tapse = num("tapse");
  if(tapse===null) return "";
  return tapse >= 1.7 ? "Kontraktilitas RV baik" : "Kontraktilitas RV menurun";
}

function uniqueSummaryLines(arr){
  const seen = new Set();
  return arr.map(x => String(x||"").trim()).filter(x => {
    if(!x || seen.has(x)) return false;
    seen.add(x);
    return true;
  });
}

function buildAutoSummaryFinal(){
  if(typeof updateClinicalCalculatedFields === "function") updateClinicalCalculatedFields();

  const lines = [];
  const dimensi = val("dimensi");
  const sistolik = getFungsiSistolikLV();
  const segmentasi = val("segmentasi");
  const lvh = (typeof getLVH === "function") ? getLVH() : "";
  const diastolic = (typeof getDiastolicGrade === "function") ? getDiastolicGrade() : "";
  const valves = (typeof getValveItems === "function") ? getValveItems() : [];
  const rv = getKontrakRVConclusion();

  if(dimensi && dimensi !== "dbn") lines.push(dimensi);
  if(sistolik) lines.push(sistolik);
  if(segmentasi) lines.push(segmentasi);

  if(lvh && lvh !== "(-)" && lvh !== "LVH (-)") {
    if(diastolic && diastolic !== "fungsi diastolic LV normal" && diastolic !== "fungsi diastolik LV normal") lines.push(`${lvh} dengan ${diastolic}`);
    else lines.push(lvh);
  } else if(diastolic && diastolic !== "fungsi diastolic LV normal" && diastolic !== "fungsi diastolik LV normal") {
    lines.push(diastolic.charAt(0).toUpperCase() + diastolic.slice(1));
  }

  if(valves && valves.length) valves.forEach(v => lines.push(String(v).replace(/^-\\s*/,"")));
  else lines.push("Katup - katup baik");

  if(rv) lines.push(rv);
  return uniqueSummaryLines(lines).map(x => "- " + x).join("\\n");
}

function forceFinalization(){
  if(typeof syncAorticValve === "function") syncAorticValve();
  if(typeof updateClinicalCalculatedFields === "function") updateClinicalCalculatedFields();

  if(document.getElementById("kontrak_lv")) set("kontrak_lv", getKontrakLV());
  if(document.getElementById("kontrak_rv")) set("kontrak_rv", getKontrakRV());
  if(document.getElementById("kontraktilitas_rv")) set("kontraktilitas_rv", getKontrakRVConclusion());

  const type = (typeof getClinicalType === "function") ? getClinicalType() : "auto";
  const locked = document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;

  if(type === "manual"){
    if(!val("kesimpulan_final")) set("kesimpulan_final", buildAutoSummaryFinal());
  } else if(!val("kesimpulan_final")){
    set("kesimpulan_final", buildAutoSummaryFinal());
  }
}

function renderWordPreviewFinal(){
  forceFinalization();

  const safe = s => String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const fmtDate = (typeof formatDate==="function") ? formatDate(val("tgl_periksa")) : val("tgl_periksa");
  const rs = (val("rumah_sakit")==="adnaan") ? "RSUD dr. Adnaan WD Payakumbuh" : "RSI Ibnu Sina YARSI Payakumbuh";
  const template = (typeof activeTemplateFile==="function") ? activeTemplateFile() : "";

  const mm = id => (typeof cmToMmValue==="function") ? cmToMmValue(val(id)) : val(id);

  const rows = `
    <b>${safe(rs)}</b><br>
    <b>Template Word:</b> ${safe(template)}<br>
    <hr>
    <b>Nama:</b> ${safe(val("nama"))}<br>
    <b>Umur:</b> ${safe(val("umur"))} th<br>
    <b>Jenis Kelamin:</b> ${safe(val("jenis_kelamin"))}<br>
    <b>No. RM:</b> ${safe(val("no_rm"))}<br>
    <b>Tanggal Pemeriksaan:</b> ${safe(fmtDate)}<br>
    <b>Diagnosis:</b> ${safe(val("diagnosis"))}<br>
    <hr>
    <b>Aorta:</b> ${safe(mm("aorta"))} mm<br>
    <b>Left Atrium:</b> ${safe(mm("la"))} mm<br>
    <b>LV EDD:</b> ${safe(mm("lv_edd"))} mm<br>
    <b>LV ESD:</b> ${safe(mm("lv_esd"))} mm<br>
    <b>EF:</b> ${safe(val("ef"))} %<br>
    <b>IVSD:</b> ${safe(mm("ivsd"))} mm<br>
    <b>RWT:</b> ${safe(val("rwt"))}<br>
    <b>LVMI:</b> ${safe(val("lvmi"))}<br>
    <b>LVPW Diastolic:</b> ${safe(mm("lvpw"))} mm<br>
    <b>eRAP:</b> ${safe(val("erap"))}<br>
    <b>TAPSE:</b> ${safe(mm("tapse"))} mm<br>
    <hr>
    <b>Dimensi Ruang Jantung:</b><br>${safe(val("dimensi")).replace(/\\n/g,"<br>")}<br>
    <b>LVH:</b><br>${safe((typeof getLVH==="function") ? getLVH() : "").replace(/\\n/g,"<br>")}<br>
    <b>Kontraktilitas LV:</b><br>${safe(val("kontrak_lv") || getKontrakLV()).replace(/\\n/g,"<br>")}<br>
    <b>Kontraktilitas RV:</b><br>${safe(val("kontrak_rv") || getKontrakRV()).replace(/\\n/g,"<br>")}<br>
    <b>Segmentasi:</b><br>${safe(val("segmentasi")).replace(/\\n/g,"<br>")}<br>
    <hr>
    <b>Katup Aorta:</b><br>${safe(val("katup_aorta")).replace(/\\n/g,"<br>")}<br>
    <b>Katup Mitral:</b><br>${safe(val("katup_mitral")).replace(/\\n/g,"<br>")}<br>
    <b>Katup Trikuspid:</b><br>${safe(val("katup_trikuspid")).replace(/\\n/g,"<br>")}<br>
    <b>Katup Pulmonal:</b><br>${safe(val("katup_pulmonal")).replace(/\\n/g,"<br>")}<br>
    <hr>
    <b>Doppler:</b><br>
    E/A: ${safe(val("ea"))}<br>
    DT: ${safe(val("dt"))}<br>
    E/e’ average: ${safe(val("ee"))}<br>
    Ao Vmax: ${safe(val("ao_vmax"))}<br>
    <hr>
    <b>Auto Summary / Kesimpulan Final:</b><br>
    ${safe(val("kesimpulan_final")).replace(/\\n/g,"<br>")}
  `;

  let box = document.getElementById("reportPreview");
  if(!box){
    box = document.createElement("div");
    box.id = "reportPreview";
    box.className = "result";
    const status = document.getElementById("status");
    if(status && status.parentNode) status.parentNode.insertBefore(box, status);
    else document.body.appendChild(box);
  }
  box.innerHTML = rows;
}


/* v35.7.6: service worker disabled to avoid stale cache */
function val(id){return document.getElementById(id)?.value||""}
function set(id,x){document.getElementById(id).value=x||""}
function num(id){let x=parseFloat(val(id));return isNaN(x)?null:x}

function cmToMmValue(x){
  if(x === null || x === undefined || String(x).trim()==="") return "";
  let n = parseFloat(String(x).replace(",","."));
  if(isNaN(n)) return "";
  return (n*10).toFixed(1).replace(/\.0$/,"");
}
function setCm(id,cm){ if(document.getElementById(id)) set(id,cm); }
function getRWTCalculated(){
  const lvpw = num("lvpw");
  const lvdd = num("lv_edd");
  if(lvpw===null || lvdd===null || lvdd===0) return "";
  return ((2*lvpw)/lvdd).toFixed(2);
}
function refreshRWT(){
  const x = getRWTCalculated();
  if(x && document.getElementById("rwt")) set("rwt",x);
  return x;
}
function lvmiThreshold(){
  return getGenderShort()==="P" ? 95 : 115;
}
function getLVHAuto(){
  refreshRWT();
  const lvmi=num("lvmi"), rwt=num("rwt");
  if(lvmi===null || rwt===null) return "";
  const highMass = lvmi > lvmiThreshold();
  const highRwt = rwt > 0.42;
  if(!highMass && !highRwt) return "LVH (-)";
  if(!highMass && highRwt) return "LVH (+) konsentrik remodelling";
  if(highMass && highRwt) return "LVH (+) konsentrik hipertrofi";
  if(highMass && !highRwt) return "LVH (+) eksentrik hipertrofi";
  return "";
}
function getDiastolicGradeAuto(){
  const ee=num("ee"), ea=num("ea"), dt=num("dt");
  if(ee===null && ea===null && dt===null) return "";
  if(ea!==null && ea>=2 && (dt===null || dt<0.16)) return "fungsi diastolic LV gangguan restriktif (Grade III)";
  if(ee!==null && ee>=14){
    if(ea!==null && ea>=2) return "fungsi diastolic LV gangguan restriktif (Grade III)";
    return "fungsi diastolic LV gangguan kompliens (Grade II)";
  }
  if(ea!==null && ea<0.8) return "fungsi diastolic LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee>=10 && ee<14) return "fungsi diastolic LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee<10) return "fungsi diastolic LV normal";
  return "";
}

function cleanNumber(x){
  if(x===null || x===undefined) return null;
  const n=parseFloat(String(x).replace(",",".").replace(/[^0-9.]/g,""));
  return isNaN(n)?null:n;
}
function fmtNum(x,d=2){
  if(x===null || x===undefined || isNaN(x)) return "";
  return Number(x).toFixed(d).replace(/\.0+$/,"").replace(/(\.\d*[1-9])0+$/,"$1");
}
function getMVAAverageFromInputsOrText(txt){
  let vti=cleanNumber(val("mva_vti"));
  let plan=cleanNumber(val("mva_plan"));
  txt=txt||"";
  if(vti===null){
    vti=cleanNumber((txt.match(/(?:mva\s*)?\(?\s*vti\s*\)?\s*([0-9.,]+)/i)||[])[1]);
  }
  if(plan===null){
    plan=cleanNumber((txt.match(/(?:mva\s*)?\(?\s*planimetri\s*\)?\s*([0-9.,]+)/i)||[])[1]);
  }
  if(vti!==null && plan!==null) return {value:(vti+plan)/2, vti, plan};
  if(vti!==null) return {value:vti, vti, plan:null};
  if(plan!==null) return {value:plan, vti:null, plan};
  return {value:null, vti:null, plan:null};
}
function getMitralMechanismText(){
  let mech=val("mitral_mechanism");
  if(mech==="manual") mech=val("mitral_manual");
  let leaflet=val("mitral_leaflet");
  if(!mech) return "";
  return (mech + (leaflet?" "+leaflet:"")).trim();
}
function syncMitralValve(){
  const lines=[];
  const mech=getMitralMechanismText();
  const vc=cleanNumber(val("mr_vc"));
  const mva=getMVAAverageFromInputsOrText("");
  if(mech) lines.push(mech);
  if(vc!==null) lines.push(`MR VC ${fmtNum(vc,2)} cm`);
  if(mva.value!==null){
    let detail="";
    if(mva.vti!==null && mva.plan!==null) detail=` (VTI ${fmtNum(mva.vti,2)}, planimetri ${fmtNum(mva.plan,2)})`;
    else if(mva.vti!==null) detail=` (VTI ${fmtNum(mva.vti,2)})`;
    else if(mva.plan!==null) detail=` (planimetri ${fmtNum(mva.plan,2)})`;
    lines.push(`MVA rerata ${fmtNum(mva.value,2)} cm²${detail}`);
  }
  if(lines.length) set("katup_mitral",lines.join("\n"));
}
function syncTricuspidValve(){
  const vmax=cleanNumber(val("tr_vmax"));
  if(vmax===null){ set("tvg",""); return; }
  const tvg=4*vmax*vmax;
  set("tvg",fmtNum(tvg,0));
  set("katup_trikuspid",`TR Vmax ${fmtNum(vmax,2)} m/s\nTVG ${fmtNum(tvg,0)} mmHg`);
}
function syncPulmonalValve(){
  const lines=[];
  const pr=cleanNumber(val("pr_gradient"));
  const ps=cleanNumber(val("ps_vmax"));
  if(pr!==null) lines.push(`PR gradient ${fmtNum(pr,0)} mmHg`);
  if(ps!==null) lines.push(`PS Vmax ${fmtNum(ps,2)} m/s`);
  if(lines.length) set("katup_pulmonal",lines.join("\n"));
}
function syncAllValveStructured(){
  syncAorticValve();
  syncMitralValve();
  syncTricuspidValve();
  syncPulmonalValve();
}
function getValveItemsAuto(){
  const grouped={mitral:[],aorta:[],trikuspid:[],pulmonal:[]};
  const mitral=(val("katup_mitral")||"").toLowerCase();
  const aorta=(val("katup_aorta")||"").toLowerCase();
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase();
  const pulmonal=(val("katup_pulmonal")||"").toLowerCase();

  // MITRAL REGURGITATION - VC
  let mrVC=cleanNumber(val("mr_vc"));
  if(mrVC===null) mrVC=cleanNumber((mitral.match(/vc\s*([0-9.,]+)/)||[])[1]);
  if(mrVC!==null){
    if(mrVC < 0.3) grouped.mitral.push("MR mild");
    else if(mrVC < 0.7) grouped.mitral.push("MR moderate");
    else grouped.mitral.push("MR severe");
  } else if(mitral.includes("mr")){
    if(mitral.includes("severe")) grouped.mitral.push("MR severe");
    else if(mitral.includes("moderate")) grouped.mitral.push("MR moderate");
    else if(mitral.includes("mild")) grouped.mitral.push("MR mild");
  }

  // MITRAL STENOSIS - average MVA VTI + planimetry if both available
  const mva=getMVAAverageFromInputsOrText(mitral);
  if(mva.value!==null){
    if(mva.value > 1.5) grouped.mitral.push("MS mild");
    else if(mva.value >= 1.0) grouped.mitral.push("MS moderate");
    else grouped.mitral.push("MS severe");
  }

  // AORTIC REGURGITATION - PHT
  let arPHT=cleanNumber(val("ar_pht"));
  if(arPHT===null) arPHT=cleanNumber((aorta.match(/pht\s*([0-9.,]+)/)||[])[1]);
  if(arPHT!==null){
    if(arPHT > 500) grouped.aorta.push("AR mild");
    else if(arPHT >= 200) grouped.aorta.push("AR moderate");
    else grouped.aorta.push("AR severe");
  } else if(aorta.includes("ar")){
    if(aorta.includes("severe")) grouped.aorta.push("AR severe");
    else if(aorta.includes("moderate")) grouped.aorta.push("AR moderate");
    else if(aorta.includes("mild")) grouped.aorta.push("AR mild");
  }

  // AORTIC STENOSIS - Ao Vmax
  let avVmax=cleanNumber(val("ao_vmax"));
  if(avVmax===null) avVmax=cleanNumber((aorta.match(/(?:ao|av|aortic)?\s*vmax\s*([0-9.,]+)/)||[])[1]);
  if(avVmax!==null){
    if(avVmax < 3) grouped.aorta.push("AS mild");
    else if(avVmax <= 4) grouped.aorta.push("AS moderate");
    else grouped.aorta.push("AS severe");
  }

  // TRICUSPID REGURGITATION - TR Vmax + PH probability
  let trVmax=cleanNumber(val("tr_vmax"));
  if(trVmax===null) trVmax=cleanNumber((tricuspid.match(/tr\s*vmax\s*([0-9.,]+)/)||[])[1] || (tricuspid.match(/([0-9.,]+)\s*m\/s/)||[])[1]);
  if(trVmax!==null){
    if(trVmax > 3.4) grouped.trikuspid.push("TR severe, high probability PH");
    else if(trVmax >= 2.9) grouped.trikuspid.push("TR moderate, intermediate probability PH");
    else grouped.trikuspid.push("TR mild, low probability PH");
  } else if(tricuspid.includes("tr")){
    if(tricuspid.includes("severe")) grouped.trikuspid.push("TR severe, high probability PH");
    else if(tricuspid.includes("moderate")) grouped.trikuspid.push("TR moderate, intermediate probability PH");
    else if(tricuspid.includes("mild")) grouped.trikuspid.push("TR mild, low probability PH");
  }

  // TRICUSPID STENOSIS - mean gradient if typed in manual textarea
  let tvMean=cleanNumber((tricuspid.match(/(?:mean|mg|gradient)\s*([0-9.,]+)/)||[])[1]);
  if(tvMean!==null){
    if(tvMean < 2) grouped.trikuspid.push("TS mild");
    else if(tvMean <= 6) grouped.trikuspid.push("TS moderate");
    else grouped.trikuspid.push("TS severe");
  }

  // PULMONARY REGURGITATION - PR gradient
  let prGrad=cleanNumber(val("pr_gradient"));
  if(prGrad===null) prGrad=cleanNumber((pulmonal.match(/pr\s*gradient\s*([0-9.,]+)/)||[])[1] || (pulmonal.match(/gradient\s*pr\s*([0-9.,]+)/)||[])[1]);
  if(prGrad!==null){
    if(prGrad < 10) grouped.pulmonal.push("PR mild");
    else if(prGrad < 30) grouped.pulmonal.push("PR moderate");
    else grouped.pulmonal.push("PR severe");
  } else if(pulmonal.includes("pr")){
    if(pulmonal.includes("severe")) grouped.pulmonal.push("PR severe");
    else if(pulmonal.includes("moderate")) grouped.pulmonal.push("PR moderate");
    else if(pulmonal.includes("mild")) grouped.pulmonal.push("PR mild");
  }

  // PULMONARY STENOSIS - PS Vmax
  let psVmax=cleanNumber(val("ps_vmax"));
  if(psVmax===null) psVmax=cleanNumber((pulmonal.match(/ps\s*vmax\s*([0-9.,]+)/)||[])[1] || (pulmonal.match(/vmax\s*([0-9.,]+)/)||[])[1]);
  if(psVmax!==null){
    if(psVmax < 3) grouped.pulmonal.push("PS mild");
    else if(psVmax <= 4) grouped.pulmonal.push("PS moderate");
    else grouped.pulmonal.push("PS severe");
  }

  const out=[];
  if(grouped.mitral.length) out.push(grouped.mitral.join(", "));
  if(grouped.aorta.length) out.push(grouped.aorta.join(", "));
  if(grouped.trikuspid.length) out.push(grouped.trikuspid.join(", "));
  if(grouped.pulmonal.length) out.push(grouped.pulmonal.join(", "));
  return out;
}
function updateClinicalCalculatedFields(){
  syncAllValveStructured();
  refreshRWT();
  set("kontrak_lv",getKontrakLV());
  set("kontrak_rv",getKontrakRV());
  set("kontraktilitas_rv",getKontrakRVConclusion());
  const valves=getValveItemsAuto();
  set("katup_summary", valves.length ? valves.map(x=>"- "+x).join("\\n") : "- Katup - katup baik");
}

function applyPreset(sel,input){if(val(sel))set(input,val(sel))}
function formatDate(d){if(!d)return"";let a=d.split("-");return a[2]+"/"+a[1]+"/"+a[0]}
function toggleImportMode(){document.getElementById("importTextBox").classList.toggle("hidden",val("importMode")!=="text");document.getElementById("importImageBox").classList.toggle("hidden",val("importMode")!=="image")}
function syncAorticValve(){
  let out=`${val("aorta_kuspis")}, kalsifikasi ${val("aorta_calc")}`;
  if(val("ar_status")==="yes" && val("ar_pht")) out+=`
AR PHT ${val("ar_pht")} ms`;
  else if(val("ar_status")==="yes") out+=`
AR`;
  if(val("ao_vmax")) out+=`
Ao Vmax ${val("ao_vmax")} m/s`;
  set("katup_aorta",out);
}
function getLVHConclusion(){let lvh=getLVH(),d=getDiastolic();if(!lvh||lvh==="(-)")return d?`Tidak tampak LVH, ${d}`:"(-)";return d?`${lvh} dengan ${d}`:lvh}

function getDiastolicGrade(){
  return getDiastolicGradeAuto();
}

function getClinicalType(){
  const el = document.getElementById("clinical_type");
  return el ? el.value : "auto";
}


function setIfExists(id,x){
  if(document.getElementById(id)) set(id,x);
}

function setCommonEchoDefaults(){
  setIfExists("aorta","22");
  setIfExists("lv_esd","42");
  setIfExists("ivsd","13");
  setIfExists("rwt","0.46");
  setIfExists("ivss","12");
  setIfExists("lvmi","142");
  setIfExists("lvpw","12");
  setIfExists("erap","15");
  setIfExists("tapse","18");
  setIfExists("dt","0.18");
  setIfExists("ao_vmax","1.5");
  setIfExists("aorta_kuspis","3 kuspis");
  setIfExists("katup_pulmonal","dbn");
  setIfExists("mitral_mechanism",""); setIfExists("mitral_leaflet",""); setIfExists("mitral_manual",""); setIfExists("mr_vc",""); setIfExists("mva_vti",""); setIfExists("mva_plan",""); setIfExists("tr_vmax",""); setIfExists("tvg",""); setIfExists("pr_gradient",""); setIfExists("ps_vmax","");
}

function applyFullPreset(){
  const type = getClinicalType ? getClinicalType() : "normal";

  if(type === "manual"){
    if(document.getElementById("lockConclusion")) document.getElementById("lockConclusion").checked = true;
    renderReportPreview();
    document.getElementById("status").className="result ok";
    document.getElementById("status").innerHTML="Mode Manual aktif. Parameter tidak diisi otomatis. Silakan isi parameter echo sendiri, klik Preview, lalu Generate .docx.";
    return;
  }

  setCommonEchoDefaults();

  // ID pasien tidak ditimpa: nama, umur, jenis kelamin, no_rm, tanggal.
  // Preset berdasarkan contoh laporan yang Anda upload.

  if(type === "normal" || type === "auto"){
    setIfExists("diagnosis","Susp. CHF");
    setIfExists("lv_edd","51");
    setIfExists("la","41");
    setIfExists("ef","58");
    setIfExists("ea","1.8");
    setIfExists("ee","10");
    setIfExists("dimensi","dbn");
    setIfExists("segmentasi","Global normokinetik");
    if(document.getElementById("lvhMode")) document.getElementById("lvhMode").value="(-)";
    setIfExists("lvhManual","");
    setIfExists("aorta_calc","(-)");
    setIfExists("ar_status","none");
    setIfExists("ar_pht","");
    syncAorticValve();
    setIfExists("katup_mitral","dbn");
    setIfExists("katup_trikuspid","dbn");
    setIfExists("katup_pulmonal","dbn");
  setIfExists("mitral_mechanism",""); setIfExists("mitral_leaflet",""); setIfExists("mitral_manual",""); setIfExists("mr_vc",""); setIfExists("mva_vti",""); setIfExists("mva_plan",""); setIfExists("tr_vmax",""); setIfExists("tvg",""); setIfExists("pr_gradient",""); setIfExists("ps_vmax","");
    setIfExists("kesimpulan_final",
`- Fungsi sistolik global LV baik, EF 58 %
- Global normokinetik
- Katup – katup baik
- Kontraktilitas RV baik`);
  }

  if(type === "chf"){
    setIfExists("diagnosis","CHF, HHD");
    setIfExists("lv_edd","65");
    setIfExists("la","45");
    setIfExists("ef","48");
    setIfExists("ea","2.1");
    setIfExists("ee","18");
    setIfExists("dimensi","LA, LV dilatasi");
    setIfExists("segmentasi","Hipokinetik segmen anterior, segmen lain normokinetik");
    if(document.getElementById("lvhMode")) document.getElementById("lvhMode").value="LVH (+) konsentrik hipertrofi";
    setIfExists("lvhManual","");
    setIfExists("aorta_calc","(+)");
    setIfExists("ar_status","none");
    setIfExists("ar_pht","");
    syncAorticValve();
    setIfExists("katup_mitral","dbn");
    setIfExists("katup_trikuspid","dbn");
    setIfExists("katup_pulmonal","dbn");
  setIfExists("mitral_mechanism",""); setIfExists("mitral_leaflet",""); setIfExists("mitral_manual",""); setIfExists("mr_vc",""); setIfExists("mva_vti",""); setIfExists("mva_plan",""); setIfExists("tr_vmax",""); setIfExists("tvg",""); setIfExists("pr_gradient",""); setIfExists("ps_vmax","");
    setIfExists("kesimpulan_final",
`- LA, LV dilatasi
- Fungsi sistolik global LV menurun, EF 48 %
- LVH konsentrik hipertrofi dengan fungsi diastolic LV gangguan restriktif (Grade III)
- Hipokinetik segmen anterior, segmen lain normokinetik
- Katup – katup baik
- Kontraktilitas RV baik`);
  }

  if(type === "valve"){
    setIfExists("diagnosis","CHF, HHD");
    setIfExists("lv_edd","65");
    setIfExists("la","45");
    setIfExists("ef","48");
    setIfExists("ea","1.8");
    setIfExists("ee","18");
    setIfExists("dimensi","LA, LV dilatasi");
    setIfExists("segmentasi","Hipokinetik segmen anterior, segmen lain normokinetik");
    if(document.getElementById("lvhMode")) document.getElementById("lvhMode").value="LVH (+) konsentrik hipertrofi";
    setIfExists("lvhManual","");
    setIfExists("aorta_calc","(+)");
    setIfExists("ar_status","yes");
    setIfExists("ar_pht","550");
    syncAorticValve();
    setIfExists("mitral_mechanism","tethering"); setIfExists("mitral_leaflet","AML-PML"); setIfExists("mr_vc","0.3"); setIfExists("mva_vti",""); setIfExists("mva_plan",""); syncMitralValve();
    setIfExists("tr_vmax","2.0"); syncTricuspidValve();
    setIfExists("katup_pulmonal","dbn");
  setIfExists("mitral_mechanism",""); setIfExists("mitral_leaflet",""); setIfExists("mitral_manual",""); setIfExists("mr_vc",""); setIfExists("mva_vti",""); setIfExists("mva_plan",""); setIfExists("tr_vmax",""); setIfExists("tvg",""); setIfExists("pr_gradient",""); setIfExists("ps_vmax","");
    setIfExists("kesimpulan_final",
`- LA, LV dilatasi
- Fungsi sistolik global LV menurun, EF 48 %
- LVH konsentrik hipertrofi dengan fungsi diastolic LV gangguan kompliens (Grade II)
- Hipokinetik segmen anterior, segmen lain normokinetik
- MR moderate
- AR moderate
- TR mild, low probability PH
- Kontraktilitas RV baik`);
  }

  if(type === "pericard"){
    setIfExists("diagnosis","Perikarditis");
    setIfExists("lv_edd","51");
    setIfExists("la","41");
    setIfExists("ef","58");
    setIfExists("ea","1.8");
    setIfExists("ee","10");
    setIfExists("dimensi","dbn");
    setIfExists("segmentasi","Global normokinetik");
    if(document.getElementById("lvhMode")) document.getElementById("lvhMode").value="LVH (+) konsentrik hipertrofi";
    setIfExists("lvhManual","");
    setIfExists("aorta_calc","(-)");
    setIfExists("ar_status","none");
    setIfExists("ar_pht","");
    syncAorticValve();
    setIfExists("katup_mitral","dbn");
    setIfExists("katup_trikuspid","dbn");
    setIfExists("katup_pulmonal","dbn");
  setIfExists("mitral_mechanism",""); setIfExists("mitral_leaflet",""); setIfExists("mitral_manual",""); setIfExists("mr_vc",""); setIfExists("mva_vti",""); setIfExists("mva_plan",""); setIfExists("tr_vmax",""); setIfExists("tvg",""); setIfExists("pr_gradient",""); setIfExists("ps_vmax","");
    setIfExists("kesimpulan_final",
`- Fungsi sistolik global LV baik, EF 58 %
- Global normokinetik
- LVH (+) konsentrik hipertrofi
- Katup – katup baik
- Kontraktilitas RV baik
- Penebalan perikard`);
  }

  setIfExists("kontrak_lv",getKontrakLV());
  setIfExists("kontrak_rv",getKontrakRV());
  setIfExists("kontraktilitas_rv",getKontrakRVConclusion());

  const valveItems = getValveItems();
  setIfExists("katup_summary", valveItems.length ? valveItems.map(x=>"- "+x).join("\\n") : "- Katup – katup baik");

  if(document.getElementById("lockConclusion")) document.getElementById("lockConclusion").checked = true;

  renderReportPreview();
  document.getElementById("status").className="result ok";
  document.getElementById("status").innerHTML="Template otomatis sudah mengisi semua field preset dan preview. Edit bila perlu, lalu klik Generate .docx.";
}

function renderReportPreview(){
  renderWordPreviewFinal();
}

function buildClinicalConclusion(){
  const type = getClinicalType();

  // Manual mode: preserve current text exactly
  if(type === "manual"){
    return val("kesimpulan_final") || buildAutoConclusion();
  }

  let out = [];
  let dimensi = val("dimensi");
  let ef = num("ef");
  let segment = val("segmentasi");
  let lvh = getLVH();
  let dias = getDiastolicGrade();
  let valves = getValveItems();
  let rv = getKontrakRVConclusion();

  if(dimensi && dimensi !== "dbn") out.push(dimensi);

  if(ef !== null){
    if(ef >= 50) out.push(`Fungsi sistolik global LV baik, EF ${ef} %`);
    else if(ef >= 40) out.push(`Fungsi sistolik global LV menurun ringan, EF ${ef} %`);
    else out.push(`Fungsi sistolik global LV menurun, EF ${ef} %`);
  }

  if(segment) out.push(segment);

  if(lvh && lvh !== "(-)"){
    if(dias && dias !== "fungsi diastolik LV normal") out.push(`${lvh} dengan ${dias}`);
    else out.push(lvh);
  } else if(type !== "normal" && dias && dias !== "fungsi diastolik LV normal") {
    out.push(dias.charAt(0).toUpperCase() + dias.slice(1));
  }

  if(type === "normal"){
    out.push("Katup – katup baik");
  }

  if(type === "chf"){
    if((!dimensi || dimensi === "dbn") && ef !== null && ef < 50) out.unshift("Dilatasi ruang jantung");
    if(!valves.length) out.push("Katup – katup baik");
    else valves.forEach(v => out.push(v));
  }

  if(type === "valve"){
    if(valves.length) valves.forEach(v => out.push(v));
    else out.push("Kelainan katup bermakna belum teridentifikasi dari parameter yang dimasukkan");
  }

  if(type === "pericard"){
    if(!valves.length) out.push("Katup – katup baik");
    else valves.forEach(v => out.push(v));
    out.push("Penebalan perikard");
  }

  if(type === "auto"){
    if(valves.length) valves.forEach(v => out.push(v));
    else out.push("Katup – katup baik");
  }

  if(rv) out.push(rv);

  // remove empty and duplicates while preserving order
  const seen = new Set();
  out = out.filter(x => {
    x = (x || "").trim();
    if(!x || seen.has(x)) return false;
    seen.add(x);
    return true;
  });

  return out.map(x => "- " + x).join("\n");
}

function applyClinicalType(force){
  const type = getClinicalType();
  if(type === "manual"){
    if(document.getElementById("lockConclusion")) document.getElementById("lockConclusion").checked = true;
    renderReportPreview();
    document.getElementById("status").className="result ok";
    document.getElementById("status").innerHTML="Mode manual aktif. Kesimpulan final tidak akan ditimpa otomatis.";
    return;
  }
  if(document.getElementById("lockConclusion")) document.getElementById("lockConclusion").checked = false;
  syncAorticValve();
  set("kontrak_lv",getKontrakLV());
  set("kontrak_rv",getKontrakRV());
  set("kontraktilitas_rv",getKontrakRVConclusion());
  set("katup_summary",getValveItems().length ? getValveItems().map(x=>"- "+x).join("\n") : "- Katup – katup baik");
  set("kesimpulan_final", buildClinicalConclusion());
  renderReportPreview();
  document.getElementById("status").className="result ok";
  document.getElementById("status").innerHTML="Clinical template berhasil diterapkan ke kesimpulan final dan preview.";
}

function buildAutoConclusion(){

  let out = [];

  // 1. Dimensi
  if(val("dimensi") && val("dimensi") !== "dbn"){
    out.push(val("dimensi"));
  }

  // 2. Fungsi sistolik LV
  let ef = num("ef");
  if(ef !== null){
    if(ef >= 50){
      out.push(`Fungsi sistolik global LV baik, EF ${ef} %`);
    } else if(ef >= 40){
      out.push(`Fungsi sistolik global LV menurun ringan, EF ${ef} %`);
    } else {
      out.push(`Fungsi sistolik global LV menurun, EF ${ef} %`);
    }
  }

  // 3. Segmentasi
  if(val("segmentasi")){
    out.push(val("segmentasi"));
  }

  // 4. LVH + fungsi diastolik Grade I/II/III
  let lvh = getLVH();
  let dias = getDiastolicGrade();

  if(lvh && lvh !== "(-)"){
    if(dias){
      out.push(`${lvh} dengan ${dias}`);
    } else {
      out.push(lvh);
    }
  } else if(dias && dias !== "fungsi diastolik LV normal"){
    out.push(dias.charAt(0).toUpperCase() + dias.slice(1));
  }

  // 5. Katup: severity sorted, TR + probability PH
  let valves = getValveItems();
  valves.forEach(v=>out.push(v));

  // 6. RV tanpa nilai TAPSE
  let tapse = num("tapse");
  if(tapse !== null){
    if(tapse >= 1.7){
      out.push("Kontraktilitas RV baik");
    } else {
      out.push("Kontraktilitas RV menurun");
    }
  }

  return out.map(x=>"- " + x).join("\n");
}
function previewData(){
  renderWordPreviewFinal();
  if(document.getElementById("status")){
    document.getElementById("status").className="result ok";
    document.getElementById("status").innerHTML="<b>Preview final dibuat.</b> Auto summary dan seluruh data Word sudah difinalisasi.";
  }
}
function autoUpdate(forceConclusion){
  if(document.getElementById("autoRefresh") && !document.getElementById("autoRefresh").checked && !forceConclusion) return;
  syncAorticValve();
  set("kontrak_lv",getKontrakLV());
  set("kontrak_rv",getKontrakRV());
  set("kontraktilitas_rv",getKontrakRVConclusion());
  set("katup_summary",getValveItems().map(x=>"- "+x).join("\\n"));
  const locked = document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  if(forceConclusion || !locked){
    if(typeof getClinicalType==="function" && getClinicalType()==="manual" && !forceConclusion){
      return;
    }
    set("kesimpulan_final",buildClinicalConclusion());
  }
}
function attachAutoRefresh(){
  const ids=[
    "jenis_kelamin","ef","lvmi","rwt","tapse","ee","dimensi","segmentasi",
    "aorta_kuspis","aorta_calc","ar_status","ar_pht","katup_mitral",
    "katup_trikuspid","katup_pulmonal","lvhMode","lvhManual","clinical_type"
  ];
  ids.forEach(id=>{
    const el=document.getElementById(id);
    if(el){
      el.addEventListener("input",()=>autoUpdate(false));
      el.addEventListener("change",()=>autoUpdate(false));
    }
  });
}

function refreshConclusion(){
  const keepRS = val("rumah_sakit");
  const keepTemplate = val("template_file");
  document.querySelectorAll("input, textarea").forEach(el=>{
    if(el.type==="checkbox") el.checked=false;
    else el.value="";
  });
  if(document.getElementById("rumah_sakit")) document.getElementById("rumah_sakit").value=keepRS || "yarsi";
  if(document.getElementById("template_file") && keepTemplate) document.getElementById("template_file").value=keepTemplate;
  if(document.getElementById("tgl_periksa")) document.getElementById("tgl_periksa").valueAsDate=new Date();
  syncAorticValve();
  renderReportPreview();
  document.getElementById("status").className="result ok";
  document.getElementById("status").innerHTML="Form sudah dikosongkan untuk pasien baru.";
}
function validateRequired(){let req=[["nama","Nama"],["umur","Umur"],["jenis_kelamin","Jenis kelamin"],["no_rm","No. RM"],["tgl_periksa","Tanggal pemeriksaan"],["diagnosis","Diagnosis"]],miss=[];for(const [id,l] of req)if(!val(id).trim())miss.push(l);return miss}
function makeData(){if(!val("kesimpulan_final"))previewData();return{nama:val("nama"),umur:val("umur"),jenis_kelamin:val("jenis_kelamin"),no_rm:val("no_rm"),tgl_periksa:formatDate(val("tgl_periksa")),diagnosis:val("diagnosis"),aorta:cmToMmValue(val("aorta")),lv_edd:cmToMmValue(val("lv_edd")),la:cmToMmValue(val("la")),lv_esd:cmToMmValue(val("lv_esd")),ef:val("ef"),ivsd:cmToMmValue(val("ivsd")),rwt:(refreshRWT()||val("rwt")),ivss:cmToMmValue(val("ivss")),lvmi:val("lvmi"),lvpw:cmToMmValue(val("lvpw")),erap:val("erap"),tapse:cmToMmValue(val("tapse")),dimensi:val("dimensi"),lvh:getLVH(),kontrak_lv:val("kontrak_lv")||getKontrakLV(),kontrak_rv:val("kontrak_rv")||getKontrakRV(),segmentasi:val("segmentasi"),katup_aorta:val("katup_aorta"),katup_mitral:val("katup_mitral"),katup_trikuspid:val("katup_trikuspid"),katup_pulmonal:val("katup_pulmonal"),ea:val("ea"),dt:val("dt"),ee:val("ee"),ao_vmax:val("ao_vmax"),fungsi_sistolik:getSystolic(),katup_summary:val("katup_summary"),kontraktilitas_rv:val("kontraktilitas_rv")||getKontrakRVConclusion(),kesimpulan_final: getFinalConclusionV357()}}
function parseReportText(){let t=val("reportText");parseTextToFields(t);autoUpdate(false);document.getElementById("importStatus").className="result ok";document.getElementById("importStatus").innerHTML="Teks dibaca. Silakan review/edit field yang terisi."}
function grab(t,patterns){for(const p of patterns){let m=t.match(p);if(m)return m[1].replace(",",".")}return""}
function normalizeOcrText(t){
  return String(t||"")
    .replace(/[，]/g,",")
    .replace(/[“”]/g,'"')
    .replace(/[’`´]/g,"'")
    .replace(/\s+/g," ")
    .replace(/O(?=\d)/g,"0")
    .replace(/(?<=\d)O/g,"0")
    .trim();
}
function normDecimal(x){
  if(!x) return "";
  x=String(x).replace(",",".").replace(/[^\d.]/g,"");
  if(!x) return "";
  return x;
}
function decimalEcho(id,x){
  x=normDecimal(x);
  if(!x) return "";
  let n=parseFloat(x);
  if(isNaN(n)) return "";
  // common OCR issue: 15 means 1.5 for TAPSE; 046 means 0.46 for RWT; 18 can mean 1.8 for E/A
  if(id==="tapse" && n>5 && n<30) return String(n/10);
  if(id==="rwt" && n>2 && n<100) return String(n/100);
  if((id==="ea" || id==="dt") && n>5 && n<30) return String(n/10);
  if(id==="ee" && n<1) return String(n*10);
  return String(n);
}
function grabSmart(t, patterns){
  for(const p of patterns){
    let m=t.match(p);
    if(m && m[1]) return normDecimal(m[1]);
  }
  return "";
}
function parseTextToFields(t){
  t=normalizeOcrText(t);
  const map={
    ef:[
      /\b(?:EF|Ejection\s*Fraction|LVEF)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)\s*%?/i,
      /\bSimpson.*?([0-9]+(?:[.,][0-9]+)?)\s*%/i
    ],
    lv_edd:[
      /\b(?:LV\s*EDD|LVEDD|LVIDd|LVIDD|LV\s*diastolic\s*diameter)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    lv_esd:[
      /\b(?:LV\s*ESD|LVESD|LVIDs|LVIDS|LV\s*systolic\s*diameter)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    la:[
      /\b(?:LA|Left\s*Atrium|LAD)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    aorta:[
      /\b(?:Aorta|Ao\s*Root|Aortic\s*Root|AO)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    ivsd:[
      /\b(?:IVSD|IVSd|IVS\s*d|IVS)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    ivss:[
      /\b(?:IVSS|IVSs|IVS\s*s)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    lvpw:[
      /\b(?:LVPW|LVPWd|PWd|Posterior\s*Wall)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    lvmi:[
      /\b(?:LVMI|LV\s*Mass\s*Index)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    rwt:[
      /\b(?:RWT|Relative\s*Wall\s*Thickness)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    tapse:[
      /\b(?:TAPSE)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    ee:[
      /\b(?:E\/e['’]?|E\s*\/\s*e['’]?|E:e['’]?|E e['’]?|E\/E['’]?)\s*(?:average|avg)?\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    ea:[
      /\b(?:E\/A|E\s*\/\s*A|E:A)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    dt:[
      /\b(?:DT|Decel(?:eration)?\s*Time)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    ao_vmax:[
      /\b(?:Ao\s*Vmax|AV\s*Vmax|Aortic\s*Vmax|Vmax\s*Ao)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    erap:[
      /\b(?:eRAP|RAP|RA\s*pressure)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ],
    ar_pht:[
      /\b(?:AR\s*PHT|PHT\s*AR|Pressure\s*Half\s*Time)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i
    ]
  };
  let found=[];
  for(const id in map){
    let x=grabSmart(t,map[id]);
    if(x && document.getElementById(id)){
      let y=decimalEcho(id,x);
      set(id,y);
      found.push(`${id}=${y}`);
    }
  }

  // Smart valve hints
  if(/\bMR\b|Mitral\s*Regurg/i.test(t)){
    const vc=grabSmart(t,[/\bMR.*?\bVC\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i,/\bVC\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?).*?\bMR\b/i]);
    if(vc) set("katup_mitral",`MR VC ${decimalEcho("ea",vc)} cm`);
    else if(!val("katup_mitral")) set("katup_mitral","MR");
  }
  if(/\bTR\b|Tricuspid\s*Regurg/i.test(t)){
    const trv=grabSmart(t,[/\bTR\s*Vmax\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i,/\bTR.*?Vmax\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/i]);
    if(trv) set("katup_trikuspid",`TR Vmax ${decimalEcho("ea",trv)} m/s`);
    else if(!val("katup_trikuspid")) set("katup_trikuspid","TR");
  }
  if(val("ar_pht")){
    set("ar_status","yes");
    syncAorticValve();
  } else if(/\bAR\b|Aortic\s*Regurg/i.test(t)) {
    set("ar_status","yes");
    syncAorticValve();
  }

  document.getElementById("importStatus").className="result ok";
  document.getElementById("importStatus").innerHTML=`Smart parser selesai. Field terbaca: ${found.length ? found.join(", ") : "belum ada angka cocok"}. Review/edit manual tetap wajib.`;
  autoUpdate(false);
}
async function ocrCanvasToText(canvas){
  await loadTesseract();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  const res=await Tesseract.recognize(blob,"eng");
  return res.data.text || "";
}
function seekVideo(video,time){
  return new Promise(resolve=>{
    const done=()=>{video.removeEventListener("seeked",done);resolve();}
    video.addEventListener("seeked",done);
    video.currentTime=time;
  });
}
async function autoScanVideoFrames(){
  try{
    const video=document.getElementById("videoPreview");
    if(!video.src) throw new Error("Upload MP4 dulu.");
    if(!video.duration || isNaN(video.duration)) throw new Error("Video belum siap. Tunggu sebentar lalu ulangi.");
    const interval=Math.max(0.5,parseFloat(val("scanInterval")||"2"));
    const maxFrames=Math.max(1,parseInt(val("maxFrames")||"8"));
    const minLen=Math.max(0,parseInt(val("minTextLen")||"15"));
    const canvas=document.getElementById("frameCanvas");
    const ctx=canvas.getContext("2d");
    canvas.width=video.videoWidth||1280;
    canvas.height=video.videoHeight||720;
    canvas.classList.remove("hidden");

    await loadTesseract();

    let times=[];
    for(let t=0;t<video.duration && times.length<maxFrames;t+=interval) times.push(t);
    if(!times.length) times=[0];

    let combined="";
    let best={text:"",len:0,time:0};
    for(let i=0;i<times.length;i++){
      document.getElementById("importStatus").className="result";
      document.getElementById("importStatus").innerHTML=`v8 auto scan: frame ${i+1}/${times.length} pada detik ${times[i].toFixed(1)}...`;
      await seekVideo(video,Math.min(times[i],Math.max(0,video.duration-0.1)));
      ctx.drawImage(video,0,0,canvas.width,canvas.height);
      const text=await ocrCanvasToText(canvas);
      const clean=normalizeOcrText(text);
      if(clean.length>=minLen) combined += `\n\n--- AUTO FRAME ${i+1} @ ${times[i].toFixed(1)}s ---\n` + clean;
      if(clean.length>best.len) best={text:clean,len:clean.length,time:times[i]};
    }
    if(!combined && best.text) combined=best.text;
    document.getElementById("reportText").value=combined;
    parseTextToFields(combined);
    document.getElementById("importStatus").className="result ok";
    document.getElementById("importStatus").innerHTML=`v8 scan selesai. Frame terbaik sekitar detik ${best.time.toFixed(1)}. Smart parser sudah mencoba mengisi field. Review/edit manual tetap wajib.`;
  }catch(e){
    document.getElementById("importStatus").className="result error";
    document.getElementById("importStatus").innerHTML=e.message;
  }
}
async function loadTesseract(){if(window.Tesseract)return;await new Promise((resolve,reject)=>{let s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";s.onload=resolve;s.onerror=()=>reject(new Error("OCR engine gagal dimuat. Gunakan import teks."));document.head.appendChild(s)})}
async function ocrMultipleImages(){
  try{
    let files=document.getElementById("ocrImages").files;
    if(!files.length)throw new Error("Pilih minimal 1 gambar dulu");
    document.getElementById("importStatus").className="result";
    document.getElementById("importStatus").innerHTML=`Memuat OCR...`;
    await loadTesseract();
    let combined="";
    for(let i=0;i<files.length;i++){
      document.getElementById("importStatus").innerHTML=`OCR gambar ${i+1}/${files.length}...`;
      let res=await Tesseract.recognize(files[i],"eng");
      combined += `\n\n--- IMAGE ${i+1}: ${files[i].name} ---\n` + res.data.text;
    }
    document.getElementById("reportText").value=combined;
    parseTextToFields(combined);
    autoUpdate(false);
    document.getElementById("importStatus").className="result ok";
    document.getElementById("importStatus").innerHTML=`OCR selesai dari ${files.length} gambar. Review/edit field yang terisi.`;
  }catch(e){
    document.getElementById("importStatus").className="result error";
    document.getElementById("importStatus").innerHTML=e.message;
  }
}
function escapeXml(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function escapeXmlWithBreaks(s){return String(s??"").split(/\r?\n/).map(escapeXml).join("</w:t><w:br/><w:t>")}
function escapeRegex(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function placeholderPattern(key){return new RegExp(("{{"+key+"}}").split("").map(ch=>escapeRegex(ch)).join("(?:<[^>]+>)*"),"g")}
function replacePlaceholders(xml,data){for(const k in data)xml=xml.replace(placeholderPattern(k),escapeXmlWithBreaks(data[k]));const rem="\\{(?:<[^>]+>)*\\{(?:<[^>]+>)*(?:[a-zA-Z0-9_]+(?:<[^>]+>)*)+\\}(?:<[^>]+>)*\\}";return xml.replace(new RegExp(rem,"g"),"")}
function rd16(a,o){return a[o]|(a[o+1]<<8)}function rd32(a,o){return(a[o]|(a[o+1]<<8)|(a[o+2]<<16)|(a[o+3]<<24))>>>0}
const crcTable=(()=>{let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();function crc32(u8){let c=0xffffffff;for(let i=0;i<u8.length;i++)c=crcTable[(c^u8[i])&255]^(c>>>8);return(c^0xffffffff)>>>0}
function parseStoredZip(buf){let u8=new Uint8Array(buf),eocd=-1;for(let i=u8.length-22;i>=0;i--){if(rd32(u8,i)===0x06054b50){eocd=i;break}}if(eocd<0)throw new Error("Template bukan DOCX valid");let total=rd16(u8,eocd+10),cdOffset=rd32(u8,eocd+16),p=cdOffset,files=[],dec=new TextDecoder();for(let i=0;i<total;i++){let method=rd16(u8,p+10),csize=rd32(u8,p+20),nlen=rd16(u8,p+28),xlen=rd16(u8,p+30),clen=rd16(u8,p+32),lho=rd32(u8,p+42),name=dec.decode(u8.slice(p+46,p+46+nlen));if(method!==0)throw new Error("Template lama. Upload ZIP v35.7 PRO ini ke root repo.");let lp=lho,ln=rd16(u8,lp+26),lx=rd16(u8,lp+28),start=lp+30+ln+lx;files.push({name,data:u8.slice(start,start+csize)});p+=46+nlen+xlen+clen}return files}
function buildStoredZip(files){const enc=new TextEncoder(),entries=[];let cdSize=0,dataSize=0,offset=0;for(const f of files){const name=enc.encode(f.name),data=f.data,crc=crc32(data),localSize=30+name.length+data.length,centralSize=46+name.length;entries.push({name,data,crc,offset});dataSize+=localSize;cdSize+=centralSize;offset+=localSize}const out=new Uint8Array(dataSize+cdSize+22);let p=0;function w16(x){out[p++]=x&255;out[p++]=(x>>>8)&255}function w32(x){out[p++]=x&255;out[p++]=(x>>>8)&255;out[p++]=(x>>>16)&255;out[p++]=(x>>>24)&255}function copy(u){out.set(u,p);p+=u.length}for(const e of entries){w32(0x04034b50);w16(20);w16(0);w16(0);w16(0);w16(0);w32(e.crc);w32(e.data.length);w32(e.data.length);w16(e.name.length);w16(0);copy(e.name);copy(e.data)}const cdOffset=p;for(const e of entries){w32(0x02014b50);w16(20);w16(20);w16(0);w16(0);w16(0);w16(0);w32(e.crc);w32(e.data.length);w32(e.data.length);w16(e.name.length);w16(0);w16(0);w16(0);w16(0);w32(0);w32(e.offset);copy(e.name)}const finalCdSize=p-cdOffset;w32(0x06054b50);w16(0);w16(0);w16(entries.length);w16(entries.length);w32(finalCdSize);w32(cdOffset);w16(0);return out}
function cleanName(s){return String(s||"").replace(/[^a-zA-Z0-9_-]+/g,"_").replace(/_+/g,"_").replace(/^_|_$/g,"")}
function outputFileName(){let prefix=cleanName(val("filePrefix")||"Echo_Dewasa_YARSI"),nama=cleanName(val("nama")||"pasien"),rm=cleanName(val("no_rm")||"RM"),tgl=cleanName(formatDate(val("tgl_periksa")).replaceAll("/","-")||"tanggal");if(val("fileFormat")==="rm_nama")return`${prefix}_${rm}_${nama}.docx`;if(val("fileFormat")==="nama_saja")return`${prefix}_${nama}.docx`;return`${prefix}_${nama}_${rm}_${tgl}.docx`}

function syncTemplateSelection(){
  const rs = val("rumah_sakit") || "yarsi";
  const sel = document.getElementById("template_file");
  if(rs === "adnaan"){
    sel.value = "template_adnaan_echo_dewasa.docx";
    document.getElementById("templateInfo").innerHTML = "Template aktif: Echo Dewasa - RSUD dr. Adnaan WD Payakumbuh.";
    set("filePrefix","Echo_Dewasa_ADNAAN");
  } else {
    sel.value = "template_yarsi_echo_dewasa.docx";
    document.getElementById("templateInfo").innerHTML = "Template aktif: Echo Dewasa - RSI Ibnu Sina YARSI Payakumbuh.";
    set("filePrefix","Echo_Dewasa_YARSI");
  }
}
function activeTemplateFile(){
  const x = val("template_file");
  return x || "template_yarsi_echo_dewasa.docx";
}

async function generateDocx(){try{/* preserve manual Kesimpulan Final */ renderWordPreviewFinal();let miss=validateRequired();if(miss.length){document.getElementById("status").className="result error";document.getElementById("status").innerHTML="<b>Data belum lengkap:</b> "+miss.join(", ");return}let r=await fetch(activeTemplateFile(),{cache:"no-store"});if(!r.ok)throw new Error("Template tidak ditemukan di root GitHub: "+activeTemplateFile());let files=parseStoredZip(await r.arrayBuffer()),data=makeData(),dec=new TextDecoder(),enc=new TextEncoder();for(let f of files)if(f.name.endsWith(".xml")){let xml=dec.decode(f.data);if(xml.includes("{{"))f.data=enc.encode(replacePlaceholders(xml,data))}let out=buildStoredZip(files),blob=new Blob([out],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}),fname=outputFileName();if(navigator.canShare&&navigator.canShare({files:[new File([blob],fname,{type:blob.type})]})){try{await navigator.share({files:[new File([blob],fname,{type:blob.type})],title:fname,text:"Laporan Echo"});document.getElementById("status").className="result ok";document.getElementById("status").innerHTML=`Berhasil dibuat dan dibuka menu share: <b>${fname}</b>`;return}catch(e){}}let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);document.getElementById("status").className="result ok";document.getElementById("status").innerHTML=`Berhasil generate: <b>${fname}</b><br>Jika Safari membuka file, tap Share → Save to Files / Open in Word.`}catch(e){document.getElementById("status").className="result error";document.getElementById("status").innerHTML="<b>Gagal generate:</b> "+e.message+"<br>Pastikan semua file ZIP v35.7 PRO di-upload ke root repo dan refresh Safari."}}
function validateRequired(){let req=[["nama","Nama"],["umur","Umur"],["jenis_kelamin","Jenis kelamin"],["no_rm","No. RM"],["tgl_periksa","Tanggal pemeriksaan"],["diagnosis","Diagnosis"]],miss=[];for(const [id,l] of req)if(!val(id).trim())miss.push(l);return miss}
function fillSample(){let s={nama:"Budi Santoso",umur:"68",jenis_kelamin:"Laki-laki",no_rm:"00234567",diagnosis:"CHF, HHD",aorta:"22",la:"45",lv_edd:"56",lv_esd:"42",ef:"38",ivsd:"13",rwt:"0.46",ivss:"12",lvmi:"142",lvpw:"12",erap:"12",tapse:"15",dimensi:"RA, RV dilatasi",segmentasi:"Hipokinetik anterior dan inferior, segmen lain normokinetik",aorta_kuspis:"3 kuspis",aorta_calc:"(+)",ar_status:"yes",ar_pht:"480",katup_mitral:"MR VC 0.35 cm",katup_trikuspid:"TR Vmax 3.2 m/s, TVG 41 mmHg",katup_pulmonal:"dbn",ea:"1.8",dt:"0.18",ee:"22",ao_vmax:"1.4"};for(const k in s)if(document.getElementById(k))set(k,s[k]);document.getElementById("tgl_periksa").valueAsDate=new Date();
syncAorticValve();
attachAutoRefresh();
syncTemplateSelection();
["lvpw","lv_edd"].forEach(id=>{const el=document.getElementById(id); if(el) el.addEventListener("input",()=>{refreshRWT();});});
renderReportPreview();previewData()}
document.getElementById("tgl_periksa").valueAsDate=new Date();
syncAorticValve();
attachAutoRefresh();
syncTemplateSelection();
["lvpw","lv_edd"].forEach(id=>{const el=document.getElementById(id); if(el) el.addEventListener("input",()=>{refreshRWT();});});
renderReportPreview();

// ===== v35.7 PRO final overrides: LVH, valves, newlines, preview =====
function normalizeNewlinesV32(s){ return String(s||"").replace(/\\n/g, "\n"); }
function setTextAreaV32(id, text){ const el=document.getElementById(id); if(el) el.value=normalizeNewlinesV32(text); }
function safeNumFromTextV32(text, regex){
  const m=String(text||"").toLowerCase().match(regex);
  if(!m) return null;
  const n=parseFloat(String(m[1]).replace(",","."));
  return isNaN(n)?null:n;
}
function getGenderShort(){
  const jk=(val("jenis_kelamin")||"").toLowerCase();
  if(jk.includes("p") || jk.includes("wanita") || jk.includes("female")) return "P";
  return "L";
}
function lvmiThreshold(){ return getGenderShort()==="P" ? 95 : 115; }
function getRWTCalculated(){
  const lvpw=num("lvpw"), lvdd=num("lv_edd");
  if(lvpw===null || lvdd===null || lvdd===0) return "";
  return ((2*lvpw)/lvdd).toFixed(2);
}
function refreshRWT(){
  const r=getRWTCalculated();
  if(r && document.getElementById("rwt")) set("rwt",r);
  return r;
}
function getLVHAuto(){
  refreshRWT();
  const lvmi=num("lvmi"), rwt=num("rwt");
  if(lvmi===null || rwt===null) return "";
  const highMass=lvmi>lvmiThreshold(), highRwt=rwt>0.42;
  if(!highMass && !highRwt) return "LVH (-)";
  if(!highMass && highRwt) return "LVH (+) konsentrik remodelling";
  if(highMass && highRwt) return "LVH (+) konsentrik hipertrofi";
  if(highMass && !highRwt) return "LVH (+) eksentrik hipertrofi";
  return "";
}
function getLVH(){
  const mode=val("lvhMode");
  if(mode==="manual") return val("lvhManual");
  if(mode && mode!=="auto") return mode;
  return getLVHAuto();
}
function getDiastolicGrade(){
  const ee=num("ee"), ea=num("ea"), dt=num("dt");
  if(ee===null && ea===null && dt===null) return "";
  if(ea!==null && ea>=2) return "fungsi diastolic LV gangguan restriktif (Grade III)";
  if(ee!==null && ee>=14) return "fungsi diastolic LV gangguan kompliens (Grade II)";
  if(ea!==null && ea<0.8) return "fungsi diastolic LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee>=10 && ee<14) return "fungsi diastolic LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee<10) return "fungsi diastolic LV normal";
  return "";
}
function mvaAverageFromMitralV32(text){
  const t=String(text||"").toLowerCase();
  const vti=safeNumFromTextV32(t,/mva\s*\(?\s*vti\s*\)?\s*([0-9.,]+)/);
  const plan=safeNumFromTextV32(t,/(?:planimetri|planimetry)\s*\)?\s*([0-9.,]+)/);
  const generic=safeNumFromTextV32(t,/mva\s*([0-9.,]+)/);
  const vals=[];
  if(vti!==null) vals.push(vti);
  if(plan!==null) vals.push(plan);
  if(vals.length) return vals.reduce((a,b)=>a+b,0)/vals.length;
  return generic;
}
function getValveItems(){
  const out=[];
  const mitral=(val("katup_mitral")||"").toLowerCase();
  const aorta=(val("katup_aorta")||"").toLowerCase();
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase();
  const pulmonal=(val("katup_pulmonal")||"").toLowerCase();

  const m=[];
  let mrVC=safeNumFromTextV32(mitral,/(?:mr\s*)?vc\s*([0-9.,]+)/);
  if(mrVC!==null){
    if(mrVC<0.3) m.push("MR mild"); else if(mrVC<0.7) m.push("MR moderate"); else m.push("MR severe");
  } else if(mitral.includes("mr")){
    if(mitral.includes("severe")) m.push("MR severe"); else if(mitral.includes("moderate")) m.push("MR moderate"); else if(mitral.includes("mild")) m.push("MR mild");
  }
  let mva=mvaAverageFromMitralV32(mitral);
  if(mva!==null){
    if(mva>1.5) m.push("MS mild"); else if(mva>=1.0) m.push("MS moderate"); else m.push("MS severe");
  }
  if(m.length) out.push(m.join(", "));

  const a=[];
  let arPHT=safeNumFromTextV32(aorta,/(?:ar\s*)?pht\s*([0-9.,]+)/);
  if(arPHT===null) arPHT=num("ar_pht");
  if(arPHT!==null){
    if(arPHT>500) a.push("AR mild"); else if(arPHT>=200) a.push("AR moderate"); else a.push("AR severe");
  } else if(aorta.includes("ar")){
    if(aorta.includes("severe")) a.push("AR severe"); else if(aorta.includes("moderate")) a.push("AR moderate"); else if(aorta.includes("mild")) a.push("AR mild");
  }
  let avVmax=safeNumFromTextV32(aorta,/(?:ao|av|as)?\s*vmax\s*([0-9.,]+)/);
  if(avVmax===null) avVmax=num("ao_vmax");
  if(avVmax!==null && avVmax>0){
    if(avVmax<3) a.push("AS mild"); else if(avVmax<=4) a.push("AS moderate"); else a.push("AS severe");
  }
  if(a.length) out.push(a.join(", "));

  const tr=[];
  let trVmax=safeNumFromTextV32(tricuspid,/tr\s*vmax\s*([0-9.,]+)/);
  if(trVmax===null) trVmax=safeNumFromTextV32(tricuspid,/([0-9.,]+)\s*m\/s/);
  if(trVmax!==null){
    const tvg=Math.round(4*trVmax*trVmax);
    if(trVmax>3.4) tr.push(`TR severe, TVG ${tvg} mmHg, high probability PH`);
    else if(trVmax>=2.9) tr.push(`TR moderate, TVG ${tvg} mmHg, intermediate probability PH`);
    else tr.push(`TR mild, TVG ${tvg} mmHg, low probability PH`);
  } else if(tricuspid.includes("tr")){
    if(tricuspid.includes("severe")) tr.push("TR severe"); else if(tricuspid.includes("moderate")) tr.push("TR moderate"); else if(tricuspid.includes("mild")) tr.push("TR mild");
  }
  let tvMean=safeNumFromTextV32(tricuspid,/(?:mean|mg)\s*([0-9.,]+)/);
  if(tvMean!==null){
    if(tvMean<2) tr.push("TS mild"); else if(tvMean<=6) tr.push("TS moderate"); else tr.push("TS severe");
  }
  if(tr.length) out.push(tr.join(", "));

  const p=[];
  let prGrad=safeNumFromTextV32(pulmonal,/(?:pr\s*)?(?:gradient|grad)\s*([0-9.,]+)/);
  if(prGrad!==null){
    if(prGrad<10) p.push("PR mild"); else if(prGrad<30) p.push("PR moderate"); else p.push("PR severe");
  } else if(pulmonal.includes("pr")){
    if(pulmonal.includes("severe")) p.push("PR severe"); else if(pulmonal.includes("moderate")) p.push("PR moderate"); else if(pulmonal.includes("mild")) p.push("PR mild");
  }
  let psVmax=safeNumFromTextV32(pulmonal,/(?:ps\s*)?vmax\s*([0-9.,]+)/);
  if(psVmax!==null){
    if(psVmax<3) p.push("PS mild"); else if(psVmax<=4) p.push("PS moderate"); else p.push("PS severe");
  }
  if(p.length) out.push(p.join(", "));
  return out;
}
function getKontrakLV(){
  const ef=num("ef");
  if(ef===null) return "";
  if(ef>=55) return `Baik, EF ${ef} %`;
  if(ef>=45) return `Menurun ringan, EF ${ef} %`;
  if(ef>=30) return `Menurun sedang, EF ${ef} %`;
  return `Menurun berat, EF ${ef} %`;
}
function getFungsiSistolikLV(){
  const ef=num("ef");
  if(ef===null) return "";
  if(ef>=55) return `Fungsi sistolik global LV baik, EF ${ef} %`;
  if(ef>=45) return `Fungsi sistolik global LV menurun ringan, EF ${ef} %`;
  if(ef>=30) return `Fungsi sistolik global LV menurun sedang, EF ${ef} %`;
  return `Fungsi sistolik global LV menurun berat, EF ${ef} %`;
}
function getKontrakRV(){
  const tapse=num("tapse");
  if(tapse===null) return "";
  return tapse>=1.7 ? `Baik, TAPSE ${tapse} cm` : `Menurun, TAPSE ${tapse} cm`;
}
function getKontrakRVConclusion(){
  const tapse=num("tapse");
  if(tapse===null) return "";
  return tapse>=1.7 ? "Kontraktilitas RV baik" : "Kontraktilitas RV menurun";
}
function updateClinicalCalculatedFields(){
  refreshRWT();
  if(document.getElementById("kontrak_lv")) set("kontrak_lv",getKontrakLV());
  if(document.getElementById("kontrak_rv")) set("kontrak_rv",getKontrakRV());
  if(document.getElementById("kontraktilitas_rv")) set("kontraktilitas_rv",getKontrakRVConclusion());
  const valves=getValveItems();
  if(document.getElementById("katup_summary")) setTextAreaV32("katup_summary", valves.length ? valves.map(x=>"- "+x).join("\n") : "- Katup - katup baik");
}
function buildAutoSummaryFinal(){
  updateClinicalCalculatedFields();
  const lines=[];
  const dimensi=val("dimensi"), sistolik=getFungsiSistolikLV(), segmentasi=val("segmentasi"), lvh=getLVH(), diastolic=getDiastolicGrade(), valves=getValveItems(), rv=getKontrakRVConclusion();
  if(dimensi && dimensi!=="dbn") lines.push(dimensi);
  if(sistolik) lines.push(sistolik);
  if(segmentasi) lines.push(segmentasi);
  if(lvh && lvh!=="LVH (-)" && lvh!=="(-)"){
    if(diastolic && !diastolic.includes("normal")) lines.push(`${lvh} dengan ${diastolic}`); else lines.push(lvh);
  } else if(diastolic && !diastolic.includes("normal")) lines.push(diastolic.charAt(0).toUpperCase()+diastolic.slice(1));
  if(valves.length) valves.forEach(v=>lines.push(v)); else lines.push("Katup - katup baik");
  if(rv) lines.push(rv);
  const seen=new Set();
  return lines.filter(x=>{x=String(x||"").trim(); if(!x||seen.has(x)) return false; seen.add(x); return true;}).map(x=>"- "+x).join("\n");
}
function forceFinalization(){
  if(typeof syncAorticValve==="function") syncAorticValve();
  updateClinicalCalculatedFields();
  const type=(typeof getClinicalType==="function") ? getClinicalType() : "auto";
  const locked=document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  if(type==="manual"){
    if(!val("kesimpulan_final")) setTextAreaV32("kesimpulan_final",buildAutoSummaryFinal());
  } else if(!locked || !val("kesimpulan_final")) setTextAreaV32("kesimpulan_final",buildAutoSummaryFinal());
  else setTextAreaV32("kesimpulan_final",val("kesimpulan_final"));
}
function renderWordPreviewFinal(){
  forceFinalization();
  const safe=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const mm=id=>(typeof cmToMmValue==="function") ? cmToMmValue(val(id)) : val(id);
  const rs=(val("rumah_sakit")==="adnaan") ? "RSUD dr. Adnaan WD Payakumbuh" : "RSI Ibnu Sina YARSI Payakumbuh";
  const template=(typeof activeTemplateFile==="function") ? activeTemplateFile() : "";
  const box=document.getElementById("reportPreview");
  if(!box) return;
  box.innerHTML=`
  <b>${safe(rs)}</b><br><b>Template Word:</b> ${safe(template)}<br><hr>
  <b>Nama:</b> ${safe(val("nama"))} | <b>Umur:</b> ${safe(val("umur"))} th | <b>JK:</b> ${safe(val("jenis_kelamin"))}<br>
  <b>No RM:</b> ${safe(val("no_rm"))} | <b>Tanggal:</b> ${safe(val("tgl_periksa"))}<br>
  <b>Diagnosis:</b> ${safe(val("diagnosis"))}<br><hr>
  <b>Aorta:</b> ${safe(mm("aorta"))} mm | <b>LA:</b> ${safe(mm("la"))} mm | <b>LV EDD:</b> ${safe(mm("lv_edd"))} mm | <b>LV ESD:</b> ${safe(mm("lv_esd"))} mm<br>
  <b>EF:</b> ${safe(val("ef"))} % | <b>IVSD:</b> ${safe(mm("ivsd"))} mm | <b>RWT:</b> ${safe(val("rwt"))} | <b>LVMI:</b> ${safe(val("lvmi"))}<br>
  <b>LVPWd:</b> ${safe(mm("lvpw"))} mm | <b>TAPSE:</b> ${safe(mm("tapse"))} mm<br><hr>
  <b>Katup Aorta:</b><br>${safe(val("katup_aorta")).replace(/\n/g,"<br>")}<br>
  <b>Katup Mitral:</b><br>${safe(val("katup_mitral")).replace(/\n/g,"<br>")}<br>
  <b>Katup Trikuspid:</b><br>${safe(val("katup_trikuspid")).replace(/\n/g,"<br>")}<br>
  <b>Katup Pulmonal:</b><br>${safe(val("katup_pulmonal")).replace(/\n/g,"<br>")}<br><hr>
  <b>Kesimpulan Final:</b><br>${safe(val("kesimpulan_final")).replace(/\n/g,"<br>")}
  `;
}
function previewData(){
  renderWordPreviewFinal();
  if(document.getElementById("status")){
    document.getElementById("status").className="result ok";
    document.getElementById("status").innerHTML="<b>Preview final dibuat.</b> Kesimpulan katup, LVH, dan auto summary sudah difinalisasi.";
  }
}
function renderReportPreview(){ renderWordPreviewFinal(); }


// ===== v35.7 PRO override: mm input + tolerant valve parsing =====
function normalizeNewlinesV33(s){ return String(s||"").replace(/\\n/g, "\n"); }
function setTextAreaV33(id, text){ const el=document.getElementById(id); if(el) el.value=normalizeNewlinesV33(text); }
function parseNumLooseV33(x){
  if(x===null || x===undefined) return null;
  const m = String(x).replace(",",".").match(/-?\d+(?:\.\d+)?/);
  if(!m) return null;
  const n = parseFloat(m[0]);
  return isNaN(n) ? null : n;
}
function safeNumFromTextV33(text, patterns){
  const t = String(text||"").toLowerCase().replace(/,/g,".");
  const arr = Array.isArray(patterns) ? patterns : [patterns];
  for(const rgx of arr){
    const m = t.match(rgx);
    if(m && m[1]!==undefined){
      const n = parseNumLooseV33(m[1]);
      if(n!==null) return n;
    }
  }
  return null;
}
function mmValue(id){
  const n = parseNumLooseV33(val(id));
  return n===null ? "" : String(n).replace(/\.0$/,"");
}
function cmToMmValue(x){
  // v35.7 PRO: major dimensions are input directly in mm.
  const n = parseNumLooseV33(x);
  return n===null ? "" : String(n).replace(/\.0$/,"");
}
function getRWTCalculated(){
  const lvpw=parseNumLooseV33(val("lvpw"));
  const lvdd=parseNumLooseV33(val("lv_edd"));
  if(lvpw===null || lvdd===null || lvdd===0) return "";
  return ((2*lvpw)/lvdd).toFixed(2);
}
function refreshRWT(){
  const r=getRWTCalculated();
  if(r && document.getElementById("rwt")) set("rwt",r);
  return r;
}
function getGenderShort(){
  const jk=(val("jenis_kelamin")||"").toLowerCase();
  if(jk.includes("p") || jk.includes("wanita") || jk.includes("female")) return "P";
  return "L";
}
function lvmiThreshold(){ return getGenderShort()==="P" ? 95 : 115; }
function getLVH(){
  const mode=val("lvhMode");
  if(mode==="manual") return val("lvhManual");
  if(mode && mode!=="auto") return mode;
  refreshRWT();
  const lvmi=parseNumLooseV33(val("lvmi"));
  const rwt=parseNumLooseV33(val("rwt"));
  if(lvmi===null || rwt===null) return "";
  const highMass=lvmi>lvmiThreshold();
  const highRwt=rwt>0.42;
  if(!highMass && !highRwt) return "LVH (-)";
  if(!highMass && highRwt) return "LVH (+) konsentrik remodelling";
  if(highMass && highRwt) return "LVH (+) konsentrik hipertrofi";
  if(highMass && !highRwt) return "LVH (+) eksentrik hipertrofi";
  return "";
}
function getDiastolicGrade(){
  const ee=parseNumLooseV33(val("ee"));
  const ea=parseNumLooseV33(val("ea"));
  const dt=parseNumLooseV33(val("dt"));
  if(ee===null && ea===null && dt===null) return "";
  if(ea!==null && ea>=2) return "fungsi diastolic LV gangguan restriktif (Grade III)";
  if(ee!==null && ee>=14) return "fungsi diastolic LV gangguan kompliens (Grade II)";
  if(ea!==null && ea<0.8) return "fungsi diastolic LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee>=10 && ee<14) return "fungsi diastolic LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee<10) return "fungsi diastolic LV normal";
  return "";
}
function mvaAverageFromMitralV33(text){
  const t=String(text||"").toLowerCase().replace(/,/g,".");
  const vti=safeNumFromTextV33(t,[
    /mva\s*\(?\s*vti\s*\)?\s*[:=]?\s*([0-9.]+)/,
    /vti\s*[:=]?\s*([0-9.]+)\s*(?:cm2|cm²)?/,
    /mva\s+by\s+vti\s*[:=]?\s*([0-9.]+)/
  ]);
  const plan=safeNumFromTextV33(t,[
    /(?:planimetri|planimetry|plan)\s*\)?\s*[:=]?\s*([0-9.]+)/,
    /mva\s*\(?\s*(?:planimetri|planimetry|plan)\s*\)?\s*[:=]?\s*([0-9.]+)/
  ]);
  const generic=safeNumFromTextV33(t,[
    /mva\s*[:=]?\s*([0-9.]+)\s*(?:cm2|cm²)?/
  ]);
  const vals=[];
  if(vti!==null) vals.push(vti);
  if(plan!==null) vals.push(plan);
  if(vals.length) return vals.reduce((a,b)=>a+b,0)/vals.length;
  return generic;
}
function getValveItems(){
  const out=[];
  const mitral=(val("katup_mitral")||"").toLowerCase();
  const aorta=(val("katup_aorta")||"").toLowerCase();
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase();
  const pulmonal=(val("katup_pulmonal")||"").toLowerCase();

  const m=[];
  let mrVC=safeNumFromTextV33(mitral,[
    /(?:mr\s*)?vc\s*[:=]?\s*([0-9.]+)/,
    /vena\s*contracta\s*[:=]?\s*([0-9.]+)/,
    /vc\s*([0-9.]+)/
  ]);
  if(mrVC!==null){
    if(mrVC<0.3) m.push("MR mild");
    else if(mrVC<0.7) m.push("MR moderate");
    else m.push("MR severe");
  } else if(mitral.includes("mr")){
    if(mitral.includes("severe")) m.push("MR severe");
    else if(mitral.includes("moderate")) m.push("MR moderate");
    else if(mitral.includes("mild")) m.push("MR mild");
  }
  let mva=mvaAverageFromMitralV33(mitral);
  if(mva!==null){
    if(mva>1.5) m.push("MS mild");
    else if(mva>=1.0) m.push("MS moderate");
    else m.push("MS severe");
  }
  if(m.length) out.push(m.join(", "));

  const a=[];
  let arPHT=safeNumFromTextV33(aorta,[
    /(?:ar\s*)?pht\s*[:=]?\s*([0-9.]+)/,
    /pressure\s*half\s*time\s*[:=]?\s*([0-9.]+)/,
    /pht\s*([0-9.]+)/
  ]);
  if(arPHT===null) arPHT=parseNumLooseV33(val("ar_pht"));
  if(arPHT!==null){
    if(arPHT>500) a.push("AR mild");
    else if(arPHT>=200) a.push("AR moderate");
    else a.push("AR severe");
  } else if(aorta.includes("ar")){
    if(aorta.includes("severe")) a.push("AR severe");
    else if(aorta.includes("moderate")) a.push("AR moderate");
    else if(aorta.includes("mild")) a.push("AR mild");
  }
  let avVmax=safeNumFromTextV33(aorta,[
    /(?:ao|av|as|aortic)?\s*vmax\s*[:=]?\s*([0-9.]+)/,
    /vmax\s*[:=]?\s*([0-9.]+)\s*m\/s/,
    /([0-9.]+)\s*m\/s/
  ]);
  if(avVmax===null) avVmax=parseNumLooseV33(val("ao_vmax"));
  if(avVmax!==null && avVmax>0){
    if(avVmax<3) a.push("AS mild");
    else if(avVmax<=4) a.push("AS moderate");
    else a.push("AS severe");
  }
  if(a.length) out.push(a.join(", "));

  const tr=[];
  let trVmax=safeNumFromTextV33(tricuspid,[
    /tr\s*vmax\s*[:=]?\s*([0-9.]+)/,
    /vmax\s*[:=]?\s*([0-9.]+)\s*m\/s/,
    /([0-9.]+)\s*m\/s/
  ]);
  if(trVmax!==null){
    const tvg=Math.round(4*trVmax*trVmax);
    if(trVmax>3.4) tr.push(`TR severe, TVG ${tvg} mmHg, high probability PH`);
    else if(trVmax>=2.9) tr.push(`TR moderate, TVG ${tvg} mmHg, intermediate probability PH`);
    else tr.push(`TR mild, TVG ${tvg} mmHg, low probability PH`);
  } else if(tricuspid.includes("tr")){
    if(tricuspid.includes("severe")) tr.push("TR severe");
    else if(tricuspid.includes("moderate")) tr.push("TR moderate");
    else if(tricuspid.includes("mild")) tr.push("TR mild");
  }
  let tvMean=safeNumFromTextV33(tricuspid,[
    /(?:mean|mg|mean\s*gradient)\s*[:=]?\s*([0-9.]+)/
  ]);
  if(tvMean!==null){
    if(tvMean<2) tr.push("TS mild");
    else if(tvMean<=6) tr.push("TS moderate");
    else tr.push("TS severe");
  }
  if(tr.length) out.push(tr.join(", "));

  const p=[];
  let prGrad=safeNumFromTextV33(pulmonal,[
    /(?:pr\s*)?(?:gradient|grad)\s*[:=]?\s*([0-9.]+)/,
    /pr\s*[:=]?\s*([0-9.]+)/
  ]);
  if(prGrad!==null){
    if(prGrad<10) p.push("PR mild");
    else if(prGrad<30) p.push("PR moderate");
    else p.push("PR severe");
  } else if(pulmonal.includes("pr")){
    if(pulmonal.includes("severe")) p.push("PR severe");
    else if(pulmonal.includes("moderate")) p.push("PR moderate");
    else if(pulmonal.includes("mild")) p.push("PR mild");
  }
  let psVmax=safeNumFromTextV33(pulmonal,[
    /(?:ps\s*)?vmax\s*[:=]?\s*([0-9.]+)/,
    /([0-9.]+)\s*m\/s/
  ]);
  if(psVmax!==null){
    if(psVmax<3) p.push("PS mild");
    else if(psVmax<=4) p.push("PS moderate");
    else p.push("PS severe");
  }
  if(p.length) out.push(p.join(", "));
  return out;
}
function getKontrakLV(){
  const ef=parseNumLooseV33(val("ef"));
  if(ef===null) return "";
  if(ef>=55) return `Baik, EF ${ef} %`;
  if(ef>=45) return `Menurun ringan, EF ${ef} %`;
  if(ef>=30) return `Menurun sedang, EF ${ef} %`;
  return `Menurun berat, EF ${ef} %`;
}
function getFungsiSistolikLV(){
  const ef=parseNumLooseV33(val("ef"));
  if(ef===null) return "";
  if(ef>=55) return `Fungsi sistolik global LV baik, EF ${ef} %`;
  if(ef>=45) return `Fungsi sistolik global LV menurun ringan, EF ${ef} %`;
  if(ef>=30) return `Fungsi sistolik global LV menurun sedang, EF ${ef} %`;
  return `Fungsi sistolik global LV menurun berat, EF ${ef} %`;
}
function getKontrakRV(){
  const tapse=parseNumLooseV33(val("tapse"));
  if(tapse===null) return "";
  return tapse>=17 ? `Baik, TAPSE ${tapse} mm` : `Menurun, TAPSE ${tapse} mm`;
}
function getKontrakRVConclusion(){
  const tapse=parseNumLooseV33(val("tapse"));
  if(tapse===null) return "";
  return tapse>=17 ? "Kontraktilitas RV baik" : "Kontraktilitas RV menurun";
}
function updateClinicalCalculatedFields(){
  refreshRWT();
  if(document.getElementById("kontrak_lv")) set("kontrak_lv",getKontrakLV());
  if(document.getElementById("kontrak_rv")) set("kontrak_rv",getKontrakRV());
  if(document.getElementById("kontraktilitas_rv")) set("kontraktilitas_rv",getKontrakRVConclusion());
  const valves=getValveItems();
  if(document.getElementById("katup_summary")) setTextAreaV33("katup_summary", valves.length ? valves.map(x=>"- "+x).join("\n") : "- Katup - katup baik");
}
function buildAutoSummaryFinal(){
  updateClinicalCalculatedFields();
  const lines=[];
  const dimensi=val("dimensi");
  const sistolik=getFungsiSistolikLV();
  const segmentasi=val("segmentasi");
  const lvh=getLVH();
  const diastolic=getDiastolicGrade();
  const valves=getValveItems();
  const rv=getKontrakRVConclusion();
  if(dimensi && dimensi!=="dbn") lines.push(dimensi);
  if(sistolik) lines.push(sistolik);
  if(segmentasi) lines.push(segmentasi);
  if(lvh && lvh!=="LVH (-)" && lvh!=="(-)"){
    if(diastolic && !diastolic.includes("normal")) lines.push(`${lvh} dengan ${diastolic}`);
    else lines.push(lvh);
  } else if(diastolic && !diastolic.includes("normal")) lines.push(diastolic.charAt(0).toUpperCase()+diastolic.slice(1));
  if(valves.length) valves.forEach(v=>lines.push(v));
  else lines.push("Katup - katup baik");
  if(rv) lines.push(rv);
  const seen=new Set();
  return lines.filter(x=>{
    x=String(x||"").trim();
    if(!x || seen.has(x)) return false;
    seen.add(x);
    return true;
  }).map(x=>"- "+x).join("\n");
}
function forceFinalization(){
  if(typeof syncAorticValve==="function") syncAorticValve();
  updateClinicalCalculatedFields();
  const type=(typeof getClinicalType==="function") ? getClinicalType() : "auto";
  const locked=document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  if(type==="manual"){
    if(!val("kesimpulan_final")) setTextAreaV33("kesimpulan_final",buildAutoSummaryFinal());
  } else if(!locked || !val("kesimpulan_final")) setTextAreaV33("kesimpulan_final",buildAutoSummaryFinal());
  else setTextAreaV33("kesimpulan_final",val("kesimpulan_final"));
}
function renderWordPreviewFinal(){
  forceFinalization();
  const safe=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const rs=(val("rumah_sakit")==="adnaan") ? "RSUD dr. Adnaan WD Payakumbuh" : "RSI Ibnu Sina YARSI Payakumbuh";
  const template=(typeof activeTemplateFile==="function") ? activeTemplateFile() : "";
  const box=document.getElementById("reportPreview");
  if(!box) return;
  box.innerHTML=`
    <b>${safe(rs)}</b><br><b>Template Word:</b> ${safe(template)}<br><hr>
    <b>Nama:</b> ${safe(val("nama"))} | <b>Umur:</b> ${safe(val("umur"))} th | <b>JK:</b> ${safe(val("jenis_kelamin"))}<br>
    <b>No RM:</b> ${safe(val("no_rm"))} | <b>Tanggal:</b> ${safe(val("tgl_periksa"))}<br>
    <b>Diagnosis:</b> ${safe(val("diagnosis"))}<br><hr>
    <b>Aorta:</b> ${safe(cmToMmValue(val("aorta")))} mm | <b>LA:</b> ${safe(cmToMmValue(val("la")))} mm | <b>LV EDD:</b> ${safe(cmToMmValue(val("lv_edd")))} mm | <b>LV ESD:</b> ${safe(cmToMmValue(val("lv_esd")))} mm<br>
    <b>EF:</b> ${safe(val("ef"))} % | <b>IVSD:</b> ${safe(cmToMmValue(val("ivsd")))} mm | <b>RWT:</b> ${safe(val("rwt"))} | <b>LVMI:</b> ${safe(val("lvmi"))}<br>
    <b>LVPWd:</b> ${safe(cmToMmValue(val("lvpw")))} mm | <b>TAPSE:</b> ${safe(cmToMmValue(val("tapse")))} mm<br><hr>
    <b>Katup Aorta:</b><br>${safe(val("katup_aorta")).replace(/\n/g,"<br>")}<br>
    <b>Katup Mitral:</b><br>${safe(val("katup_mitral")).replace(/\n/g,"<br>")}<br>
    <b>Katup Trikuspid:</b><br>${safe(val("katup_trikuspid")).replace(/\n/g,"<br>")}<br>
    <b>Katup Pulmonal:</b><br>${safe(val("katup_pulmonal")).replace(/\n/g,"<br>")}<br><hr>
    <b>Kesimpulan Final:</b><br>${safe(val("kesimpulan_final")).replace(/\n/g,"<br>")}
  `;
}
function previewData(){
  renderWordPreviewFinal();
  if(document.getElementById("status")){
    document.getElementById("status").className="result ok";
    document.getElementById("status").innerHTML="<b>Preview final dibuat.</b> v35.7 PRO mm input + parsing toleran sudah aktif.";
  }
}
function renderReportPreview(){ renderWordPreviewFinal(); }


// ===== v35.7 PRO FIX: getSystolic compatibility =====
function getSystolic(){
  if(typeof getFungsiSistolikLV === "function") return getFungsiSistolikLV();
  const ef = (typeof num === "function") ? num("ef") : parseFloat(document.getElementById("ef")?.value);
  if(ef===null || isNaN(ef)) return "";
  if(ef >= 55) return `Fungsi sistolik global LV baik, EF ${ef} %`;
  if(ef >= 45) return `Fungsi sistolik global LV menurun ringan, EF ${ef} %`;
  if(ef >= 30) return `Fungsi sistolik global LV menurun sedang, EF ${ef} %`;
  return `Fungsi sistolik global LV menurun berat, EF ${ef} %`;
}
function getSystolicConclusion(){
  return getSystolic();
}
function getLVFunction(){
  return getSystolic();
}


// ===== v35.7 PRO final workflow overrides =====
function parseNumV35(x){
  const m=String(x||"").replace(",",".").match(/-?\d+(?:\.\d+)?/);
  if(!m) return null;
  const n=parseFloat(m[0]);
  return isNaN(n)?null:n;
}
function normNL(s){ return String(s||"").replace(/\\n/g,"\n"); }
function setTA(id, txt){ const el=document.getElementById(id); if(el) el.value=normNL(txt); }
function getSystolic(){
  const ef=parseNumV35(val("ef"));
  if(ef===null) return "";
  if(ef>=55) return `Fungsi sistolik global LV baik, EF ${ef} %`;
  if(ef>=50) return `Fungsi sistolik global LV cukup, EF ${ef} %`;
  return `Fungsi sistolik global LV menurun, EF ${ef} %`;
}
function getFungsiSistolikLV(){ return getSystolic(); }
function getChamberV35(){
  const out=[];
  const la=parseNumV35(val("la"));
  const lv=parseNumV35(val("lv_edd"));
  const jk=(val("jenis_kelamin")||"").toLowerCase();
  if(la!==null && la>42) out.push("LA dilatasi");
  if(lv!==null){
    if(jk.includes("perempuan") || jk.includes("wanita") || jk==="p"){
      if(lv>52) out.push("LV dilatasi");
    } else {
      if(lv>58) out.push("LV dilatasi");
    }
  }
  return out;
}
function getKinetikV35(){
  if(document.getElementById("fungsi_kinetik")){
    return val("fungsi_kinetik") || "Global normokinetik";
  }
  return val("segmentasi") || "Global normokinetik";
}
function getTRConclusionV35(){
  const txt=(val("katup_trikuspid")||"").toLowerCase().replace(/,/g,".");
  let v=null;
  let m=txt.match(/tr\s*vmax\s*[:=]?\s*([0-9.]+)/) || txt.match(/vmax\s*[:=]?\s*([0-9.]+)\s*m\/s/) || txt.match(/([0-9.]+)\s*m\/s/);
  if(m) v=parseFloat(m[1]);
  if(v===null || isNaN(v)) return "";
  if(v<2.9) return "TR mild, low probability PH";
  if(v<=3.4) return "TR moderate, intermediate probability PH";
  return "TR severe, high probability PH";
}
function getKontrakRVConclusion(){
  const tapse=parseNumV35(val("tapse"));
  if(tapse===null) return "";
  return tapse>=17 ? "Kontraktilitas RV baik" : "Kontraktilitas RV menurun";
}
function getLVHDiastolicV35(){
  const lvh = (typeof getLVH==="function") ? getLVH() : "";
  const dia = (typeof getDiastolicGrade==="function") ? getDiastolicGrade() : "";
  const normalLVH = !lvh || lvh==="LVH (-)" || lvh==="(-)";
  const normalDia = !dia || dia.toLowerCase().includes("normal");
  if(!normalLVH && !normalDia) return `${lvh} dengan ${dia}`;
  if(!normalLVH) return lvh;
  if(!normalDia) return dia.charAt(0).toUpperCase()+dia.slice(1);
  return "";
}
function getValveItemsV35Clean(){
  const items = (typeof getValveItems==="function") ? getValveItems() : [];
  // Remove TVG phrase from conclusion only, keep PH probability
  return items.map(x=>String(x).replace(/,\s*TVG\s*\d+\s*mmHg/gi,"")).filter(Boolean);
}
function buildAutoSummaryFinal(){
  if(typeof updateClinicalCalculatedFields==="function") updateClinicalCalculatedFields();
  const lines=[];
  getChamberV35().forEach(x=>lines.push(x));
  const sys=getSystolic(); if(sys) lines.push(sys);
  const kinetik=getKinetikV35(); if(kinetik) lines.push(kinetik);
  const ld=getLVHDiastolicV35(); if(ld) lines.push(ld);
  const valves=getValveItemsV35Clean();
  if(valves.length) valves.forEach(v=>lines.push(String(v).replace(/^-\\s*/,"")));
  const trOnly=getTRConclusionV35();
  if(trOnly && !lines.some(x=>x.toLowerCase().includes("tr "))) lines.push(trOnly);
  const rv=getKontrakRVConclusion(); if(rv) lines.push(rv);
  const note=val("note_tambahan"); if(note) lines.push(note);
  const seen=new Set();
  return lines.filter(x=>{
    x=String(x||"").trim();
    if(!x || seen.has(x)) return false;
    seen.add(x); return true;
  }).map(x=>"- "+x).join("\n");
}
function forceFinalization(){
  if(typeof syncAorticValve==="function") syncAorticValve();
  if(typeof updateClinicalCalculatedFields==="function") updateClinicalCalculatedFields();
  const locked=document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  const current=val("kesimpulan_final");
  // User edit + lock = source of truth. Generate must not override.
  if(!locked && !current) setTA("kesimpulan_final", buildAutoSummaryFinal());
  else setTA("kesimpulan_final", current);
}
function renderWordPreviewFinal(){
  // Do not force override during live edit; just render current final text
  const safe=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  let box=document.getElementById("reportPreview") || document.getElementById("preview");
  if(!box) return;
  box.innerHTML = `<b>Preview Final Word</b><hr>` + safe(val("kesimpulan_final")).replace(/\n/g,"<br>");
}
function previewData(){
  const locked=document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  if(!locked || !val("kesimpulan_final")) setTA("kesimpulan_final", buildAutoSummaryFinal());
  renderWordPreviewFinal();
  const st=document.getElementById("status");
  if(st){ st.className="result ok"; st.innerHTML="Preview final dibuat. Edit kesimpulan dan centang Lock Manual bila ingin hasil edit menjadi final."; }
}
function setupV35LivePreview(){
  const el=document.getElementById("kesimpulan_final");
  if(el && !el.dataset.v35live){
    el.dataset.v35live="1";
    el.addEventListener("input",()=>renderWordPreviewFinal());
  }
}
setTimeout(setupV35LivePreview, 300);

// ===== v35.7 FIX: Preview = Generate, no dbn dimensi bug =====
function parseNumV353(x){
  const m = String(x||"").replace(",",".").match(/-?\d+(?:\.\d+)?/);
  if(!m) return null;
  const n = parseFloat(m[0]);
  return isNaN(n) ? null : n;
}
function cleanTextV353(s){
  return String(s||"").replace(/\\n/g,"\n").trim();
}
function setFinalTextV353(txt){
  const el = document.getElementById("kesimpulan_final");
  if(el) el.value = cleanTextV353(txt);
}
function getDimensiConclusion(){
  const hasil = [];
  const la = parseNumV353(val("la"));
  const lv = parseNumV353(val("lv_edd"));
  const jk = String(val("jenis_kelamin") || "").toLowerCase();

  if(la !== null && la > 42) hasil.push("LA dilatasi");

  if(lv !== null){
    if(jk.includes("perempuan") || jk.includes("wanita") || jk === "p"){
      if(lv > 52) hasil.push("LV dilatasi");
    } else {
      if(lv > 58) hasil.push("LV dilatasi");
    }
  }

  return hasil;
}
function getChamberV35(){ return getDimensiConclusion(); }
function getChamber(){ return getDimensiConclusion(); }

function buildAutoSummaryFinal(){
  if(typeof updateClinicalCalculatedFields==="function") updateClinicalCalculatedFields();

  const lines = [];
  getDimensiConclusion().forEach(x => lines.push(x));

  const sys = (typeof getSystolic==="function") ? getSystolic() : (typeof getFungsiSistolikLV==="function" ? getFungsiSistolikLV() : "");
  if(sys) lines.push(sys);

  const kinetik = (typeof getKinetikV35==="function") ? getKinetikV35() : (val("segmentasi") || "Global normokinetik");
  if(kinetik && String(kinetik).toLowerCase() !== "dbn") lines.push(kinetik);

  const ld = (typeof getLVHDiastolicV35==="function") ? getLVHDiastolicV35() : "";
  if(ld && String(ld).toLowerCase() !== "dbn") lines.push(ld);

  let valves = [];
  if(typeof getValveItemsV35Clean==="function") valves = getValveItemsV35Clean();
  else if(typeof getValveItems==="function") valves = getValveItems().map(x=>String(x).replace(/,\s*TVG\s*\d+\s*mmHg/gi,""));

  valves.filter(Boolean).forEach(v => {
    const s = String(v).replace(/^-\\s*/,"").trim();
    if(s && s.toLowerCase() !== "dbn" && s.toLowerCase() !== "katup - katup baik") lines.push(s);
  });

  const trOnly = (typeof getTRConclusionV35==="function") ? getTRConclusionV35() : "";
  if(trOnly && !lines.some(x => String(x).toLowerCase().includes("tr "))) lines.push(trOnly);

  const rv = (typeof getKontrakRVConclusion==="function") ? getKontrakRVConclusion() : "";
  if(rv) lines.push(rv);

  const note = val("note_tambahan");
  if(note) lines.push(note);

  const seen = new Set();
  return lines.filter(x => {
    x = String(x||"").trim();
    if(!x || x.toLowerCase()==="dbn" || seen.has(x)) return false;
    seen.add(x);
    return true;
  }).map(x => "- " + x).join("\n");
}
function renderWordPreviewFinal(){
  const safe = s => String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const txt = cleanTextV353(val("kesimpulan_final"));
  let box = document.getElementById("reportPreview") || document.getElementById("preview");
  if(!box) return;
  box.innerHTML = `<b>Preview Final Word</b><hr>${safe(txt).replace(/\n/g,"<br>")}`;
}
function previewData(){
  const locked = document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;

  if(!locked || !cleanTextV353(val("kesimpulan_final"))){
    setFinalTextV353(buildAutoSummaryFinal());
  } else {
    setFinalTextV353(val("kesimpulan_final"));
  }

  renderWordPreviewFinal();

  const st = document.getElementById("status");
  if(st){
    st.className = "result ok";
    st.innerHTML = "Preview final dibuat. Hasil inilah yang akan dipakai saat Generate .docx.";
  }
}
function forceFinalization(){
  // Generate must NOT rebuild/override. It only normalizes final textarea.
  setFinalTextV353(val("kesimpulan_final"));
  renderWordPreviewFinal();
}
function setupV353(){
  const el = document.getElementById("kesimpulan_final");
  if(el && !el.dataset.v353live){
    el.dataset.v353live = "1";
    el.addEventListener("input", function(){
      setFinalTextV353(el.value);
      renderWordPreviewFinal();
    });
  }
}
setTimeout(setupV353, 300);



// ===== v35.7 FINAL FIX =====
function parseNumV354(x){
  const m = String(x||"").replace(",",".").match(/-?\d+(?:\.\d+)?/);
  if(!m) return null;
  const n = parseFloat(m[0]);
  return isNaN(n) ? null : n;
}
function cleanTextV354(s){
  return String(s||"").replace(/\\n/g,"\n").trim();
}
function setFinalTextV354(txt){
  const el = document.getElementById("kesimpulan_final");
  if(el) el.value = cleanTextV354(txt);
}
function getDimensiConclusion(){
  const hasil=[];
  const la=parseNumV354(val("la"));
  const lv=parseNumV354(val("lv_edd"));
  const jk=String(val("jenis_kelamin")||"").toLowerCase();
  if(la!==null && la>42) hasil.push("LA dilatasi");
  if(lv!==null){
    if(jk.includes("perempuan") || jk.includes("wanita") || jk==="p"){
      if(lv>52) hasil.push("LV dilatasi");
    } else {
      if(lv>58) hasil.push("LV dilatasi");
    }
  }
  return hasil;
}
function getChamberV35(){ return getDimensiConclusion(); }
function getChamber(){ return getDimensiConclusion(); }

// Diastolic: if parameters indicate normal, write "fungsi diastolik LV baik".
// If no diastolic data at all, return empty.
function getDiastolicGrade(){
  const ea=parseNumV354(val("ea"));
  const ee=parseNumV354(val("ee"));
  const dt=parseNumV354(val("dt"));
  if(ea===null && ee===null && dt===null) return "";
  if(ea!==null && ea>=2) return "fungsi diastolik LV gangguan restriktif (Grade III)";
  if(ee!==null && ee>=14) return "fungsi diastolik LV gangguan kompliens (Grade II)";
  if(ea!==null && ea<0.8) return "fungsi diastolik LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee>=10 && ee<14) return "fungsi diastolik LV gangguan relaksasi (Grade I)";
  return "fungsi diastolik LV baik";
}
function getLVHDiastolicV35(){
  const lvh = (typeof getLVH==="function") ? getLVH() : "";
  const dia = getDiastolicGrade();
  const normalLVH = !lvh || lvh==="LVH (-)" || lvh==="(-)" || String(lvh).toLowerCase()==="dbn";
  if(!normalLVH && dia) return `${lvh} dengan ${dia}`;
  if(!normalLVH) return lvh;
  if(dia) return dia.charAt(0).toUpperCase()+dia.slice(1);
  return "";
}

// Clean valve conclusion. AS <2.0 normal; therefore not written.
function getValveItemsV35Clean(){
  const out=[];
  const mitral=(val("katup_mitral")||"").toLowerCase().replace(/,/g,".");
  const aorta=(val("katup_aorta")||"").toLowerCase().replace(/,/g,".");
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase().replace(/,/g,".");
  const pulmonal=(val("katup_pulmonal")||"").toLowerCase().replace(/,/g,".");

  function findNum(text, patterns){
    for(const p of patterns){
      const m=text.match(p);
      if(m && m[1]!==undefined){
        const n=parseFloat(String(m[1]).replace(",","."));
        if(!isNaN(n)) return n;
      }
    }
    return null;
  }

  // Mitral
  const mItems=[];
  let mrVC=findNum(mitral,[/(?:mr\s*)?vc\s*[:=]?\s*([0-9.]+)/,/vena\s*contracta\s*[:=]?\s*([0-9.]+)/]);
  if(mrVC!==null){
    if(mrVC<0.3) mItems.push("MR mild");
    else if(mrVC<0.7) mItems.push("MR moderate");
    else mItems.push("MR severe");
  } else if(mitral.includes("mr")){
    if(mitral.includes("severe")) mItems.push("MR severe");
    else if(mitral.includes("moderate")) mItems.push("MR moderate");
    else if(mitral.includes("mild")) mItems.push("MR mild");
  }
  let mvaVti=findNum(mitral,[/mva\s*\(?\s*vti\s*\)?\s*[:=]?\s*([0-9.]+)/,/vti\s*[:=]?\s*([0-9.]+)/]);
  let mvaPlan=findNum(mitral,[/(?:planimetri|planimetry|plan)\s*[:=]?\s*([0-9.]+)/]);
  let mvaGeneric=findNum(mitral,[/mva\s*[:=]?\s*([0-9.]+)/]);
  let vals=[]; if(mvaVti!==null) vals.push(mvaVti); if(mvaPlan!==null) vals.push(mvaPlan);
  let mva=vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : mvaGeneric;
  if(mva!==null){
    if(mva>1.5) mItems.push("MS mild");
    else if(mva>=1.0) mItems.push("MS moderate");
    else mItems.push("MS severe");
  }
  if(mItems.length) out.push(mItems.join(", "));

  // Aorta
  const aItems=[];
  let arPHT=findNum(aorta,[/(?:ar\s*)?pht\s*[:=]?\s*([0-9.]+)/,/pressure\s*half\s*time\s*[:=]?\s*([0-9.]+)/]);
  if(arPHT===null) arPHT=parseNumV354(val("ar_pht"));
  if(arPHT!==null){
    if(arPHT>500) aItems.push("AR mild");
    else if(arPHT>=200) aItems.push("AR moderate");
    else aItems.push("AR severe");
  } else if(aorta.includes("ar")){
    if(aorta.includes("severe")) aItems.push("AR severe");
    else if(aorta.includes("moderate")) aItems.push("AR moderate");
    else if(aorta.includes("mild")) aItems.push("AR mild");
  }

  let avVmax=findNum(aorta,[/(?:ao|av|as|aortic)?\s*vmax\s*[:=]?\s*([0-9.]+)/,/([0-9.]+)\s*m\/s/]);
  if(avVmax===null) avVmax=parseNumV354(val("ao_vmax"));
  if(avVmax!==null && avVmax>=2.0){
    if(avVmax<3.0) aItems.push("AS mild");
    else if(avVmax<=4.0) aItems.push("AS moderate");
    else aItems.push("AS severe");
  }
  // if avVmax <2.0 -> normal, do not add AS
  if(aItems.length) out.push(aItems.join(", "));

  // Tricuspid
  const trItems=[];
  let trV=findNum(tricuspid,[/tr\s*vmax\s*[:=]?\s*([0-9.]+)/,/vmax\s*[:=]?\s*([0-9.]+)\s*m\/s/,/([0-9.]+)\s*m\/s/]);
  if(trV!==null){
    if(trV<2.9) trItems.push("TR mild, low probability PH");
    else if(trV<=3.4) trItems.push("TR moderate, intermediate probability PH");
    else trItems.push("TR severe, high probability PH");
  } else if(tricuspid.includes("tr")){
    if(tricuspid.includes("severe")) trItems.push("TR severe");
    else if(tricuspid.includes("moderate")) trItems.push("TR moderate");
    else if(tricuspid.includes("mild")) trItems.push("TR mild");
  }
  let tvMean=findNum(tricuspid,[/(?:mean|mg|mean\s*gradient)\s*[:=]?\s*([0-9.]+)/]);
  if(tvMean!==null){
    if(tvMean<2) trItems.push("TS mild");
    else if(tvMean<=6) trItems.push("TS moderate");
    else trItems.push("TS severe");
  }
  if(trItems.length) out.push(trItems.join(", "));

  // Pulmonal
  const pItems=[];
  let prPHT=findNum(pulmonal,[/(?:pr\s*)?pht\s*[:=]?\s*([0-9.]+)/,/pressure\s*half\s*time\s*[:=]?\s*([0-9.]+)/]);
  if(prPHT!==null){
    if(prPHT>500) pItems.push("PR mild");
    else if(prPHT>=200) pItems.push("PR moderate");
    else pItems.push("PR severe");
  } else if(pulmonal.includes("pr")){
    if(pulmonal.includes("severe")) pItems.push("PR severe");
    else if(pulmonal.includes("moderate")) pItems.push("PR moderate");
    else if(pulmonal.includes("mild")) pItems.push("PR mild");
  }
  let psV=findNum(pulmonal,[/(?:ps\s*)?vmax\s*[:=]?\s*([0-9.]+)/,/([0-9.]+)\s*m\/s/]);
  if(psV!==null){
    if(psV<3) pItems.push("PS mild");
    else if(psV<=4) pItems.push("PS moderate");
    else pItems.push("PS severe");
  }
  if(pItems.length) out.push(pItems.join(", "));

  return out;
}
function getTRConclusionV35(){
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase().replace(/,/g,".");
  let m=tricuspid.match(/tr\s*vmax\s*[:=]?\s*([0-9.]+)/) || tricuspid.match(/([0-9.]+)\s*m\/s/);
  if(!m) return "";
  const v=parseFloat(m[1]); if(isNaN(v)) return "";
  if(v<2.9) return "TR mild, low probability PH";
  if(v<=3.4) return "TR moderate, intermediate probability PH";
  return "TR severe, high probability PH";
}
function buildAutoSummaryFinal(){
  if(typeof updateClinicalCalculatedFields==="function") updateClinicalCalculatedFields();

  const lines=[];
  getDimensiConclusion().forEach(x=>lines.push(x));

  const sys=(typeof getSystolic==="function") ? getSystolic() : (typeof getFungsiSistolikLV==="function" ? getFungsiSistolikLV() : "");
  if(sys) lines.push(sys);

  const kinetik=(typeof getKinetikV35==="function") ? getKinetikV35() : (val("segmentasi") || "Global normokinetik");
  if(kinetik && String(kinetik).toLowerCase()!=="dbn") lines.push(kinetik);

  const ld=getLVHDiastolicV35();
  if(ld && String(ld).toLowerCase()!=="dbn") lines.push(ld);

  const valves=getValveItemsV35Clean();
  valves.forEach(v=>{
    const s=String(v).replace(/^-\\s*/,"").trim();
    if(s && s.toLowerCase()!=="dbn" && s.toLowerCase()!=="katup - katup baik") lines.push(s);
  });

  const trOnly=getTRConclusionV35();
  if(trOnly && !lines.some(x=>String(x).toLowerCase().includes("tr "))) lines.push(trOnly);

  const rv=(typeof getKontrakRVConclusion==="function") ? getKontrakRVConclusion() : "";
  if(rv) lines.push(rv);

  const note=val("note_tambahan");
  if(note) lines.push(note);

  const seen=new Set();
  return lines.filter(x=>{
    x=String(x||"").trim();
    if(!x || x.toLowerCase()==="dbn" || seen.has(x)) return false;
    seen.add(x);
    return true;
  }).map(x=>"- "+x).join("\n");
}

// Preview is source. Generate uses this exact textarea.
function renderWordPreviewFinal(){
  const safe=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const txt=cleanTextV354(val("kesimpulan_final"));
  const box=document.getElementById("reportPreview") || document.getElementById("preview");
  if(box) box.innerHTML=`<b>Preview Final Word</b><hr>${safe(txt).replace(/\n/g,"<br>")}`;
}
function previewData(){
  const locked=document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  if(!locked || !cleanTextV354(val("kesimpulan_final"))) setFinalTextV354(buildAutoSummaryFinal());
  else setFinalTextV354(val("kesimpulan_final"));
  renderWordPreviewFinal();
  const st=document.getElementById("status");
  if(st){ st.className="result ok"; st.innerHTML="Preview final dibuat. Hasil inilah yang akan dipakai saat Generate .docx."; }
}
function forceFinalization(){
  setFinalTextV354(val("kesimpulan_final"));
  renderWordPreviewFinal();
}
function makeDataV354Wrapper(data){
  data = data || {};
  data.kesimpulan_final = cleanTextV354(val("kesimpulan_final"));
  // make dimensi field in body not become 'dbn' if conclusion abnormal only. Keep report field if existing, but no dbn in conclusion.
  return data;
}



// ===== v35.7 FINAL LOCKED ENGINE =====
// Prinsip: Preview boleh auto-build, tetapi Generate Word 100% memakai isi textarea kesimpulan_final.

function cleanFinalV355(s){
  return String(s || "").replace(/\\n/g, "\n").trim();
}

function finalTextareaV355(){
  return document.getElementById("kesimpulan_final");
}

function getFinalConclusionV355(){
  const el = finalTextareaV355();
  return cleanFinalV355(el ? el.value : "");
}

function setFinalConclusionV355(txt){
  const el = finalTextareaV355();
  if(el) el.value = cleanFinalV355(txt);
}

function stripTVGFromConclusionV355(txt){
  // Kesimpulan tidak boleh memuat TVG. TVG boleh tetap ada di data/temuan.
  return cleanFinalV355(txt)
    .replace(/,\s*TVG\s*\d+(\.\d+)?\s*mmHg/gi, "")
    .replace(/\s+,\s+/g, ", ");
}

// Preview: auto-build hanya jika tidak lock / kosong.
// Setelah itu hasilnya masuk textarea. Textarea adalah source of truth.
function previewData(){
  const locked = document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  let finalText = getFinalConclusionV355();

  if(!locked || !finalText){
    if(typeof buildAutoSummaryFinal === "function"){
      finalText = buildAutoSummaryFinal();
    }
  }

  finalText = stripTVGFromConclusionV355(finalText);
  setFinalConclusionV355(finalText);
  renderWordPreviewFinal();

  const st = document.getElementById("status");
  if(st){
    st.className = "result ok";
    st.innerHTML = "Preview final dibuat. Hasil edit di Kesimpulan Final akan dipakai 100% saat Generate .docx.";
  }
}

// Generate: tidak boleh rebuild auto summary. Hanya normalize + render.
function forceFinalization(){
  const finalText = stripTVGFromConclusionV355(getFinalConclusionV355());
  setFinalConclusionV355(finalText);
  renderWordPreviewFinal();
}

// Preview render memakai textarea apa adanya.
function renderWordPreviewFinal(){
  const safe = s => String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const box = document.getElementById("reportPreview") || document.getElementById("preview");
  if(!box) return;

  const txt = getFinalConclusionV355();
  box.innerHTML = `<b>Preview Final Word</b><hr>${safe(txt).replace(/\n/g,"<br>")}`;
}

// MakeData patch helper: pastikan object data memakai kesimpulan_final final.
function applyFinalConclusionToDataV355(data){
  data = data || {};
  data.kesimpulan_final = getFinalConclusionV355();
  // beberapa template lama mungkin memakai key lain
  data.kesimpulan = getFinalConclusionV355();
  data.auto_summary = getFinalConclusionV355();
  return data;
}

function setupV355LockedPreview(){
  const el = finalTextareaV355();
  if(el && !el.dataset.v355live){
    el.dataset.v355live = "1";
    el.addEventListener("input", function(){
      // Edit manual langsung menjadi preview final; tidak ada auto rebuild.
      setFinalConclusionV355(stripTVGFromConclusionV355(el.value));
      renderWordPreviewFinal();
    });
  }
}
setTimeout(setupV355LockedPreview, 300);



// ===== v35.4 FINAL FIX =====
function parseNumV354(x){
  const m = String(x||"").replace(",",".").match(/-?\d+(?:\.\d+)?/);
  if(!m) return null;
  const n = parseFloat(m[0]);
  return isNaN(n) ? null : n;
}
function cleanTextV354(s){
  return String(s||"").replace(/\\n/g,"\n").trim();
}
function setFinalTextV354(txt){
  const el = document.getElementById("kesimpulan_final");
  if(el) el.value = cleanTextV354(txt);
}
function getDimensiConclusion(){
  const hasil=[];
  const la=parseNumV354(val("la"));
  const lv=parseNumV354(val("lv_edd"));
  const jk=String(val("jenis_kelamin")||"").toLowerCase();
  if(la!==null && la>42) hasil.push("LA dilatasi");
  if(lv!==null){
    if(jk.includes("perempuan") || jk.includes("wanita") || jk==="p"){
      if(lv>52) hasil.push("LV dilatasi");
    } else {
      if(lv>58) hasil.push("LV dilatasi");
    }
  }
  return hasil;
}
function getChamberV35(){ return getDimensiConclusion(); }
function getChamber(){ return getDimensiConclusion(); }

// Diastolic: if parameters indicate normal, write "fungsi diastolik LV baik".
// If no diastolic data at all, return empty.
function getDiastolicGrade(){
  const ea=parseNumV354(val("ea"));
  const ee=parseNumV354(val("ee"));
  const dt=parseNumV354(val("dt"));
  if(ea===null && ee===null && dt===null) return "";
  if(ea!==null && ea>=2) return "fungsi diastolik LV gangguan restriktif (Grade III)";
  if(ee!==null && ee>=14) return "fungsi diastolik LV gangguan kompliens (Grade II)";
  if(ea!==null && ea<0.8) return "fungsi diastolik LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee>=10 && ee<14) return "fungsi diastolik LV gangguan relaksasi (Grade I)";
  return "fungsi diastolik LV baik";
}
function getLVHDiastolicV35(){
  const lvh = (typeof getLVH==="function") ? getLVH() : "";
  const dia = getDiastolicGrade();
  const normalLVH = !lvh || lvh==="LVH (-)" || lvh==="(-)" || String(lvh).toLowerCase()==="dbn";
  if(!normalLVH && dia) return `${lvh} dengan ${dia}`;
  if(!normalLVH) return lvh;
  if(dia) return dia.charAt(0).toUpperCase()+dia.slice(1);
  return "";
}

// Clean valve conclusion. AS <2.0 normal; therefore not written.
function getValveItemsV35Clean(){
  const out=[];
  const mitral=(val("katup_mitral")||"").toLowerCase().replace(/,/g,".");
  const aorta=(val("katup_aorta")||"").toLowerCase().replace(/,/g,".");
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase().replace(/,/g,".");
  const pulmonal=(val("katup_pulmonal")||"").toLowerCase().replace(/,/g,".");

  function findNum(text, patterns){
    for(const p of patterns){
      const m=text.match(p);
      if(m && m[1]!==undefined){
        const n=parseFloat(String(m[1]).replace(",","."));
        if(!isNaN(n)) return n;
      }
    }
    return null;
  }

  // Mitral
  const mItems=[];
  let mrVC=findNum(mitral,[/(?:mr\s*)?vc\s*[:=]?\s*([0-9.]+)/,/vena\s*contracta\s*[:=]?\s*([0-9.]+)/]);
  if(mrVC!==null){
    if(mrVC<0.3) mItems.push("MR mild");
    else if(mrVC<0.7) mItems.push("MR moderate");
    else mItems.push("MR severe");
  } else if(mitral.includes("mr")){
    if(mitral.includes("severe")) mItems.push("MR severe");
    else if(mitral.includes("moderate")) mItems.push("MR moderate");
    else if(mitral.includes("mild")) mItems.push("MR mild");
  }
  let mvaVti=findNum(mitral,[/mva\s*\(?\s*vti\s*\)?\s*[:=]?\s*([0-9.]+)/,/vti\s*[:=]?\s*([0-9.]+)/]);
  let mvaPlan=findNum(mitral,[/(?:planimetri|planimetry|plan)\s*[:=]?\s*([0-9.]+)/]);
  let mvaGeneric=findNum(mitral,[/mva\s*[:=]?\s*([0-9.]+)/]);
  let vals=[]; if(mvaVti!==null) vals.push(mvaVti); if(mvaPlan!==null) vals.push(mvaPlan);
  let mva=vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : mvaGeneric;
  if(mva!==null){
    if(mva>1.5) mItems.push("MS mild");
    else if(mva>=1.0) mItems.push("MS moderate");
    else mItems.push("MS severe");
  }
  if(mItems.length) out.push(mItems.join(", "));

  // Aorta
  const aItems=[];
  let arPHT=findNum(aorta,[/(?:ar\s*)?pht\s*[:=]?\s*([0-9.]+)/,/pressure\s*half\s*time\s*[:=]?\s*([0-9.]+)/]);
  if(arPHT===null) arPHT=parseNumV354(val("ar_pht"));
  if(arPHT!==null){
    if(arPHT>500) aItems.push("AR mild");
    else if(arPHT>=200) aItems.push("AR moderate");
    else aItems.push("AR severe");
  } else if(aorta.includes("ar")){
    if(aorta.includes("severe")) aItems.push("AR severe");
    else if(aorta.includes("moderate")) aItems.push("AR moderate");
    else if(aorta.includes("mild")) aItems.push("AR mild");
  }

  let avVmax=findNum(aorta,[/(?:ao|av|as|aortic)?\s*vmax\s*[:=]?\s*([0-9.]+)/,/([0-9.]+)\s*m\/s/]);
  if(avVmax===null) avVmax=parseNumV354(val("ao_vmax"));
  if(avVmax!==null && avVmax>=2.0){
    if(avVmax<3.0) aItems.push("AS mild");
    else if(avVmax<=4.0) aItems.push("AS moderate");
    else aItems.push("AS severe");
  }
  // if avVmax <2.0 -> normal, do not add AS
  if(aItems.length) out.push(aItems.join(", "));

  // Tricuspid
  const trItems=[];
  let trV=findNum(tricuspid,[/tr\s*vmax\s*[:=]?\s*([0-9.]+)/,/vmax\s*[:=]?\s*([0-9.]+)\s*m\/s/,/([0-9.]+)\s*m\/s/]);
  if(trV!==null){
    if(trV<2.9) trItems.push("TR mild, low probability PH");
    else if(trV<=3.4) trItems.push("TR moderate, intermediate probability PH");
    else trItems.push("TR severe, high probability PH");
  } else if(tricuspid.includes("tr")){
    if(tricuspid.includes("severe")) trItems.push("TR severe");
    else if(tricuspid.includes("moderate")) trItems.push("TR moderate");
    else if(tricuspid.includes("mild")) trItems.push("TR mild");
  }
  let tvMean=findNum(tricuspid,[/(?:mean|mg|mean\s*gradient)\s*[:=]?\s*([0-9.]+)/]);
  if(tvMean!==null){
    if(tvMean<2) trItems.push("TS mild");
    else if(tvMean<=6) trItems.push("TS moderate");
    else trItems.push("TS severe");
  }
  if(trItems.length) out.push(trItems.join(", "));

  // Pulmonal
  const pItems=[];
  let prPHT=findNum(pulmonal,[/(?:pr\s*)?pht\s*[:=]?\s*([0-9.]+)/,/pressure\s*half\s*time\s*[:=]?\s*([0-9.]+)/]);
  if(prPHT!==null){
    if(prPHT>500) pItems.push("PR mild");
    else if(prPHT>=200) pItems.push("PR moderate");
    else pItems.push("PR severe");
  } else if(pulmonal.includes("pr")){
    if(pulmonal.includes("severe")) pItems.push("PR severe");
    else if(pulmonal.includes("moderate")) pItems.push("PR moderate");
    else if(pulmonal.includes("mild")) pItems.push("PR mild");
  }
  let psV=findNum(pulmonal,[/(?:ps\s*)?vmax\s*[:=]?\s*([0-9.]+)/,/([0-9.]+)\s*m\/s/]);
  if(psV!==null){
    if(psV<3) pItems.push("PS mild");
    else if(psV<=4) pItems.push("PS moderate");
    else pItems.push("PS severe");
  }
  if(pItems.length) out.push(pItems.join(", "));

  return out;
}
function getTRConclusionV35(){
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase().replace(/,/g,".");
  let m=tricuspid.match(/tr\s*vmax\s*[:=]?\s*([0-9.]+)/) || tricuspid.match(/([0-9.]+)\s*m\/s/);
  if(!m) return "";
  const v=parseFloat(m[1]); if(isNaN(v)) return "";
  if(v<2.9) return "TR mild, low probability PH";
  if(v<=3.4) return "TR moderate, intermediate probability PH";
  return "TR severe, high probability PH";
}
function buildAutoSummaryFinal(){
  if(typeof updateClinicalCalculatedFields==="function") updateClinicalCalculatedFields();

  const lines=[];
  getDimensiConclusion().forEach(x=>lines.push(x));

  const sys=(typeof getSystolic==="function") ? getSystolic() : (typeof getFungsiSistolikLV==="function" ? getFungsiSistolikLV() : "");
  if(sys) lines.push(sys);

  const kinetik=(typeof getKinetikV35==="function") ? getKinetikV35() : (val("segmentasi") || "Global normokinetik");
  if(kinetik && String(kinetik).toLowerCase()!=="dbn") lines.push(kinetik);

  const ld=getLVHDiastolicV35();
  if(ld && String(ld).toLowerCase()!=="dbn") lines.push(ld);

  const valves=getValveItemsV35Clean();
  valves.forEach(v=>{
    const s=String(v).replace(/^-\\s*/,"").trim();
    if(s && s.toLowerCase()!=="dbn" && s.toLowerCase()!=="katup - katup baik") lines.push(s);
  });

  const trOnly=getTRConclusionV35();
  if(trOnly && !lines.some(x=>String(x).toLowerCase().includes("tr "))) lines.push(trOnly);

  const rv=(typeof getKontrakRVConclusion==="function") ? getKontrakRVConclusion() : "";
  if(rv) lines.push(rv);

  const note=val("note_tambahan");
  if(note) lines.push(note);

  const seen=new Set();
  return lines.filter(x=>{
    x=String(x||"").trim();
    if(!x || x.toLowerCase()==="dbn" || seen.has(x)) return false;
    seen.add(x);
    return true;
  }).map(x=>"- "+x).join("\n");
}

// Preview is source. Generate uses this exact textarea.
function renderWordPreviewFinal(){
  const safe=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const txt=cleanTextV354(val("kesimpulan_final"));
  const box=document.getElementById("reportPreview") || document.getElementById("preview");
  if(box) box.innerHTML=`<b>Preview Final Word</b><hr>${safe(txt).replace(/\n/g,"<br>")}`;
}
function previewData(){
  const locked=document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  if(!locked || !cleanTextV354(val("kesimpulan_final"))) setFinalTextV354(buildAutoSummaryFinal());
  else setFinalTextV354(val("kesimpulan_final"));
  renderWordPreviewFinal();
  const st=document.getElementById("status");
  if(st){ st.className="result ok"; st.innerHTML="Preview final dibuat. Hasil inilah yang akan dipakai saat Generate .docx."; }
}
function forceFinalization(){
  setFinalTextV354(val("kesimpulan_final"));
  renderWordPreviewFinal();
}
function makeDataV354Wrapper(data){
  data = data || {};
  data.kesimpulan_final = cleanTextV354(val("kesimpulan_final"));
  // make dimensi field in body not become 'dbn' if conclusion abnormal only. Keep report field if existing, but no dbn in conclusion.
  return data;
}



// ===== v35.7 FINAL FIX: mm input, eRAP options, full preview, keterangan tambahan, error aliases =====
function parseNumV357(x){
  const m = String(x||"").replace(",",".").match(/-?\d+(?:\.\d+)?/);
  if(!m) return null;
  const n = parseFloat(m[0]);
  return isNaN(n) ? null : n;
}
function cleanTextV357(s){
  return String(s||"").replace(/\\n/g,"\n").trim();
}
// Backward-compatible aliases to kill older runtime error
function stripDbnLinesV356(text){ return stripDbnLinesV357(text); }
function getFinalConclusionV356(){ return getFinalConclusionV357(); }
function setFinalConclusionV356(txt){ return setFinalConclusionV357(txt); }
function stripDbnLinesV357(text){
  return cleanTextV357(text)
    .split("\n")
    .map(x=>x.trim())
    .filter(x=>{
      const y=x.toLowerCase();
      return x && y!=="dbn" && y!=="- dbn";
    })
    .join("\n");
}
function safeHtmlV357(s){
  return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
function getFinalConclusionV357(){
  const el=document.getElementById("kesimpulan_final");
  return stripDbnLinesV357(el ? el.value : "").replace(/,\s*TVG\s*\d+(\.\d+)?\s*mmHg/gi,"");
}
function setFinalConclusionV357(txt){
  const el=document.getElementById("kesimpulan_final");
  if(el) el.value=getFinalConclusionV357FromText(txt);
}
function getFinalConclusionV357FromText(txt){
  return stripDbnLinesV357(txt).replace(/,\s*TVG\s*\d+(\.\d+)?\s*mmHg/gi,"");
}
function mmValV357(id){
  const n=parseNumV357(val(id));
  return n===null ? "" : String(n).replace(/\.0$/,"");
}
// v35.7: all primary dimension inputs are interpreted as mm; no cm conversion.
function cmToMmValue(x){
  const n=parseNumV357(x);
  return n===null ? "" : String(n).replace(/\.0$/,"");
}
function getKeteranganTambahanV357(){
  const a = document.getElementById("keterangan_tambahan") ? val("keterangan_tambahan") : "";
  const b = document.getElementById("note_tambahan") ? val("note_tambahan") : "";
  return cleanTextV357([b,a].filter(Boolean).join("\n"));
}
function getDimensiConclusion(){
  const parts=[];
  const la=parseNumV357(val("la"));
  const lv=parseNumV357(val("lv_edd"));
  const jk=String(val("jenis_kelamin")||"").toLowerCase();
  if(la!==null && la>42) parts.push("LA");
  if(lv!==null){
    if(jk.includes("perempuan") || jk.includes("wanita") || jk==="p"){
      if(lv>52) parts.push("LV");
    } else {
      if(lv>58) parts.push("LV");
    }
  }
  return parts.length ? [parts.join(", ")+" dilatasi"] : [];
}
function getChamberV35(){ return getDimensiConclusion(); }
function getChamber(){ return getDimensiConclusion(); }
function getDiastolicGrade(){
  const ea=parseNumV357(val("ea"));
  const ee=parseNumV357(val("ee"));
  const dt=parseNumV357(val("dt"));
  if(ea===null && ee===null && dt===null) return "";
  if(ea!==null && ea>=2) return "fungsi diastolik LV gangguan restriktif (Grade III)";
  if(ee!==null && ee>=14) return "fungsi diastolik LV gangguan kompliens (Grade II)";
  if(ea!==null && ea<0.8) return "fungsi diastolik LV gangguan relaksasi (Grade I)";
  if(ee!==null && ee>=10 && ee<14) return "fungsi diastolik LV gangguan relaksasi (Grade I)";
  return "fungsi diastolik LV baik";
}
function getLVHDiastolicV35(){
  const lvh=(typeof getLVH==="function") ? getLVH() : "";
  const dia=getDiastolicGrade();
  const normalLVH=!lvh || lvh==="LVH (-)" || lvh==="(-)" || String(lvh).toLowerCase()==="dbn";
  if(!normalLVH && dia) return `${lvh} dengan ${dia}`;
  if(!normalLVH) return lvh;
  if(dia) return dia.charAt(0).toUpperCase()+dia.slice(1);
  return "";
}
// AS rule: Ao Vmax <2.0 normal, not listed.
function getValveItemsV35Clean(){
  const out=[];
  const mitral=(val("katup_mitral")||"").toLowerCase().replace(/,/g,".");
  const aorta=(val("katup_aorta")||"").toLowerCase().replace(/,/g,".");
  const tricuspid=(val("katup_trikuspid")||"").toLowerCase().replace(/,/g,".");
  const pulmonal=(val("katup_pulmonal")||"").toLowerCase().replace(/,/g,".");
  const findNum=(text,patterns)=>{
    for(const p of patterns){
      const m=text.match(p);
      if(m && m[1]!==undefined){
        const n=parseFloat(String(m[1]).replace(",","."));
        if(!isNaN(n)) return n;
      }
    }
    return null;
  };

  const mItems=[];
  const mrVC=findNum(mitral,[/(?:mr\s*)?vc\s*[:=]?\s*([0-9.]+)/,/vena\s*contracta\s*[:=]?\s*([0-9.]+)/]);
  if(mrVC!==null){ if(mrVC<0.3)mItems.push("MR mild"); else if(mrVC<0.7)mItems.push("MR moderate"); else mItems.push("MR severe"); }
  else if(mitral.includes("mr")){ if(mitral.includes("severe"))mItems.push("MR severe"); else if(mitral.includes("moderate"))mItems.push("MR moderate"); else if(mitral.includes("mild"))mItems.push("MR mild"); }
  const mvaVti=findNum(mitral,[/mva\s*\(?\s*vti\s*\)?\s*[:=]?\s*([0-9.]+)/,/vti\s*[:=]?\s*([0-9.]+)/]);
  const mvaPlan=findNum(mitral,[/(?:planimetri|planimetry|plan)\s*[:=]?\s*([0-9.]+)/]);
  const mvaGeneric=findNum(mitral,[/mva\s*[:=]?\s*([0-9.]+)/]);
  let vals=[]; if(mvaVti!==null)vals.push(mvaVti); if(mvaPlan!==null)vals.push(mvaPlan);
  const mva=vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : mvaGeneric;
  if(mva!==null){ if(mva>1.5)mItems.push("MS mild"); else if(mva>=1.0)mItems.push("MS moderate"); else mItems.push("MS severe"); }
  if(mItems.length) out.push(mItems.join(", "));

  const aItems=[];
  let arPHT=findNum(aorta,[/(?:ar\s*)?pht\s*[:=]?\s*([0-9.]+)/,/pressure\s*half\s*time\s*[:=]?\s*([0-9.]+)/]);
  if(arPHT===null) arPHT=parseNumV357(val("ar_pht"));
  if(arPHT!==null){ if(arPHT>500)aItems.push("AR mild"); else if(arPHT>=200)aItems.push("AR moderate"); else aItems.push("AR severe"); }
  else if(aorta.includes("ar")){ if(aorta.includes("severe"))aItems.push("AR severe"); else if(aorta.includes("moderate"))aItems.push("AR moderate"); else if(aorta.includes("mild"))aItems.push("AR mild"); }
  let avVmax=findNum(aorta,[/(?:ao|av|as|aortic)?\s*vmax\s*[:=]?\s*([0-9.]+)/,/([0-9.]+)\s*m\/s/]);
  if(avVmax===null) avVmax=parseNumV357(val("ao_vmax"));
  if(avVmax!==null && avVmax>=2.0){ if(avVmax<3.0)aItems.push("AS mild"); else if(avVmax<=4.0)aItems.push("AS moderate"); else aItems.push("AS severe"); }
  if(aItems.length) out.push(aItems.join(", "));

  const trItems=[];
  const trV=findNum(tricuspid,[/tr\s*vmax\s*[:=]?\s*([0-9.]+)/,/vmax\s*[:=]?\s*([0-9.]+)\s*m\/s/,/([0-9.]+)\s*m\/s/]);
  if(trV!==null){ if(trV<2.9)trItems.push("TR mild, low probability PH"); else if(trV<=3.4)trItems.push("TR moderate, intermediate probability PH"); else trItems.push("TR severe, high probability PH"); }
  else if(tricuspid.includes("tr")){ if(tricuspid.includes("severe"))trItems.push("TR severe"); else if(tricuspid.includes("moderate"))trItems.push("TR moderate"); else if(tricuspid.includes("mild"))trItems.push("TR mild"); }
  const tvMean=findNum(tricuspid,[/(?:mean|mg|mean\s*gradient)\s*[:=]?\s*([0-9.]+)/]);
  if(tvMean!==null){ if(tvMean<2)trItems.push("TS mild"); else if(tvMean<=6)trItems.push("TS moderate"); else trItems.push("TS severe"); }
  if(trItems.length) out.push(trItems.join(", "));

  const pItems=[];
  const prPHT=findNum(pulmonal,[/(?:pr\s*)?pht\s*[:=]?\s*([0-9.]+)/,/pressure\s*half\s*time\s*[:=]?\s*([0-9.]+)/]);
  if(prPHT!==null){ if(prPHT>500)pItems.push("PR mild"); else if(prPHT>=200)pItems.push("PR moderate"); else pItems.push("PR severe"); }
  else if(pulmonal.includes("pr")){ if(pulmonal.includes("severe"))pItems.push("PR severe"); else if(pulmonal.includes("moderate"))pItems.push("PR moderate"); else if(pulmonal.includes("mild"))pItems.push("PR mild"); }
  const psV=findNum(pulmonal,[/(?:ps\s*)?vmax\s*[:=]?\s*([0-9.]+)/,/([0-9.]+)\s*m\/s/]);
  if(psV!==null){ if(psV<3)pItems.push("PS mild"); else if(psV<=4)pItems.push("PS moderate"); else pItems.push("PS severe"); }
  if(pItems.length) out.push(pItems.join(", "));
  return out;
}
function buildAutoSummaryFinal(){
  if(typeof updateClinicalCalculatedFields==="function") updateClinicalCalculatedFields();
  const lines=[];
  getDimensiConclusion().forEach(x=>lines.push(x));
  const sys=(typeof getSystolic==="function") ? getSystolic() : (typeof getFungsiSistolikLV==="function" ? getFungsiSistolikLV() : "");
  if(sys) lines.push(sys);
  const kinetik=(typeof getKinetikV35==="function") ? getKinetikV35() : (val("segmentasi") || "Global normokinetik");
  if(kinetik && String(kinetik).toLowerCase()!=="dbn") lines.push(kinetik);
  const ld=getLVHDiastolicV35(); if(ld && String(ld).toLowerCase()!=="dbn") lines.push(ld);
  getValveItemsV35Clean().forEach(v=>{ const s=String(v).replace(/^-\\s*/,"").trim(); if(s) lines.push(s); });
  const rv=(typeof getKontrakRVConclusion==="function") ? getKontrakRVConclusion() : "";
  if(rv) lines.push(rv);
  const ket=getKeteranganTambahanV357(); if(ket) ket.split("\n").forEach(x=>{if(x.trim()) lines.push(x.trim());});
  const seen=new Set();
  return lines.filter(x=>{
    x=String(x||"").trim();
    if(!x || x.toLowerCase()==="dbn" || seen.has(x)) return false;
    seen.add(x); return true;
  }).map(x=>"- "+x).join("\n");
}
function buildFullReportPreviewV357(){
  const finalConclusion=getFinalConclusionV357();
  const rs=(val("rumah_sakit")==="adnaan") ? "RSUD dr. Adnaan WD Payakumbuh" : "RSI Ibnu Sina YARSI Payakumbuh";
  const tanggal=(typeof formatDate==="function") ? formatDate(val("tgl_periksa")) : val("tgl_periksa");
  const trText=val("katup_trikuspid")||"";
  let tvgLine="";
  const trMatch=String(trText).toLowerCase().replace(",",".").match(/(?:tr\s*)?vmax\s*[:=]?\s*([0-9.]+)/) || String(trText).toLowerCase().replace(",",".").match(/([0-9.]+)\s*m\/s/);
  if(trMatch){ const v=parseFloat(trMatch[1]); if(!isNaN(v)) tvgLine=`TR Vmax ${v} m/s, TVG ${Math.round(4*v*v)} mmHg`; }
  const dimensi=[
    ["Ao", "aorta", "mm"],["LA","la","mm"],["IVSD","ivsd","mm"],["IVSS","ivss","mm"],["LVEDD","lv_edd","mm"],["LVESD","lv_esd","mm"],["LVPWd","lvpw","mm"],["EF","ef","%"],["LVMI","lvmi",""],["RWT","rwt",""],["eRAP","erap",""],["TAPSE","tapse","mm"],["E/A","ea",""],["E/e'","ee",""],["Ao Vmax","ao_vmax","m/s"]
  ].map(([lab,id,unit])=>{
    const v=val(id);
    return v ? `${lab} ${safeHtmlV357(v)} ${unit}`.trim() : "";
  }).filter(Boolean).join(" | ");
  return `
  <div class="preview-a4">
    <div style="text-align:center;font-weight:bold;font-size:14px;">ECHOCARDIOGRAPHY REPORT</div>
    <div style="text-align:center;font-size:11px;">${safeHtmlV357(rs)}</div><hr>
    <div style="font-size:11px;">
      <b>Nama:</b> ${safeHtmlV357(val("nama"))} &nbsp;
      <b>Umur:</b> ${safeHtmlV357(val("umur"))} th &nbsp;
      <b>JK:</b> ${safeHtmlV357(val("jenis_kelamin"))} &nbsp;
      <b>No RM:</b> ${safeHtmlV357(val("no_rm"))}<br>
      <b>Tanggal:</b> ${safeHtmlV357(tanggal)} &nbsp;
      <b>Diagnosis:</b> ${safeHtmlV357(val("diagnosis"))}
    </div><hr>
    <div style="font-size:10px;line-height:1.25;"><b>Dimensi & Parameter:</b><br>${dimensi}</div>
    <div style="font-size:10px;line-height:1.25;margin-top:4px;">
      <b>Temuan Katup:</b><br>
      <b>Aorta:</b> ${safeHtmlV357(val("katup_aorta") || "dbn")}<br>
      <b>Mitral:</b> ${safeHtmlV357(val("katup_mitral") || "dbn")}<br>
      <b>Trikuspid:</b> ${safeHtmlV357(val("katup_trikuspid") || "dbn")} ${safeHtmlV357(tvgLine ? " | "+tvgLine : "")}<br>
      <b>Pulmonal:</b> ${safeHtmlV357(val("katup_pulmonal") || "dbn")}
    </div>
    ${getKeteranganTambahanV357()?`<div style="font-size:10px;line-height:1.25;margin-top:4px;"><b>Keterangan Tambahan:</b><br>${safeHtmlV357(getKeteranganTambahanV357()).replace(/\n/g,"<br>")}</div>`:""}
    <hr>
    <div style="font-weight:bold;font-size:13px;line-height:1.25;">KESIMPULAN:<br>${safeHtmlV357(finalConclusion).replace(/\n/g,"<br>")}</div>
  </div>`;
}
function renderWordPreviewFinal(){
  const box=document.getElementById("reportPreview") || document.getElementById("preview");
  if(box) box.innerHTML=buildFullReportPreviewV357();
}
function previewData(){
  const locked=document.getElementById("lockConclusion") && document.getElementById("lockConclusion").checked;
  if(!locked || !getFinalConclusionV357()) setFinalConclusionV357(buildAutoSummaryFinal());
  else setFinalConclusionV357(getFinalConclusionV357());
  renderWordPreviewFinal();
  const st=document.getElementById("status");
  if(st){ st.className="result ok"; st.innerHTML="Preview laporan lengkap dibuat. Generate memakai kesimpulan final yang sama."; }
}
function forceFinalization(){
  setFinalConclusionV357(getFinalConclusionV357());
  renderWordPreviewFinal();
}
function applyFinalConclusionToDataV357(data){
  data=data||{};
  const finalConclusion=getFinalConclusionV357();
  data.kesimpulan_final=finalConclusion;
  data.kesimpulan=finalConclusion;
  data.auto_summary=finalConclusion;
  data.keterangan_tambahan=getKeteranganTambahanV357();
  // Explicit dimensions remain as mm values
  ["aorta","la","ivsd","ivss","lv_edd","lv_esd","lvpw","tapse"].forEach(id=>{ data[id]=mmValV357(id); });
  data.erap=val("erap");
  return data;
}
function setupV357(){
  const el=document.getElementById("kesimpulan_final");
  if(el && !el.dataset.v357live){
    el.dataset.v357live="1";
    el.addEventListener("input",()=>{ setFinalConclusionV357(el.value); renderWordPreviewFinal(); });
  }
}
setTimeout(setupV357,300);

