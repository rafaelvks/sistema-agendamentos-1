// Simple frontend to interact with the PHP API.
// Update apiBase if your API is hosted elsewhere.
const apiBase = 'http://localhost/api/index.php?path=';

const $ = id => document.getElementById(id);
const loginSection = $('loginSection');
const agendaSection = $('agendaSection');
const formSection = $('formSection');
let currentUser = null;
let editingId = null;

async function apiFetch(resource, options={}) {
  const url = apiBase + resource;
  const resp = await fetch(url, options);
  if (!resp.ok) {
    const err = await resp.json().catch(()=>({error:'Server error'}));
    throw err;
  }
  return resp.json();
}

document.getElementById('btnLogin').addEventListener('click', async ()=>{
  const login = $('loginUser').value.trim();
  const senha = $('loginPass').value.trim();
  $('loginMsg').textContent = '';
  try {
    const res = await fetch(apiBase + 'login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({login, senha})});
    if (!res.ok) { const e = await res.json(); $('loginMsg').textContent = e.error || 'Erro'; return; }
    currentUser = await res.json();
    loginSection.classList.add('hidden');
    agendaSection.classList.remove('hidden');
    loadAgenda(new Date().toISOString().slice(0,10));
    loadClientesServicos();
  } catch (e) { $('loginMsg').textContent = e.error || 'Erro de conexão'; }
});

$('btnLoad').addEventListener('click', ()=>{
  const d = $('filterDate').value || new Date().toISOString().slice(0,10);
  loadAgenda(d);
});

$('btnNew').addEventListener('click', ()=>{
  editingId = null;
  formSection.classList.remove('hidden');
  agendaSection.classList.add('hidden');
});

$('btnCancel').addEventListener('click', ()=>{
  formSection.classList.add('hidden');
  agendaSection.classList.remove('hidden');
});

$('btnSave').addEventListener('click', async ()=>{
  const cliente_id = parseInt($('selCliente').value);
  const servico_id = parseInt($('selServico').value);
  const data = $('inpData').value;
  const horario = $('inpHora').value;
  $('formMsg').textContent = '';
  try {
    const body = {cliente_id, servico_id, data, horario, usuario_id: currentUser.id};
    const res = await fetch(apiBase + 'agendamentos', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
    if (!res.ok) { const e = await res.json(); $('formMsg').textContent = e.error || 'Erro'; return; }
    const jr = await res.json();
    $('formMsg').textContent = 'Agendamento criado (id: '+jr.id+')';
    setTimeout(()=>{ formSection.classList.add('hidden'); agendaSection.classList.remove('hidden'); loadAgenda(data); }, 1000);
  } catch (e) { $('formMsg').textContent = e.error || 'Erro de conexão'; }
});

async function loadClientesServicos(){
  try {
    const clientes = await apiFetch('clientes');
    const servicos = await apiFetch('servicos');
    $('selCliente').innerHTML = clientes.map(c=>`<option value="${c.id_cliente}">${c.nome}</option>`).join('');
    $('selServico').innerHTML = servicos.map(s=>`<option value="${s.id_servico}">${s.nome} (${s.duracao_minutos}m)</option>`).join('');
  } catch(e){ console.error(e); }
}

async function loadAgenda(date){
  $('agendaList').innerHTML = 'Carregando...';
  try {
    const res = await apiFetch('agendamentos&date=' + date);
    if (!Array.isArray(res)) { $('agendaList').innerHTML = 'Nenhum agendamento.'; return; }
    if (res.length===0) { $('agendaList').innerHTML = '<i>Sem agendamentos nesta data.</i>'; return; }
    $('agendaList').innerHTML = res.map(a=>`<div class="item"><div><strong>${a.horario}</strong> — ${a.servico_nome} (Cliente: ${a.cliente_nome})</div><div><button data-id="${a.id_agendamento}" class="btnCancel">Cancelar</button></div></div>`).join('');
    document.querySelectorAll('.btnCancel').forEach(b=>b.addEventListener('click', async (ev)=>{
      const id = ev.target.dataset.id;
      if (!confirm('Confirmar cancelamento?')) return;
      await fetch(apiBase + 'agendamentos/' + id, {method:'DELETE'});
      loadAgenda(date);
    }));
  } catch(e){ $('agendaList').innerHTML = 'Erro ao carregar: ' + (e.error || ''); }
}

// initialize default date
$('filterDate').value = new Date().toISOString().slice(0,10);
