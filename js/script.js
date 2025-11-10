const brl = n => n.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
const el = id => document.getElementById(id);
const steps = [1,2,3,4,5];
let nomeCliente = '';
let modelo = null;

function setProgress(s){
  steps.forEach(i=>{
    document.getElementById(`step-${i}`).classList.toggle('active', i===s);
    document.getElementById(`prog-${i}`).classList.toggle('bg-neutral-800', i<=s);
    document.getElementById(`prog-${i}`).classList.toggle('text-neutral-200', i<=s);
  });
  el('bar').style.width = `${(s/steps.length)*100}%`;
}

function nextStep(s){
  if(s===1){
    nomeCliente = el('nome').value.trim();
    if(!nomeCliente){ alert('Digite seu nome para continuar.'); return; }
  }
  if(s===2){
    const sel = document.querySelector('input[name="modelo"]:checked');
    if(!sel){ alert('Escolha o modelo.'); return; }
    modelo = sel.value; // 'manual' | 'automatica'
  }
  if(s===3){ /* validations handled per field */ }
  if(s===4){ /* handled on calcular */ }
  setProgress(s+1);
  if(s+1===3){ renderPortas(); }
  if(s+1===4){
    // toggle blocks by modelo
    document.getElementById('autoBlock').classList.toggle('hidden', modelo!=='automatica');
    document.getElementById('manBlock').classList.toggle('hidden', modelo!=='manual');
  }
  if(s+1===5){ /* show totals after calcular */ }
}

function prevStep(s){ setProgress(s-1); }

function renderPortas(){
  const n = Math.max(1, Math.min(5, parseInt(el('qtdPortas').value||'1')));
  el('qtdPortas').value = n;
  const cont = el('portasContainer');
  cont.innerHTML = '';
  const addW = modelo==='automatica' ? 0.10 : 0.05; // +10cm or +5cm (meters)
  const addH = modelo==='automatica' ? 0.60 : 0.30; // +60cm or +30cm (meters)
  for(let i=0;i<n;i++){
    const c = document.createElement('div');
    c.className = 'border border-neutral-800 rounded-2xl p-4 bg-neutral-900/40';
    c.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <div class="font-bold">Porta ${i+1}</div>
        <div class="text-xs text-neutral-400">${modelo==='automatica'?'Automática':'Manual'}</div>
      </div>
      <div class="grid md:grid-cols-4 gap-3">
        <div>
          <label class="text-sm">Largura (m)</label>
          <input type="number" step="0.01" min="0.5" value="2.50" class="w-full px-3 py-2 rounded bg-neutral-900 border border-neutral-800 portaL" />
          <p class="text-xs text-neutral-400 mt-1">c/ folga automática: +${addW*100|0} cm</p>
        </div>
        <div>
          <label class="text-sm">Altura (m)</label>
          <input type="number" step="0.01" min="1.5" value="2.50" class="w-full px-3 py-2 rounded bg-neutral-900 border border-neutral-800 portaA" />
          <p class="text-xs text-neutral-400 mt-1">c/ rolo automático: +${addH*100|0} cm</p>
        </div>
        <div>
          <label class="text-sm">Quantidade</label>
          <input type="number" min="1" value="1" class="w-full px-3 py-2 rounded bg-neutral-900 border border-neutral-800 portaQ" />
        </div>
        <div class="self-end">
          <button type="button" class="w-full px-3 py-2 rounded bg-neutral-800 border border-neutral-700 text-sm" onclick="previewDerivados(this)">Ver medidas derivadas</button>
        </div>
      </div>
      <div class="text-xs text-neutral-300 mt-2 hidden derivados"></div>
    `;
    cont.appendChild(c);
  }
}

function previewDerivados(btn){
  const wrap = btn.closest('div.border');
  const L = parseFloat(wrap.querySelector('.portaL').value||'0');
  const A = parseFloat(wrap.querySelector('.portaA').value||'0');
  const addW = modelo==='automatica' ? 0.10 : 0.05;
  const addH = modelo==='automatica' ? 0.60 : 0.30;
  const Lf = L + addW;
  const Ar = A + addH;
  const d = wrap.querySelector('.derivados');
  d.innerHTML = `Largura c/ folga: <b>${Lf.toFixed(2)} m</b> • Altura c/ rolo: <b>${Ar.toFixed(2)} m</b>`;
  d.classList.remove('hidden');
}

function calcular(){
  const portasEls = Array.from(document.querySelectorAll('#portasContainer > div.border'));
  if(portasEls.length===0){ alert('Adicione ao menos 1 porta.'); return; }

  const cidade = el('cidade').value;
  const retiradaQtd = Math.max(0, parseInt(el('retiradaQtd').value||'0'));
  const desloc = cidade==='metropolitana'?200: cidade==='serrana'?500: cidade==='sul'?700:1000;

  const preco = {
    // automática
    chapaFechada: 135.00,
    chapaTrans: 198.50,
    tubo4: 85.50,
    tubo5: 97.50,
    tubo6: 223.50,
    soleira: 63.00,
    pinturaPB: 120.00,
    pinturaCor: 150.00,
    kit_fitam: 3.90,
    kit_borra: 3.90,
    kit_travaPar: 5.70,
    sensor: 1200.00,
    portinhola: 1500.00,
    alcapao: 800.00,
    caixaMotor: 800.00,
    caixaConjunto: 1800.00,
    mobgate: 1200.00,
    inst_ate6: 1500.00,
    inst_acima6: 2250.00,
    retirada: 150.00,
    // manual
    man_chapa: 120.00,
    man_tubo: 22.00,
    man_emposta: 33.00,
    man_mola: 216.00,
    man_perfU: 22.00,
    man_barra: 15.00,
    man_fitaLat: 15.00,
    man_rebite: 5.00,
    man_travaPar: 130.00,
    man_inst: 1000.00,
  };

  const motorTabelas = [
    {max:250, AC: {nome:'AC300', preco:1132.50}, DC:{nome:'DC300', preco:1830.00}},
    {max:550, AC: {nome:'AC600', preco:1453.50}, DC:{nome:'DC500', preco:2400.00}},
    {max:750, AC: {nome:'AC800', preco:2113.50}, DC:{nome:'DC800', preco:3480.00}},
    {max:950, AC: {nome:'AC1000', preco:2775.00}},
    {max:999999, AC: {nome:'AC1500', preco:5272.50}},
  ];

  const chapaTipo = document.querySelector('input[name="chapa"]:checked')?.value || 'fechada';
  const pinturaOpt = document.getElementById('pinturaOpt')?.checked || false;
  const pinturaTipo = document.querySelector('input[name="pinturaTipo"]:checked')?.value || 'pb';
  const optChecks = {};
  document.querySelectorAll('#step-4 [data-opt]')?.forEach(ch=> optChecks[ch.dataset.opt] = ch.checked );

  let itens = [];
  let subtotal = 0;
  let resumoPortas = [];

  portasEls.forEach((wrap, idx)=>{
    const L = parseFloat(wrap.querySelector('.portaL').value||'0');
    const A = parseFloat(wrap.querySelector('.portaA').value||'0');
    const Q = Math.max(1, parseInt(wrap.querySelector('.portaQ').value||'1'));
    const addW = modelo==='automatica' ? 0.10 : 0.05;
    const addH = modelo==='automatica' ? 0.60 : 0.30;
    const Lf = L + addW;
    const Ar = A + addH;
    const area = (Lf * Ar);

    let custoPorta = 0;
    let linhas = [];

    if(modelo==='automatica'){
      const precoChapa = (chapaTipo==='fechada'?preco.chapaFechada:preco.chapaTrans) * area * Q;
      custoPorta += precoChapa; linhas.push({desc:`Chapa GL 1,20mm (${chapaTipo}) • área ${area.toFixed(2)} m² × ${Q}`, val:precoChapa});

      const peso = (A * L * 12) * 2 * Q;

      let faixa = motorTabelas.find(f=> peso<=f.max);
      if(!faixa) faixa = motorTabelas[motorTabelas.length-1];
      if(faixa.AC){ custoPorta += faixa.AC.preco * Q; linhas.push({desc:`Motor ${faixa.AC.nome} × ${Q}`, val:faixa.AC.preco*Q}); }
      const upsellDC = faixa.DC ? ` | Alternativa DC: ${faixa.DC.nome} (${brl(faixa.DC.preco)} cada)` : '';

      let tuboPrecoM = peso<=550?preco.tubo4: peso<=750?preco.tubo5:preco.tubo6;
      const compTubo = Lf; const valTubo = compTubo * tuboPrecoM * Q;
      custoPorta += valTubo; linhas.push({desc:`Tubo (Ø conforme peso) ${compTubo.toFixed(2)} m × ${Q}`, val:valTubo});

      const valSoleira = Lf * preco.soleira * Q; custoPorta += valSoleira; linhas.push({desc:`Soleira reforçada ${Lf.toFixed(2)} m × ${Q}`, val:valSoleira});

      if(pinturaOpt){ const pRate = (pinturaTipo==='pb'?preco.pinturaPB:preco.pinturaCor); const perimetro = (Ar + Lf); const v = perimetro * pRate * Q; custoPorta += v; linhas.push({desc:`Pintura eletrostática (${pinturaTipo==='pb'?'PB/Cinza':'Cor especial'}) • (A+L)=${perimetro.toFixed(2)} × ${Q}`, val:v}); }

      const fitasQtd = Math.ceil(Ar * 4) * Q; const vFitas = fitasQtd * preco.kit_fitam; custoPorta += vFitas; linhas.push({desc:`Fitas lubrificantes × ${fitasQtd}`, val:vFitas});
      const borraQtd = Math.ceil(Lf) * Q; const vBorra = borraQtd * preco.kit_borra; custoPorta += vBorra; linhas.push({desc:`Borracha de vedação × ${borraQtd}`, val:vBorra});
      const travasQtd = Math.ceil((Ar / 0.08 / 2)) * Q; const vTrava = travasQtd * preco.kit_travaPar; custoPorta += vTrava; linhas.push({desc:`Trava lâmina (par) × ${travasQtd}`, val:vTrava});

      if(optChecks.sensor){ custoPorta += preco.sensor * Q; linhas.push({desc:`Sensor Anti-Esmagamento × ${Q}`, val:preco.sensor*Q}); }
      if(optChecks.portinhola){ custoPorta += preco.portinhola * Q; linhas.push({desc:`Portinhola × ${Q}`, val:preco.portinhola*Q}); }
      if(optChecks.alcapao){ custoPorta += preco.alcapao * Q; linhas.push({desc:`Alçapão Emergencial × ${Q}`, val:preco.alcapao*Q}); }
      if(optChecks.caixaMotor){ custoPorta += preco.caixaMotor * Q; linhas.push({desc:`Caixa Blindada Titanium (Motor) × ${Q}`, val:preco.caixaMotor*Q}); }
      if(optChecks.caixaConjunto){ custoPorta += preco.caixaConjunto * Q; linhas.push({desc:`Caixa Blindada Titanium (Motor+Eixo) × ${Q}`, val:preco.caixaConjunto*Q}); }
      if(optChecks.mobgate){ custoPorta += preco.mobgate * Q; linhas.push({desc:`Central Inteligente MobGate × ${Q}`, val:preco.mobgate*Q}); }

      const maiorDim = Math.max(L, A);
      const vInst = (maiorDim<=6?preco.inst_ate6:preco.inst_acima6) * Q; custoPorta += vInst; linhas.push({desc:`Instalação (${maiorDim<=6?'até 6m':'acima de 6m'}) × ${Q}`, val:vInst});

      subtotal += custoPorta;
      resumoPortas.push({titulo:`Porta ${idx+1} • Automática${upsellDC}`, linhas, total:custoPorta});
    } else {
      const Lf2 = L + 0.05; const Ar2 = A + 0.30; const area2 = (Lf2 * Ar2);
      const vChapa = area2 * preco.man_chapa * Q; subtotal += vChapa; let linhasM=[{desc:`Chapa 20 GL (0,95mm) • área ${area2.toFixed(2)} m² × ${Q}`, val:vChapa}];
      const vTubo = Lf2 * preco.man_tubo * Q; subtotal += vTubo; linhasM.push({desc:`Tubo redondo 31,75×2 • ${Lf2.toFixed(2)} m × ${Q}`, val:vTubo});
      const vEmp = Lf2 * preco.man_emposta * Q; subtotal += vEmp; linhasM.push({desc:`Perfil dobrado (emposta) • ${Lf2.toFixed(2)} m × ${Q}`, val:vEmp});
      const molas = (Lf2<=2.8 && Ar2<=3.0) ? 2*Q : 3*Q; const vMola = molas * preco.man_mola; subtotal += vMola; linhasM.push({desc:`Mola Alto Torque • ${molas} un`, val:vMola});
      const vPU = (Ar2*2) * preco.man_perfU * Q; subtotal += vPU; linhasM.push({desc:`Perfil U 32×25 • ${(Ar2*2).toFixed(2)} m × ${Q}`, val:vPU});
      const vBarra = preco.man_barra * Q; subtotal += vBarra; linhasM.push({desc:`Barra chata • ${Q} un`, val:vBarra});
      const vFita = (Ar2*2) * preco.man_fitaLat * Q; subtotal += vFita; linhasM.push({desc:`Fita de aço lateral • ${(Ar2*2).toFixed(2)} m × ${Q}`, val:vFita});
      const vRebite = preco.man_rebite * Q; subtotal += vRebite; linhasM.push({desc:`Rebite zincado • ${Q} un`, val:vRebite});
      const vTravas = preco.man_travaPar * Q; subtotal += vTravas; linhasM.push({desc:`Par de travas laterais • ${Q} par`, val:vTravas});
      const vInstM = preco.man_inst * Q; subtotal += vInstM; linhasM.push({desc:`Instalação + montagem manual × ${Q}`, val:vInstM});
      resumoPortas.push({titulo:`Porta ${idx+1} • Manual`, linhas:linhasM, total: linhasM.reduce((a,b)=>a+b.val,0)});
    }
  });

  const vDesloc = desloc; subtotal += vDesloc; itens.push({desc:`Deslocamento/Alimentação (cidade)`, val:vDesloc});
  const vRetirada = retiradaQtd * preco.retirada; subtotal += vRetirada; if(retiradaQtd>0) itens.push({desc:`Retirada de porta usada × ${retiradaQtd}`, val:vRetirada});

  const nf = subtotal * 0.08;
  const totalAvista = subtotal + nf;
  const totalParcelado = totalAvista * 1.10;

  const prazos = (modelo==='automatica' && (document.getElementById('pinturaOpt')?.checked)) ? '10–15 dias (com pintura)' : '7–10 dias (sem pintura)';

  const wrap = el('resumo');
  wrap.innerHTML = '';
  const hello = document.createElement('div');
  hello.className = 'text-sm text-neutral-300';
  hello.innerHTML = `<b>${nomeCliente}</b>, segue abaixo o detalhamento do seu orçamento ${modelo==='automatica'?'de Porta Automática':'de Porta Manual'}:`;
  wrap.appendChild(hello);

  resumoPortas.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'border border-neutral-800 rounded-2xl p-4 bg-neutral-900/40';
    let linhasHTML = p.linhas.map(l=>`<div class='flex justify-between text-sm'><span>${l.desc}</span><span class='font-semibold'>${brl(l.val)}</span></div>`).join('');
    card.innerHTML = `
      <div class='font-bold mb-2'>${p.titulo}</div>
      <div class='space-y-1'>${linhasHTML}</div>
      <div class='mt-2 pt-2 border-t border-neutral-800 flex justify-between font-bold'><span>Subtotal da porta</span><span>${brl(p.total)}</span></div>
    `;
    wrap.appendChild(card);
  });

  if(itens.length){
    const extras = document.createElement('div');
    extras.className = 'border border-neutral-800 rounded-2xl p-4 bg-neutral-900/40';
    extras.innerHTML = `<div class='font-bold mb-2'>Itens adicionais</div>` +
      itens.map(i=>`<div class='flex justify-between text-sm'><span>${i.desc}</span><span class='font-semibold'>${brl(i.val)}</span></div>`).join('');
    wrap.appendChild(extras);
  }

  const totais = document.createElement('div');
  totais.className = 'border border-neutral-800 rounded-2xl p-4 bg-neutral-900/40';
  totais.innerHTML = `
    <div class='flex justify-between text-sm'><span>Subtotal</span><span class='font-semibold'>${brl(subtotal)}</span></div>
    <div class='flex justify-between text-sm'><span>Nota Fiscal (8%)</span><span class='font-semibold'>${brl(nf)}</span></div>
    <div class='mt-2 pt-2 border-t border-neutral-800 flex justify-between text-lg font-extrabold'><span>Total à vista</span><span>${brl(totalAvista)}</span></div>
    <div class='flex justify-between text-sm mt-1'><span>Total parcelado (10×)</span><span class='font-semibold'>${brl(totalParcelado)}</span></div>
    <div class='text-xs text-neutral-400 mt-2'>Prazos de entrega: ${prazos}.</div>
    <div class='text-xs text-neutral-400 mt-1'>Diferenciais: Aço GL Galvalume, Motor Titanium Force, Chapa 18 (automática), segurança avançada e garantia.</div>
  `;
  wrap.appendChild(totais);

  const msg = encodeURIComponent(`${nomeCliente}, segue seu orçamento Rainha do Aço:
Modelo: ${modelo==='automatica'?'Automática':'Manual'}
Subtotal: ${brl(subtotal)}
NF (8%): ${brl(nf)}
Total à vista: ${brl(totalAvista)}
Total parcelado (10x): ${brl(totalParcelado)}
Prazos: ${prazos}`);
  document.getElementById('btnZap').href = `https://wa.me/5527997818436?text=${msg}`;

  setProgress(5);
}
