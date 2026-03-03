import { useState, useEffect, useRef, useMemo } from "react";
import { supabase } from "./supabase.js";

// ==================== STYLES ====================
const styles = `
@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --primary: #1a3a5c; --primary-light: #2d6a9f; --primary-dark: #0f2540;
  --accent: #c9a84c; --surface: #f4f7fb; --surface2: #e8eef6;
  --text: #1a2535; --text-muted: #4a6080; --text-light: #8aa0bc;
  --border: #d0dcea; --danger: #dc2626; --warning: #d97706;
  --success: #16a34a; --info: #2563eb;
  --shadow: 0 4px 24px rgba(26,58,92,0.10);
  --shadow-lg: 0 8px 40px rgba(26,58,92,0.15);
  --r: 16px; --r-sm: 10px;
}
body { font-family:'IBM Plex Sans Arabic','Tajawal',sans-serif; direction:rtl; background:var(--surface); color:var(--text); }
.nav { position:sticky; top:0; z-index:100; background:rgba(255,255,255,0.93); backdrop-filter:blur(12px); border-bottom:1px solid var(--border); padding:0 28px; display:flex; align-items:center; justify-content:space-between; height:64px; }
.nav-brand { display:flex; align-items:center; gap:10px; }
.nav-brand-icon { width:36px; height:36px; border-radius:10px; background:linear-gradient(135deg,var(--primary),var(--primary-light)); display:flex; align-items:center; justify-content:center; font-size:18px; }
.nav-brand-text { font-weight:800; font-size:1.1rem; color:var(--primary); }
.nav-brand-sub { font-size:0.72rem; color:var(--text-muted); }
.nav-cta { background:var(--primary); color:white; border:none; padding:10px 22px; border-radius:100px; font-size:0.88rem; font-weight:700; cursor:pointer; font-family:inherit; transition:all .2s; }
.nav-cta:hover { background:var(--primary-dark); transform:translateY(-1px); }
.hero { padding:72px 28px 56px; text-align:center; background:linear-gradient(180deg,rgba(26,58,92,0.06) 0%,transparent 100%); }
.hero h1 { font-size:clamp(1.9rem,5vw,3rem); font-weight:900; line-height:1.25; color:var(--text); margin-bottom:14px; font-family:'Tajawal',sans-serif; }
.hero h1 span { color:var(--primary); }
.hero p { font-size:1.05rem; color:var(--text-muted); max-width:520px; margin:0 auto 32px; line-height:1.75; }
.hero-btns { display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-bottom:40px; }
.hero-stats { display:flex; justify-content:center; gap:40px; flex-wrap:wrap; margin-bottom:40px; }
.hero-stat-val { font-size:2rem; font-weight:900; color:var(--primary); font-family:'Tajawal',sans-serif; }
.hero-stat-key { font-size:0.78rem; color:var(--text-muted); margin-top:2px; }
.btn-primary { background:var(--primary); color:white; border:none; padding:14px 28px; border-radius:100px; font-size:0.95rem; font-weight:700; cursor:pointer; font-family:inherit; transition:all .2s; }
.btn-primary:hover { background:var(--primary-dark); transform:translateY(-2px); box-shadow:0 8px 24px rgba(26,58,92,0.3); }
.btn-secondary { background:white; color:var(--primary); border:2px solid var(--border); padding:12px 24px; border-radius:100px; font-size:0.95rem; font-weight:700; cursor:pointer; font-family:inherit; transition:all .2s; }
.btn-secondary:hover { border-color:var(--primary); transform:translateY(-2px); }
.app-screen { min-height:100vh; background:var(--surface); }
.app-header { background:linear-gradient(135deg,var(--primary-dark) 0%,var(--primary) 60%,var(--primary-light) 100%); padding:22px 20px; color:white; }
.app-header-top { display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; }
.back-btn { background:rgba(255,255,255,0.15); border:none; color:white; padding:7px 14px; border-radius:100px; font-size:0.8rem; font-weight:600; cursor:pointer; font-family:inherit; }
.school-badge { text-align:center; flex:1; }
.school-badge-name { font-size:0.82rem; font-weight:700; }
.school-badge-sub { font-size:0.7rem; opacity:0.75; }
.app-avatar { width:38px; height:38px; border-radius:50%; background:rgba(255,255,255,0.18); display:flex; align-items:center; justify-content:center; font-size:1rem; }
.readiness-card { background:rgba(255,255,255,0.12); border-radius:var(--r); padding:18px; backdrop-filter:blur(4px); }
.readiness-pct { font-size:2.8rem; font-weight:900; font-family:'Tajawal',sans-serif; line-height:1; }
.readiness-bar { height:8px; background:rgba(255,255,255,0.2); border-radius:100px; margin-top:12px; overflow:hidden; }
.readiness-fill { height:100%; background:var(--accent); border-radius:100px; transition:width 1.2s ease; }
.readiness-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-top:12px; text-align:center; }
.r-stat-val { font-size:1.2rem; font-weight:800; }
.r-stat-key { font-size:0.65rem; opacity:0.75; margin-top:2px; }
.app-tabs { display:flex; background:white; border-bottom:1px solid var(--border); overflow-x:auto; }
.app-tab { padding:13px 18px; font-size:0.83rem; font-weight:600; cursor:pointer; white-space:nowrap; border-bottom:3px solid transparent; color:var(--text-muted); transition:all .2s; flex-shrink:0; font-family:inherit; background:none; border-top:none; border-left:none; border-right:none; }
.app-tab.active { color:var(--primary); border-bottom-color:var(--primary); }
.app-body { padding:16px; max-width:640px; margin:0 auto; padding-bottom:100px; }
.domain-card { background:white; border:1px solid var(--border); border-radius:var(--r); padding:16px; margin-bottom:12px; cursor:pointer; transition:all .2s; }
.domain-card:hover { box-shadow:var(--shadow); border-color:var(--primary-light); }
.domain-header { display:flex; align-items:center; gap:12px; }
.domain-num { width:38px; height:38px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
.domain-title { font-weight:700; font-size:0.92rem; margin-bottom:2px; }
.domain-meta { font-size:0.72rem; color:var(--text-muted); }
.domain-score-val { font-size:1.1rem; font-weight:900; font-family:'Tajawal',sans-serif; }
.domain-chevron { font-size:0.8rem; color:var(--text-light); transition:transform .3s; }
.domain-chevron.open { transform:rotate(180deg); }
.domain-bar { height:5px; background:var(--surface2); border-radius:100px; overflow:hidden; margin-top:12px; }
.domain-fill { height:100%; border-radius:100px; transition:width .8s ease; }
.standards-list { margin-top:10px; border-top:1px solid var(--surface2); padding-top:10px; }
.standard-item { display:flex; align-items:center; gap:10px; padding:10px; border-radius:var(--r-sm); margin-bottom:6px; background:var(--surface); cursor:pointer; transition:all .15s; }
.standard-item:hover { background:var(--surface2); }
.standard-item.active { background:rgba(26,58,92,0.08); border:1px solid rgba(26,58,92,0.2); }
.std-code { font-size:0.72rem; font-weight:700; color:var(--primary-light); min-width:28px; }
.std-name { flex:1; font-size:0.85rem; font-weight:500; }
.std-level { width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:0.75rem; flex-shrink:0; }
.lvl-1 { background:rgba(220,38,38,0.1); color:var(--danger); }
.lvl-2 { background:rgba(217,119,6,0.12); color:var(--warning); }
.lvl-3 { background:rgba(37,99,235,0.1); color:var(--info); }
.lvl-4 { background:rgba(22,163,74,0.1); color:var(--success); }
.std-detail { background:white; border:1px solid var(--border); border-radius:var(--r); overflow:hidden; margin-bottom:16px; }
.std-detail-header { padding:18px; color:white; }
.detail-tabs { display:flex; border-bottom:1px solid var(--border); overflow-x:auto; }
.detail-tab { padding:11px 16px; font-size:0.8rem; font-weight:600; cursor:pointer; border-bottom:2px solid transparent; color:var(--text-muted); transition:all .2s; font-family:inherit; background:none; border-top:none; border-left:none; border-right:none; white-space:nowrap; }
.detail-tab.active { color:var(--primary); border-bottom-color:var(--primary); }
.detail-body { padding:16px; }
.indicator-item { display:flex; align-items:center; gap:10px; padding:10px; background:var(--surface); border-radius:var(--r-sm); margin-bottom:8px; }
.ind-num { width:26px; height:26px; border-radius:8px; background:var(--primary); color:white; display:flex; align-items:center; justify-content:center; font-size:0.72rem; font-weight:700; flex-shrink:0; }
.evidence-item { display:flex; align-items:center; gap:10px; padding:11px 14px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:var(--r-sm); margin-bottom:8px; }
.record-item { display:flex; align-items:center; gap:10px; padding:11px 14px; background:var(--surface); border:1px solid var(--border); border-radius:var(--r-sm); margin-bottom:8px; }
.rec-type { font-size:0.7rem; background:var(--surface2); color:var(--text-muted); padding:2px 8px; border-radius:100px; white-space:nowrap; }
.level-selector { display:flex; gap:8px; margin-top:12px; }
.level-btn { flex:1; padding:10px; border-radius:var(--r-sm); border:2px solid transparent; cursor:pointer; font-family:inherit; font-size:0.78rem; font-weight:700; transition:all .2s; }
.add-btn { position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:linear-gradient(135deg,var(--primary),var(--primary-light)); color:white; border:none; padding:15px 28px; border-radius:100px; font-size:0.95rem; font-weight:700; cursor:pointer; font-family:inherit; display:flex; align-items:center; gap:10px; box-shadow:0 8px 32px rgba(26,58,92,0.35); transition:all .2s; white-space:nowrap; z-index:50; }
.add-btn:hover { transform:translateX(-50%) translateY(-3px); }
.modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.55); display:flex; align-items:flex-end; justify-content:center; z-index:200; animation:fadeIn .2s ease; }
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.modal { background:white; border-radius:28px 28px 0 0; width:100%; max-width:640px; padding:28px 20px 40px; max-height:87vh; overflow-y:auto; animation:slideUp .3s ease; }
@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
.modal-handle { width:40px; height:4px; background:var(--border); border-radius:100px; margin:0 auto 18px; }
.form-field { margin-bottom:14px; }
.form-label { font-size:0.82rem; font-weight:600; color:var(--text-muted); margin-bottom:6px; display:block; }
.form-input { width:100%; padding:11px 14px; border:1.5px solid var(--border); border-radius:var(--r-sm); font-size:0.88rem; font-family:inherit; direction:rtl; background:white; transition:border-color .2s; }
.form-input:focus { outline:none; border-color:var(--primary-light); }
.form-select { width:100%; padding:11px 14px; border:1.5px solid var(--border); border-radius:var(--r-sm); font-size:0.88rem; font-family:inherit; direction:rtl; background:white; cursor:pointer; }
.confirm-btn { width:100%; background:var(--primary); color:white; border:none; padding:15px; border-radius:var(--r); font-size:0.95rem; font-weight:700; cursor:pointer; font-family:inherit; margin-top:14px; transition:background .2s; }
.confirm-btn:hover { background:var(--primary-dark); }
.confirm-btn:disabled { opacity:0.45; cursor:not-allowed; }
.report-header { background:linear-gradient(135deg,var(--primary-dark),var(--primary)); color:white; padding:28px 20px; text-align:center; border-radius:var(--r); margin-bottom:16px; }
.report-table { width:100%; border-collapse:collapse; background:white; border-radius:var(--r); overflow:hidden; border:1px solid var(--border); }
.report-table th { padding:11px 14px; background:var(--surface2); font-size:0.78rem; font-weight:700; color:var(--text-muted); text-align:center; border-bottom:1px solid var(--border); }
.report-table td { padding:11px 14px; font-size:0.82rem; text-align:center; border-bottom:1px solid var(--surface2); }
.score-pill { border-radius:100px; padding:4px 12px; font-size:0.78rem; font-weight:700; }
.share-card { background:white; border:1px solid var(--border); border-radius:var(--r); padding:20px; margin-bottom:14px; }
.toast { position:fixed; top:78px; left:50%; transform:translateX(-50%); background:var(--primary); color:white; padding:11px 20px; border-radius:100px; font-size:0.85rem; font-weight:600; white-space:nowrap; z-index:300; box-shadow:0 8px 32px rgba(26,58,92,0.3); animation:fadeIn .3s ease; }
.loading-screen { min-height:100vh; display:flex; align-items:center; justify-content:center; flex-direction:column; gap:16px; }
.spinner-dots { display:flex; gap:8px; }
.dot { width:10px; height:10px; border-radius:50%; background:var(--primary); animation:bounce .8s ease infinite; }
.dot:nth-child(2){animation-delay:.15s;} .dot:nth-child(3){animation-delay:.3s;}
@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-12px)}}
.error-card { background:white; border:1px solid #fed7d7; border-radius:var(--r); padding:32px; text-align:center; max-width:400px; }
.features-section { background:white; padding:60px 28px; }
.features-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; margin-top:36px; max-width:1100px; margin-inline:auto; }
@media(max-width:768px){.features-grid{grid-template-columns:1fr;}}
.feature-card { border:1px solid var(--border); border-radius:var(--r); padding:26px; transition:all .2s; }
.feature-card:hover { transform:translateY(-4px); box-shadow:var(--shadow-lg); border-color:var(--primary-light); }
.footer { background:var(--text); color:rgba(255,255,255,0.75); padding:40px 24px; text-align:center; }
@media(max-width:480px){ .nav-links { display:none; } }
`;

// ==================== CONSTANTS ====================
const LEVEL_CFG = {
  1: { label:"غير مُحقَّق", cls:"lvl-1", icon:"○", color:"#dc2626", bg:"#fef2f2" },
  2: { label:"جزئي",        cls:"lvl-2", icon:"◑", color:"#d97706", bg:"#fffbeb" },
  3: { label:"مُحقَّق",     cls:"lvl-3", icon:"✓", color:"#2563eb", bg:"#eff6ff" },
  4: { label:"امتياز",      cls:"lvl-4", icon:"⭐", color:"#16a34a", bg:"#f0fdf4" },
};

// ==================== HELPERS ====================
function domainScore(standards) {
  if (!standards?.length) return 0;
  const avg = standards.reduce((s, st) => s + (st.level || 1), 0) / standards.length;
  return Math.round((avg / 4) * 100);
}
function overallScore(domains) {
  const tw = domains.reduce((s, d) => s + d.weight, 0);
  if (!tw) return 0;
  const ws = domains.reduce((s, d) => s + domainScore(d.standards) * d.weight, 0);
  return Math.round(ws / tw);
}
function fillColor(score) {
  return score >= 75 ? "#16a34a" : score >= 50 ? "#2563eb" : score >= 25 ? "#d97706" : "#dc2626";
}

// ==================== ADD RECORD MODAL ====================
function AddModal({ onClose, onSave, domains }) {
  const [form, setForm] = useState({ title:"", standard_id:"", type:"evidence", notes:"", date:"" });
  const [saving, setSaving] = useState(false);
  const allStandards = domains.flatMap(d => (d.standards || []).map(s => ({ ...s, domainTitle: d.title })));

  const handleSave = async () => {
    if (!form.title || !form.standard_id) return;
    setSaving(true);
    const { error } = await supabase.from("records").insert({
      standard_id: form.standard_id,
      title: form.title,
      type: form.type,
      notes: form.notes || null,
      date: form.date || null,
    });
    setSaving(false);
    if (!error) { onSave(); onClose(); }
    else alert("خطأ في الحفظ: " + error.message);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-handle" />
        <div style={{fontWeight:800,fontSize:"1.15rem",marginBottom:"5px"}}>إضافة شاهد / سجل جديد</div>
        <div style={{fontSize:"0.85rem",color:"var(--text-muted)",marginBottom:"20px"}}>وثّق شاهدك وربطه بالمعيار المناسب</div>

        <div className="form-field">
          <label className="form-label">عنوان الشاهد / السجل *</label>
          <input className="form-input" value={form.title} placeholder="مثال: محضر اجتماع مجلس المدرسة"
            onChange={e => setForm({...form, title:e.target.value})} />
        </div>
        <div className="form-field">
          <label className="form-label">المعيار المرتبط *</label>
          <select className="form-select" value={form.standard_id}
            onChange={e => setForm({...form, standard_id:e.target.value})}>
            <option value="">— اختر المعيار —</option>
            {allStandards.map(s => (
              <option key={s.id} value={s.id}>{s.code} — {s.title}</option>
            ))}
          </select>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
          <div className="form-field">
            <label className="form-label">نوع الوثيقة</label>
            <select className="form-select" value={form.type} onChange={e => setForm({...form, type:e.target.value})}>
              <option value="evidence">شاهد</option>
              <option value="record">سجل</option>
              <option value="report">تقرير</option>
              <option value="certificate">شهادة</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">التاريخ</label>
            <input type="date" className="form-input" value={form.date}
              onChange={e => setForm({...form, date:e.target.value})} />
          </div>
        </div>
        <div className="form-field">
          <label className="form-label">ملاحظات</label>
          <input className="form-input" value={form.notes} placeholder="ملاحظات إضافية..."
            onChange={e => setForm({...form, notes:e.target.value})} />
        </div>
        <button className="confirm-btn" onClick={handleSave}
          disabled={!form.title || !form.standard_id || saving}
          style={{opacity: form.title && form.standard_id ? 1 : 0.45}}>
          {saving ? "جارٍ الحفظ..." : "💾 حفظ في قاعدة البيانات"}
        </button>
      </div>
    </div>
  );
}

// ==================== STANDARD DETAIL ====================
function StandardDetail({ std, domain, onRefresh }) {
  const [dtab, setDtab] = useState("overview");
  const [records, setRecords] = useState([]);
  const [updatingLevel, setUpdatingLevel] = useState(false);
  const cfg = LEVEL_CFG[std.level] || LEVEL_CFG[1];

  useEffect(() => {
    supabase.from("records").select("*").eq("standard_id", std.id).order("created_at", {ascending:false})
      .then(({ data }) => setRecords(data || []));
  }, [std.id]);

  const updateLevel = async (newLevel) => {
    setUpdatingLevel(true);
    await supabase.from("standards").update({ level: newLevel, updated_at: new Date().toISOString() }).eq("id", std.id);
    setUpdatingLevel(false);
    onRefresh();
  };

  const typeIcon = (t) => ({ certificate:"🏅", report:"📊", record:"📁", evidence:"📄" }[t] || "📄");
  const typeName = (t) => ({ certificate:"شهادة", report:"تقرير", record:"سجل", evidence:"شاهد" }[t] || "شاهد");

  return (
    <div className="std-detail">
      <div className="std-detail-header"
        style={{background:`linear-gradient(135deg,${domain.color},${domain.accent})`}}>
        <div style={{fontSize:"0.72rem",opacity:0.85,marginBottom:"4px"}}>{domain.emoji} {domain.title}</div>
        <div style={{fontWeight:800,fontSize:"1rem",marginBottom:"8px",lineHeight:1.4}}>{std.code} — {std.title}</div>
        <div style={{fontSize:"0.82rem",opacity:0.9,lineHeight:1.6}}>{std.description}</div>
        <div style={{marginTop:"10px",display:"inline-flex",alignItems:"center",gap:"6px",
          background:"rgba(255,255,255,0.18)",borderRadius:"100px",padding:"4px 12px",fontSize:"0.78rem",fontWeight:700}}>
          {cfg.icon} {cfg.label} — المستوى {std.level}/4
        </div>
      </div>

      <div className="detail-tabs">
        {[["overview","نظرة عامة"],["indicators","المؤشرات"],["evidences","الشواهد المطلوبة"],
          ["records",`السجلات (${records.length})`],["level","تعديل المستوى"]].map(([id,lb]) => (
          <button key={id} className={`detail-tab ${dtab===id?"active":""}`} onClick={() => setDtab(id)}>{lb}</button>
        ))}
      </div>

      <div className="detail-body">
        {dtab === "overview" && (
          <div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"14px"}}>
              {[["المعيار",std.code],["المستوى",`${std.level}/4`],
                ["المؤشرات",(std.indicators||[]).length],["الشواهد",(std.evidences||[]).length]
              ].map(([k,v]) => (
                <div key={k} style={{background:"var(--surface2)",borderRadius:"var(--r-sm)",padding:"14px",textAlign:"center"}}>
                  <div style={{fontSize:"0.72rem",color:"var(--text-muted)",marginBottom:"4px"}}>{k}</div>
                  <div style={{fontSize:"1.4rem",fontWeight:800,color:"var(--primary)",fontFamily:"'Tajawal'"}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.78rem",color:"var(--text-muted)",marginBottom:"6px"}}>
              <span>نسبة التحقق</span>
              <span style={{fontWeight:700}}>{Math.round((std.level/4)*100)}%</span>
            </div>
            <div style={{height:"10px",background:"var(--surface2)",borderRadius:"100px",overflow:"hidden"}}>
              <div style={{width:`${(std.level/4)*100}%`,height:"100%",background:cfg.color,borderRadius:"100px",transition:"width 1s ease"}} />
            </div>
          </div>
        )}

        {dtab === "indicators" && (
          <div>
            {(std.indicators || []).map((ind, i) => (
              <div key={i} className="indicator-item">
                <div className="ind-num">{i+1}</div>
                <div style={{flex:1,fontSize:"0.83rem",fontWeight:500}}>{ind}</div>
              </div>
            ))}
          </div>
        )}

        {dtab === "evidences" && (
          <div>
            {(std.evidences || []).map((ev, i) => (
              <div key={i} className="evidence-item">
                <span style={{fontSize:"1rem"}}>📄</span>
                <span style={{fontSize:"0.83rem",color:"#14532d",flex:1}}>{ev}</span>
              </div>
            ))}
          </div>
        )}

        {dtab === "records" && (
          <div>
            {records.length === 0
              ? <div style={{textAlign:"center",padding:"32px",color:"var(--text-muted)"}}>
                  <div style={{fontSize:"2rem",marginBottom:"8px"}}>📂</div>
                  <div style={{fontSize:"0.85rem"}}>لا توجد سجلات مُضافة بعد</div>
                  <div style={{fontSize:"0.78rem",marginTop:"4px",color:"var(--text-light)"}}>اضغط + لإضافة شاهد جديد</div>
                </div>
              : records.map(r => (
                <div key={r.id} className="record-item">
                  <span style={{fontSize:"1rem"}}>{typeIcon(r.type)}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:"0.83rem",fontWeight:600}}>{r.title}</div>
                    {r.notes && <div style={{fontSize:"0.72rem",color:"var(--text-light)",marginTop:"2px"}}>{r.notes}</div>}
                  </div>
                  {r.date && <div style={{fontSize:"0.72rem",color:"var(--text-light)"}}>{r.date}</div>}
                  <div className="rec-type">{typeName(r.type)}</div>
                </div>
              ))
            }
          </div>
        )}

        {dtab === "level" && (
          <div>
            <div style={{fontSize:"0.85rem",color:"var(--text-muted)",marginBottom:"16px",lineHeight:1.6}}>
              حدد مستوى تحقق هذا المعيار — سيُحفظ مباشرة في قاعدة البيانات
            </div>
            <div className="level-selector">
              {[1,2,3,4].map(l => {
                const lc = LEVEL_CFG[l];
                const active = std.level === l;
                return (
                  <button key={l} className="level-btn"
                    onClick={() => updateLevel(l)}
                    disabled={updatingLevel}
                    style={{
                      background: active ? lc.color : lc.bg,
                      color: active ? "white" : lc.color,
                      borderColor: lc.color,
                      opacity: updatingLevel ? 0.6 : 1
                    }}>
                    <div style={{fontSize:"1.2rem",marginBottom:"4px"}}>{lc.icon}</div>
                    <div>{lc.label}</div>
                    <div style={{fontSize:"0.65rem",marginTop:"2px",opacity:0.8}}>المستوى {l}</div>
                  </button>
                );
              })}
            </div>
            {updatingLevel && (
              <div style={{textAlign:"center",marginTop:"14px",color:"var(--text-muted)",fontSize:"0.85rem"}}>
                ⏳ جارٍ الحفظ في Supabase...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================
export default function App() {
  const [screen, setScreen]         = useState("landing");
  const [tab, setTab]               = useState("domains");
  const [domains, setDomains]       = useState([]);
  const [school, setSchool]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [expandedDomain, setExpandedDomain] = useState(null);
  const [activeStdId, setActiveStdId]       = useState(null);
  const [showModal, setShowModal]           = useState(false);
  const [toast, setToast]                   = useState(null);
  const [animPct, setAnimPct]               = useState(0);

  // ===== LOAD DATA FROM SUPABASE =====
  const loadData = async () => {
    setLoading(true);
    try {
      const [{ data: domainsData, error: dErr }, { data: schoolData, error: sErr }] = await Promise.all([
        supabase.from("domains").select(`*, standards(*)`).order("code"),
        supabase.from("school_info").select("*").single()
      ]);
      if (dErr) throw dErr;
      if (sErr) throw sErr;
      // Parse JSON strings from Supabase
      const parsed = (domainsData || []).map(d => ({
        ...d,
        standards: (d.standards || []).map(s => ({
          ...s,
          indicators: typeof s.indicators === "string" ? JSON.parse(s.indicators) : (s.indicators || []),
          evidences:  typeof s.evidences  === "string" ? JSON.parse(s.evidences)  : (s.evidences  || []),
        }))
      }));
      setDomains(parsed);
      setSchool(schoolData);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const total    = useMemo(() => overallScore(domains), [domains]);
  const allStds  = useMemo(() => domains.flatMap(d => d.standards || []), [domains]);
  const counts   = useMemo(() => ({
    4: allStds.filter(s=>s.level===4).length,
    3: allStds.filter(s=>s.level===3).length,
    2: allStds.filter(s=>s.level===2).length,
    1: allStds.filter(s=>s.level===1).length,
  }), [allStds]);

  const activeStd = useMemo(() => {
    if (!activeStdId) return null;
    for (const d of domains) {
      const s = d.standards?.find(st => st.id === activeStdId);
      if (s) return { std: s, domain: d };
    }
    return null;
  }, [activeStdId, domains]);

  useEffect(() => {
    if (screen === "app") {
      const t = setTimeout(() => setAnimPct(total), 400);
      return () => clearTimeout(t);
    }
  }, [screen, total]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  // ===== LOADING =====
  if (loading) return (
    <>
      <style>{styles}</style>
      <div className="loading-screen">
        <div style={{fontSize:"2.5rem"}}>🏛️</div>
        <div style={{fontWeight:700,fontSize:"1.1rem",color:"var(--primary)"}}>مِعيار 2026</div>
        <div className="spinner-dots">
          <div className="dot"/><div className="dot"/><div className="dot"/>
        </div>
        <div style={{color:"var(--text-muted)",fontSize:"0.88rem"}}>جارٍ تحميل البيانات من Supabase...</div>
      </div>
    </>
  );

  // ===== ERROR =====
  if (error) return (
    <>
      <style>{styles}</style>
      <div className="loading-screen">
        <div className="error-card">
          <div style={{fontSize:"2rem",marginBottom:"12px"}}>⚠️</div>
          <div style={{fontWeight:800,marginBottom:"8px",color:"var(--danger)"}}>خطأ في الاتصال</div>
          <div style={{fontSize:"0.85rem",color:"var(--text-muted)",marginBottom:"16px"}}>{error}</div>
          <div style={{fontSize:"0.78rem",color:"var(--text-light)",marginBottom:"16px",lineHeight:1.6}}>
            تأكد من إعداد ملف .env بشكل صحيح:<br/>
            VITE_SUPABASE_URL و VITE_SUPABASE_KEY
          </div>
          <button className="btn-primary" style={{width:"100%"}} onClick={loadData}>إعادة المحاولة</button>
        </div>
      </div>
    </>
  );

  // ===== LANDING =====
  if (screen === "landing") return (
    <>
      <style>{styles}</style>
      <nav className="nav">
        <div style={{display:"flex",gap:"20px"}}>
          {["المعايير","التقارير","فريق العمل"].map(l=>(
            <button key={l} style={{color:"var(--text-muted)",fontSize:"0.88rem",cursor:"pointer",background:"none",border:"none",fontFamily:"inherit",fontWeight:500}}>{l}</button>
          ))}
        </div>
        <div className="nav-brand">
          <div className="nav-brand-icon">🏛️</div>
          <div>
            <div className="nav-brand-text">مِعيار 2026</div>
            <div className="nav-brand-sub">التقويم والاعتماد المدرسي</div>
          </div>
        </div>
        <button className="nav-cta" onClick={() => setScreen("app")}>دخول المنصة ←</button>
      </nav>

      <section className="hero">
        <div style={{display:"inline-flex",alignItems:"center",gap:"8px",background:"var(--surface2)",border:"1px solid var(--border)",color:"var(--text-muted)",padding:"5px 14px",borderRadius:"100px",fontSize:"0.78rem",fontWeight:600,marginBottom:"16px"}}>
          🇸🇦 وزارة التعليم — المملكة العربية السعودية
        </div>
        <h1>منصة التقويم والاعتماد<br /><span>{school?.name || "مدرسة القعقاع بن عمرو المتوسطة"}</span></h1>
        <p>توثيق ومتابعة معايير الاعتماد المدرسي 2026 — مدعوم بقاعدة بيانات Supabase مباشرة</p>

        <div className="hero-stats">
          {[[domains.length,"مجالات"],[allStds.length,"معياراً"],[`${total}%`,"جاهزية"],[school?.academic_year||"1447","العام"]].map(([v,k])=>(
            <div key={k} style={{textAlign:"center"}}>
              <div className="hero-stat-val">{v}</div>
              <div className="hero-stat-key">{k}</div>
            </div>
          ))}
        </div>

        <div className="hero-btns">
          <button className="btn-primary" onClick={() => setScreen("app")}>دخول منصة الاعتماد ←</button>
          <button className="btn-secondary" onClick={loadData}>🔄 تحديث البيانات</button>
        </div>

        {/* Team cards */}
        {school && (
          <div style={{display:"flex",justifyContent:"center",gap:"20px",flexWrap:"wrap",marginTop:"8px"}}>
            {[[school.principal_name,"مدير المدرسة","var(--primary)"],[school.coordinator_name,"منسق التقويم","#0d9488"]].map(([name,title,color])=>(
              <div key={title} style={{background:"white",border:"1px solid var(--border)",borderRadius:"var(--r)",padding:"16px 28px",textAlign:"center",boxShadow:"var(--shadow)"}}>
                <div style={{width:48,height:48,borderRadius:"50%",background:color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:"1.1rem",fontWeight:800,margin:"0 auto 10px"}}>
                  {name?.[0]}
                </div>
                <div style={{fontWeight:800,fontSize:"0.9rem"}}>{name}</div>
                <div style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>{title}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="features-section">
        <div style={{maxWidth:"1100px",margin:"0 auto",textAlign:"center"}}>
          <div style={{display:"inline-block",background:"var(--surface2)",color:"var(--primary)",padding:"5px 14px",borderRadius:"100px",fontSize:"0.78rem",fontWeight:700,marginBottom:"14px"}}>المميزات</div>
          <div style={{fontSize:"clamp(1.5rem,3vw,2.1rem)",fontWeight:800,color:"var(--text)",fontFamily:"'Tajawal'"}}>بيانات حية مباشرة من Supabase</div>
        </div>
        <div className="features-grid">
          {[
            ["🗄️","قاعدة بيانات حقيقية","PostgreSQL مُدارة على Supabase — كل تغيير يُحفظ فوراً ويظهر لكل المستخدمين"],
            ["📊","تحليل الفجوات","شاهد نسب التحقق لكل مجال ومعيار محسوبة تلقائياً من قاعدة البيانات"],
            ["✏️","تعديل المستويات","غيّر مستوى أي معيار مباشرة من التطبيق — يُحفظ في Supabase فوراً"],
            ["📄","إضافة الشواهد","أضف سجلات وشواهد لكل معيار وتُخزَّن دائمة في قاعدة البيانات"],
            ["📱","متوافق مع الجوال","واجهة RTL محسّنة للجوال — وثّق شواهدك في أي مكان"],
            ["🔒","RLS محمي","Row Level Security مفعّل — بياناتك آمنة ومحمية على Supabase"],
          ].map(([ic,tt,ds])=>(
            <div key={tt} className="feature-card">
              <div style={{fontSize:"2rem",marginBottom:"14px"}}>{ic}</div>
              <div style={{fontWeight:700,marginBottom:"6px"}}>{tt}</div>
              <div style={{fontSize:"0.85rem",color:"var(--text-muted)",lineHeight:1.6}}>{ds}</div>
            </div>
          ))}
        </div>
      </div>

      <footer className="footer">
        <div style={{fontSize:"1.2rem",fontWeight:800,color:"white",marginBottom:"6px"}}>🏛️ مِعيار 2026</div>
        <div style={{fontSize:"0.85rem",marginBottom:"8px"}}>{school?.name}</div>
        <div style={{height:"1px",background:"rgba(255,255,255,0.1)",margin:"20px auto",maxWidth:200}} />
        <div style={{fontSize:"0.8rem",opacity:0.5}}>وزارة التعليم — المملكة العربية السعودية — {school?.academic_year}</div>
      </footer>
    </>
  );

  // ===== APP SCREEN =====
  return (
    <>
      <style>{styles}</style>
      <div className="app-screen">
        <div className="app-header">
          <div className="app-header-top">
            <button className="back-btn" onClick={() => { setScreen("landing"); setActiveStdId(null); }}>← رئيسية</button>
            <div className="school-badge">
              <div className="school-badge-name">🏫 {school?.name}</div>
              <div className="school-badge-sub">معايير الاعتماد 2026 • {school?.academic_year}</div>
            </div>
            <div className="app-avatar" title={school?.principal_name}>{school?.principal_name?.[0]}</div>
          </div>
          <div className="readiness-card">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"10px"}}>
              <div>
                <div style={{fontSize:"0.82rem",opacity:0.85}}>الجاهزية العامة للاعتماد</div>
                <div style={{display:"flex",alignItems:"baseline",gap:"6px",marginTop:"4px"}}>
                  <div className="readiness-pct">{total}%</div>
                  <div style={{fontSize:"0.75rem",opacity:0.75}}>مكتمل</div>
                </div>
              </div>
              <button onClick={() => { loadData(); showToast("🔄 تم تحديث البيانات"); }}
                style={{background:"rgba(255,255,255,0.15)",border:"none",color:"white",padding:"6px 12px",borderRadius:"100px",fontSize:"0.75rem",fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
                🔄 تحديث
              </button>
            </div>
            <div className="readiness-bar">
              <div className="readiness-fill" style={{width:`${animPct}%`}} />
            </div>
            <div className="readiness-stats">
              {[[counts[4],"امتياز","#fcd34d"],[counts[3],"مُحقَّق","#86efac"],[counts[2],"جزئي","#fed7aa"],[counts[1],"غير مُحقَّق","#fca5a5"]].map(([v,k,c])=>(
                <div key={k}><div className="r-stat-val" style={{color:c}}>{v}</div><div className="r-stat-key">{k}</div></div>
              ))}
            </div>
          </div>
        </div>

        <div className="app-tabs">
          {[["domains","المجالات"],["gap","تحليل الفجوات"],["reports","التقارير"],["share","المشاركة"]].map(([id,lb])=>(
            <button key={id} className={`app-tab ${tab===id?"active":""}`}
              onClick={() => { setTab(id); setActiveStdId(null); }}>{lb}</button>
          ))}
        </div>

        <div className="app-body">

          {/* DOMAINS TAB */}
          {tab === "domains" && (
            <div style={{paddingTop:"14px"}}>
              {activeStd ? (
                <div>
                  <button onClick={() => setActiveStdId(null)}
                    style={{background:"var(--surface2)",border:"none",color:"var(--primary)",padding:"8px 14px",borderRadius:"100px",fontSize:"0.8rem",fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginBottom:"10px"}}>
                    ← العودة
                  </button>
                  <StandardDetail std={activeStd.std} domain={activeStd.domain} onRefresh={loadData} />
                </div>
              ) : (
                domains.map(d => {
                  const sc = domainScore(d.standards);
                  const fc = fillColor(sc);
                  const expanded = expandedDomain === d.id;
                  return (
                    <div key={d.id} className={`domain-card ${expanded?"expanded":""}`}
                      onClick={() => setExpandedDomain(expanded ? null : d.id)}>
                      <div className="domain-header">
                        <div className="domain-num" style={{background:`${d.accent}20`}}>{d.emoji}</div>
                        <div style={{flex:1}}>
                          <div className="domain-title">{d.title}</div>
                          <div className="domain-meta">{(d.standards||[]).length} معايير — وزن {d.weight}%</div>
                        </div>
                        <div style={{textAlign:"center",minWidth:52}}>
                          <div className="domain-score-val" style={{color:fc}}>{sc}%</div>
                        </div>
                        <div className={`domain-chevron ${expanded?"open":""}`}>▼</div>
                      </div>
                      <div className="domain-bar">
                        <div className="domain-fill" style={{width:`${sc}%`,background:fc}} />
                      </div>
                      {expanded && (
                        <div className="standards-list" onClick={e => e.stopPropagation()}>
                          {(d.standards||[]).map(s => (
                            <div key={s.id} className={`standard-item ${activeStdId===s.id?"active":""}`}
                              onClick={() => setActiveStdId(s.id === activeStdId ? null : s.id)}>
                              <div className="std-code">{s.code}</div>
                              <div className="std-name">{s.title}</div>
                              <div className={`std-level ${LEVEL_CFG[s.level]?.cls||"lvl-1"}`}>
                                {LEVEL_CFG[s.level]?.icon||"○"}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* GAP TAB */}
          {tab === "gap" && (
            <div style={{paddingTop:"14px"}}>
              <div style={{fontWeight:700,fontSize:"0.95rem",marginBottom:"14px"}}>📊 تحليل الفجوات</div>
              {domains.map(d => {
                const sc = domainScore(d.standards);
                const fc = fillColor(sc);
                return (
                  <div key={d.id} className="domain-card" style={{cursor:"default"}}>
                    <div className="domain-header">
                      <div className="domain-num" style={{background:`${d.accent}20`}}>{d.emoji}</div>
                      <div style={{flex:1}}>
                        <div className="domain-title">{d.title}</div>
                        <div className="domain-meta">
                          {(d.standards||[]).filter(s=>s.level>=3).length}/{(d.standards||[]).length} محقق
                          {" · "}{(d.standards||[]).filter(s=>s.level===1).length} غير محقق
                          {" · "}وزن {d.weight}%
                        </div>
                      </div>
                      <div className="domain-score-val" style={{color:fc}}>{sc}%</div>
                    </div>
                    <div className="domain-bar">
                      <div className="domain-fill" style={{width:`${sc}%`,background:fc}} />
                    </div>
                    <div style={{display:"flex",gap:"6px",marginTop:"10px",flexWrap:"wrap"}}>
                      {(d.standards||[]).map(s => {
                        const cfg = LEVEL_CFG[s.level] || LEVEL_CFG[1];
                        return (
                          <div key={s.id} title={s.title}
                            style={{background:cfg.bg,color:cfg.color,border:`1px solid ${cfg.color}30`,borderRadius:"100px",padding:"3px 10px",fontSize:"0.72rem",fontWeight:700,cursor:"pointer"}}
                            onClick={() => { setTab("domains"); setExpandedDomain(d.id); setActiveStdId(s.id); }}>
                            {s.code} {cfg.icon}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* REPORTS TAB */}
          {tab === "reports" && (
            <div style={{paddingTop:"14px"}}>
              <div className="report-header">
                <div style={{fontSize:"0.72rem",opacity:0.8,marginBottom:"4px"}}>🇸🇦 المملكة العربية السعودية — وزارة التعليم</div>
                <div style={{fontWeight:800,fontSize:"1rem",marginBottom:"4px"}}>{school?.name}</div>
                <div style={{fontSize:"0.8rem",opacity:0.85,marginBottom:"16px"}}>تقرير معايير التقويم والاعتماد المدرسي 2026</div>
                <div style={{display:"flex",justifyContent:"center",gap:"20px",flexWrap:"wrap",marginBottom:"16px",fontSize:"0.75rem"}}>
                  {[[school?.principal_name,"مدير المدرسة"],[school?.coordinator_name,"منسق التقويم"]].map(([n,t])=>(
                    <div key={t} style={{background:"rgba(255,255,255,0.12)",borderRadius:"10px",padding:"8px 14px"}}>
                      <div style={{opacity:0.75,marginBottom:"2px"}}>{t}</div>
                      <div style={{fontWeight:700}}>{n}</div>
                    </div>
                  ))}
                </div>
                <div style={{fontSize:"2rem",fontWeight:900,fontFamily:"'Tajawal'"}}>{total}%</div>
                <div style={{fontSize:"0.78rem",opacity:0.85}}>الدرجة الإجمالية للاعتماد</div>
              </div>

              <div style={{overflowX:"auto",marginBottom:"16px"}}>
                <table className="report-table">
                  <thead>
                    <tr>{["المجال","الوزن","المعايير","امتياز","مُحقَّق","جزئي","غير مُحقَّق","الدرجة"].map(h=><th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {domains.map(d => {
                      const sc = domainScore(d.standards);
                      const fc = fillColor(sc);
                      return (
                        <tr key={d.id}>
                          <td style={{textAlign:"right",fontWeight:600,color:d.color}}>{d.emoji} {d.title}</td>
                          <td>{d.weight}%</td>
                          <td>{(d.standards||[]).length}</td>
                          {[4,3,2,1].map(l=>(
                            <td key={l} style={{color:LEVEL_CFG[l].color,fontWeight:700}}>
                              {(d.standards||[]).filter(s=>s.level===l).length}
                            </td>
                          ))}
                          <td><span className="score-pill" style={{background:`${fc}18`,color:fc}}>{sc}%</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{background:"var(--primary)",color:"white"}}>
                      <td colSpan={3} style={{textAlign:"right",fontWeight:700,padding:"11px 14px"}}>الإجمالي المرجّح</td>
                      {[4,3,2,1].map(l=><td key={l} style={{padding:"11px 14px",fontWeight:700}}>{allStds.filter(s=>s.level===l).length}</td>)}
                      <td style={{padding:"11px 14px"}}>
                        <span style={{background:"rgba(255,255,255,0.2)",color:"white",borderRadius:"100px",padding:"4px 12px",fontWeight:800}}>{total}%</span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div style={{display:"flex",gap:"10px"}}>
                <button className="btn-primary" style={{flex:1}} onClick={()=>window.print()}>📥 طباعة / PDF</button>
                <button className="btn-secondary" style={{flex:1}} onClick={loadData}>🔄 تحديث</button>
              </div>
            </div>
          )}

          {/* SHARE TAB */}
          {tab === "share" && (
            <div style={{paddingTop:"16px"}}>
              <div className="share-card">
                <div style={{textAlign:"center",marginBottom:"16px"}}>
                  <div style={{fontSize:"2.5rem",marginBottom:"8px"}}>🔗</div>
                  <div style={{fontWeight:800,fontSize:"1rem",marginBottom:"4px"}}>مشاركة ملف الاعتماد</div>
                  <div style={{fontSize:"0.82rem",color:"var(--text-muted)",lineHeight:1.6}}>شارك التقرير مع الجهات المسؤولة</div>
                </div>
                <div style={{background:"var(--surface2)",borderRadius:"var(--r-sm)",padding:"12px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}>
                  <code style={{fontSize:"0.78rem",color:"var(--primary)",fontWeight:600,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                    miyar2026.sa/school/alqaqa2026
                  </code>
                  <button onClick={()=>{navigator.clipboard?.writeText("miyar2026.sa/school/alqaqa2026"); showToast("✅ تم نسخ الرابط");}}
                    style={{background:"var(--primary)",color:"white",border:"none",padding:"7px 14px",borderRadius:"100px",fontSize:"0.78rem",fontWeight:700,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>
                    نسخ
                  </button>
                </div>
              </div>
              <div className="share-card">
                <div style={{fontWeight:700,marginBottom:"12px",fontSize:"0.88rem"}}>فريق الاعتماد</div>
                {[[school?.principal_name,"مدير المدرسة","var(--primary)"],[school?.coordinator_name,"منسق التقويم","#0d9488"]].map(([n,t,c],i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:"10px",padding:"10px 0",borderBottom:i===0?"1px solid var(--surface2)":"none"}}>
                    <div style={{width:36,height:36,borderRadius:"50%",background:c,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:"0.9rem",fontWeight:700,flexShrink:0}}>{n?.[0]}</div>
                    <div>
                      <div style={{fontWeight:700,fontSize:"0.88rem"}}>{n}</div>
                      <div style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>{t}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{background:"rgba(26,58,92,0.05)",border:"1px solid var(--border)",borderRadius:"var(--r)",padding:"14px 16px",fontSize:"0.8rem",color:"var(--text-muted)",lineHeight:1.6,textAlign:"center"}}>
                🗄️ البيانات مخزّنة على Supabase PostgreSQL<br/>
                <span style={{fontSize:"0.72rem",opacity:0.7}}>fqtwpoxebiyxkqgofraf.supabase.co</span>
              </div>
            </div>
          )}
        </div>

        <button className="add-btn" onClick={() => setShowModal(true)}>
          <span style={{fontSize:"1.2rem"}}>+</span> إضافة شاهد جديد
        </button>

        {showModal && (
          <AddModal onClose={() => setShowModal(false)} domains={domains}
            onSave={() => { loadData(); showToast("✅ تم الحفظ في Supabase بنجاح!"); }} />
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}
