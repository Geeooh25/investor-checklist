
    // ------------------- TERM SHEET LOGIC -------------------
    const tsCompany = document.getElementById('tsCompany'), tsFounder = document.getElementById('tsFounder'), tsInvestor = document.getElementById('tsInvestor');
    const tsValuation = document.getElementById('tsValuation'), tsEquity = document.getElementById('tsEquity'), tsLiquidation = document.getElementById('tsLiquidation');
    const tsBoard = document.getElementById('tsBoard'), tsVesting = document.getElementById('tsVesting'), tsAnti = document.getElementById('tsAnti');
    const tsProRata = document.getElementById('tsProRata'), tsDrag = document.getElementById('tsDrag'), tsNotes = document.getElementById('tsNotes');
    const tsSignCo = document.getElementById('tsSignCo'), tsSignInv = document.getElementById('tsSignInv'), tsDate = document.getElementById('tsDate');
    const termPreviewDiv = document.getElementById('termSheetPreviewArea');
    function formatUSD(val) { if(isNaN(val)) return '$0'; return '$' + Math.round(val).toLocaleString(); }
    function computeInvestment(pre, eq) { let p=parseFloat(pre), e=parseFloat(eq); if(isNaN(p)||isNaN(e)||e<=0||e>=100) return 0; return (p*e)/(100-e); }
    function escapeHtml(str) { if(!str) return ''; return str.replace(/[&<>]/g, m=> m==='&'?'&amp;':m==='<'?'&lt;':'&gt;'); }
    function renderTermSheet() {
        let company=tsCompany.value.trim()||'Startup', founder=tsFounder.value.trim()||'Founder', investor=tsInvestor.value.trim()||'Investor';
        let preVal=parseFloat(tsValuation.value)||8000000, eqVal=parseFloat(tsEquity.value)||15, invest=computeInvestment(preVal,eqVal), post=preVal+invest;
        let liq=tsLiquidation.value, board=tsBoard.value, vest=tsVesting.value, anti=tsAnti.value, pro=tsProRata.value, drag=tsDrag.value, notes=tsNotes.value;
        let signCo=tsSignCo.value||'Rep', signInv=tsSignInv.value||'Partner', date=tsDate.value||new Date().toISOString().slice(0,10);
        let html=`<div style="font-family:Georgia,serif;"><div style="text-align:center; border-bottom:2px solid #1a4b6e; padding-bottom:6px;"><h3>INVESTMENT TERM SHEET</h3><small>${date}</small></div>
        <div><strong>🔹 Parties & Capital</strong></div><div class="ts-line"><span class="ts-label">Company:</span><span>${escapeHtml(company)}</span></div>
        <div class="ts-line"><span class="ts-label">Founder:</span><span>${escapeHtml(founder)}</span></div><div class="ts-line"><span class="ts-label">Investor:</span><span>${escapeHtml(investor)}</span></div>
        <div class="ts-line"><span class="ts-label">Pre-money:</span><span>${formatUSD(preVal)}</span></div><div class="ts-line"><span class="ts-label">Investment:</span><span>${formatUSD(invest)}</span></div>
        <div class="ts-line"><span class="ts-label">Post-money:</span><span>${formatUSD(post)}</span></div><div class="ts-line"><span class="ts-label">Equity:</span><span>${eqVal.toFixed(2)}%</span></div>
        <div><strong>📜 Terms</strong></div><div class="ts-line"><span class="ts-label">Liquidation:</span><span>${escapeHtml(liq)}</span></div>
        <div class="ts-line"><span class="ts-label">Board Seats:</span><span>${board}</span></div><div class="ts-line"><span class="ts-label">Vesting:</span><span>${escapeHtml(vest)}</span></div>
        <div class="ts-line"><span class="ts-label">Anti-dilution:</span><span>${escapeHtml(anti)}</span></div><div class="ts-line"><span class="ts-label">Pro-rata:</span><span>${escapeHtml(pro)}</span></div>
        <div class="ts-line"><span class="ts-label">Drag/Tag:</span><span>${escapeHtml(drag)}</span></div>${notes?`<div class="ts-line"><span class="ts-label">Notes:</span><span>${escapeHtml(notes)}</span></div>`:''}
        <div style="display:flex; justify-content:space-between; margin-top:16px; border-top:1px solid #ccc; padding-top:12px;"><div><strong>${escapeHtml(company)}</strong><br>${escapeHtml(signCo)}<br>${date}</div><div><strong>${escapeHtml(investor)}</strong><br>${escapeHtml(signInv)}<br>${date}</div></div>
        <div style="font-size:0.65rem; text-align:center; margin-top:12px;">Non-binding summary</div></div>`;
        termPreviewDiv.innerHTML = html;
    }
    function bindTermEvents() { [tsCompany,tsFounder,tsInvestor,tsValuation,tsEquity,tsLiquidation,tsBoard,tsVesting,tsAnti,tsProRata,tsDrag,tsNotes,tsSignCo,tsSignInv,tsDate].forEach(f=>f.addEventListener('input', renderTermSheet)); }
    async function downloadTermPDF() { let el=termPreviewDiv; if(!el) return; let opt={margin:[0.4,0.4,0.4,0.4], filename:`TermSheet_${tsCompany.value.trim()}.pdf`, image:{type:'jpeg',quality:0.95}, html2canvas:{scale:2}, jsPDF:{unit:'in',format:'a4',orientation:'portrait'}}; try{ await html2pdf().set(opt).from(el).save(); showToast("PDF ready"); } catch(e){ alert("PDF error"); } }
    async function copyTermRich() { let html=termPreviewDiv.innerHTML, plain=`Term Sheet: ${tsCompany.value}`; try{ if(navigator.clipboard && window.ClipboardItem){ await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]); showToast("Copied rich"); } else{ await navigator.clipboard.writeText(plain); showToast("Copied as text"); } } catch(e){ showToast("Manual copy"); } }
    
    // ------------------- VALUATION MULTIPLIER -------------------
    const arrEl=document.getElementById('arr'), growthEl=document.getElementById('growth'), churnEl=document.getElementById('churn'), ebitdaEl=document.getElementById('ebitda');
    const industryEl=document.getElementById('industry'), geoEl=document.getElementById('geo'), stageEl=document.getElementById('stage');
    const lowSpan=document.getElementById('lowMultiple'), midSpan=document.getElementById('midMultiple'), highSpan=document.getElementById('highMultiple');
    const valuationEstimateSpan=document.getElementById('valuationEstimate'), multiCoreSpan=document.getElementById('multiCore');
    let valuationChart=null;
    function getIndustryMult(industry){ let map={'SaaS':7.0,'AI/ML':9.2,'Fintech':8.1,'Healthtech':6.8}; return map[industry]||6.5; }
    function getGeoFactor(geo){ let f={'North America':1.2,'Europe':1.0,'Asia-Pacific':1.1}; return f[geo]||1.0; }
    function getStageFactor(stage){ let s={'Seed':0.7,'Series A':1.0,'Series B':1.35,'Growth':1.7}; return s[stage]||1.0; }
    function computeMultipliers(){
        let arr=parseFloat(arrEl.value)||0, growth=parseFloat(growthEl.value)||0, churn=parseFloat(churnEl.value)||5, ebitda=parseFloat(ebitdaEl.value)||0;
        let industry=industryEl.value, geo=geoEl.value, stage=stageEl.value;
        let base=getIndustryMult(industry), geoAdj=getGeoFactor(geo), stageAdj=getStageFactor(stage);
        let growthAdj=Math.min(2.0,Math.max(0.7,1+(growth-50)/70)), churnAdj=Math.max(0.6,1-(churn-2)/15), ebitdaAdj=1+(ebitda-10)/60;
        if(ebitda<0) ebitdaAdj=0.7;
        let finalMultiple=base*geoAdj*stageAdj*growthAdj*churnAdj*ebitdaAdj;
        let low=finalMultiple*0.8, high=finalMultiple*1.28;
        low=Math.max(1.5,low); high=Math.min(24,high);
        let median=(low+high)/2;
        let lowVal=arr*low, highVal=arr*high;
        valuationEstimateSpan.innerText=`${formatUSD(lowVal)} - ${formatUSD(highVal)}`;
        lowSpan.innerText=low.toFixed(1)+'x'; midSpan.innerText=median.toFixed(1)+'x'; highSpan.innerText=high.toFixed(1)+'x';
        multiCoreSpan.innerText=`Revenue multiple: ${low.toFixed(1)}x - ${high.toFixed(1)}x`;
        if(valuationChart) valuationChart.destroy();
        let ctx=document.getElementById('valuationChart').getContext('2d');
        valuationChart=new Chart(ctx,{type:'bar',data:{labels:['Low','Median','High'],datasets:[{label:'Valuation ($M)',data:[lowVal/1e6,median*arr/1e6,highVal/1e6],backgroundColor:['#2c7da0','#1f8a4c','#f4a261']}]},options:{responsive:true,maintainAspectRatio:true,plugins:{tooltip:{callbacks:{label:(ctx)=>`$${ctx.raw.toFixed(1)}M`}}}}});
    }
    
    // ------------------- CHECKLIST with PROGRESS + RECOMMENDATIONS -------------------
    const checklistSections = [
        { name: "Legal", items: ["Incorporation & IP ownership", "Founder agreements", "Cap table clean", "Legal counsel engaged"] },
        { name: "Financial", items: ["Audited/Reviewed financials", "12-month runway projection", "Budget & unit economics", "Tax compliance"] },
        { name: "Product", items: ["MVP launched", "Product-market fit signals", "User retention >30%", "Roadmap defined"] },
        { name: "Team", items: ["Core leadership complete", "Advisors/board formed", "Equity plan ready", "Key hires in place"] },
        { name: "GTM Strategy", items: ["Sales playbook", "Marketing funnel", "Customer acquisition cost", "Channel partnerships"] },
        { name: "Metrics", items: ["ARR/MRR dashboard", "CAC/LTV ratio", "Gross margin >70%", "Cohort analysis ready"] },
        { name: "Pitch Deck", items: ["10-12 slide deck", "Problem/solution fit", "Market size slide", "Competitive analysis"] },
        { name: "Data Room", items: ["Financial models", "Legal documents", "Customer contracts", "IP registers"] }
    ];
    let checklistState = {};
    function loadState() {
        const saved = localStorage.getItem("investorChecklistV2");
        if(saved) { try{ const parsed=JSON.parse(saved); Object.assign(checklistState, parsed); }catch(e){} }
        for(let s of checklistSections){
            for(let item of s.items){
                if(checklistState[item] === undefined) checklistState[item] = false;
            }
        }
    }
    function saveState() { localStorage.setItem("investorChecklistV2", JSON.stringify(checklistState)); updateProgressAndRecommendations(); }
    function updateProgressAndRecommendations(){
        let total=0, completed=0;
        for(let s of checklistSections) for(let i of s.items) { total++; if(checklistState[i]) completed++; }
        let percent = total===0?0:Math.round((completed/total)*100);
        document.getElementById('completionPercent').innerText = percent+"%";
        document.getElementById('progressFill').style.width = percent+"%";
        document.getElementById('itemsCount').innerText = `${completed}/${total} tasks`;
        // Recommendations Engine
        let weakSections = [];
        for(let s of checklistSections){
            let sectionItems = s.items;
            let doneCount = sectionItems.filter(it=>checklistState[it]).length;
            let ratio = doneCount/sectionItems.length;
            if(ratio < 0.5 && sectionItems.length>0) weakSections.push(s.name);
        }
        let recHTML = `<i class="fas fa-lightbulb"></i> <strong>Recommendations</strong><br>`;
        if(completed === total) recHTML += `🏆 Excellent! You're fully investor-ready. Start outreach.`;
        else if(weakSections.length > 0) recHTML += `Focus on: <strong>${weakSections.slice(0,3).join(', ')}</strong>. Prioritize legal/financial before fundraising.`;
        else recHTML += `Good progress! Complete remaining items in Metrics & Data Room for better valuation.`;
        if(percent < 30) recHTML += `<br>⚠️ Critical: Build pitch deck, clean cap table, and prepare financial model.`;
        document.getElementById('recommendationsBox').innerHTML = recHTML;
    }
    function renderChecklist() {
        let container = document.getElementById('checklistContainer');
        let html = '';
        for(let section of checklistSections){
            html += `<div class="checklist-section"><div class="section-title"><span><i class="fas fa-folder-open"></i> ${section.name}</span><i class="fas fa-chevron-down"></i></div><div class="section-items">`;
            for(let item of section.items){
                let isChecked = checklistState[item] ? 'checked' : '';
                html += `<div class="check-item"><input type="checkbox" data-item="${escapeHtml(item)}" ${isChecked}> <label>${escapeHtml(item)}</label></div>`;
            }
            html += `</div></div>`;
        }
        container.innerHTML = html;
        document.querySelectorAll('.check-item input').forEach(cb => {
            cb.addEventListener('change', (e) => {
                let itemName = e.target.getAttribute('data-item');
                checklistState[itemName] = e.target.checked;
                saveState();
                updateProgressAndRecommendations();
                renderChecklist(); // re-render to keep binding fresh
            });
        });
        // collapse toggle
        document.querySelectorAll('.section-title').forEach(title => {
            title.style.cursor = 'pointer';
            title.addEventListener('click', (e) => {
                let nextDiv = title.nextElementSibling;
                if(nextDiv) nextDiv.style.display = nextDiv.style.display === 'none' ? 'block' : 'none';
            });
        });
        updateProgressAndRecommendations();
    }
    function exportChecklistTxt() {
        let content = "Investor Readiness Checklist\n\n";
        for(let s of checklistSections){
            content += `\n${s.name}:\n`;
            for(let item of s.items) content += `  ${checklistState[item] ? '[✓]' : '[ ]'} ${item}\n`;
        }
        content += `\nCompletion: ${document.getElementById('completionPercent').innerText}\n`;
        const blob = new Blob([content], {type: 'text/plain'});
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `readiness_checklist_${new Date().toISOString().slice(0,10)}.txt`; a.click(); URL.revokeObjectURL(a.href);
        showToast("Exported as TXT");
    }
    function showToast(msg) { let t=document.getElementById('toastMsg'); t.innerHTML=`✅ ${msg}`; t.style.opacity='1'; setTimeout(()=>t.style.opacity='0',2000); }
    
    // INIT ALL
    function init(){
        bindTermEvents(); renderTermSheet();
        document.getElementById('copyTermBtn').addEventListener('click', copyTermRich);
        document.getElementById('pdfTermBtn').addEventListener('click', downloadTermPDF);
        [arrEl, growthEl, churnEl, ebitdaEl, industryEl, geoEl, stageEl].forEach(el=>el.addEventListener('input', ()=>computeMultipliers()));
        document.getElementById('refreshValuationBtn').addEventListener('click', ()=>computeMultipliers());
        document.getElementById('resetValuationBtn').addEventListener('click', ()=>{ arrEl.value=5600000; growthEl.value=92; churnEl.value=2.2; ebitdaEl.value=18; industryEl.value='AI/ML'; geoEl.value='North America'; stageEl.value='Series B'; computeMultipliers(); });
        computeMultipliers();
        loadState(); renderChecklist();
        document.getElementById('saveChecklistBtn').addEventListener('click', ()=>{ saveState(); showToast("Progress saved"); });
        document.getElementById('exportChecklistBtn').addEventListener('click', exportChecklistTxt);
    }
    init();
