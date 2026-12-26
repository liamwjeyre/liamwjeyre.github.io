'use strict';
// Transparent monthly illustrative scenario. No tracking, personal data or network requests.
(function(root){
  function calculate(v){
    const gross=v.tasks*v.adoption/100*(v.before-v.after)/60;
    const capacity=gross-v.oversight;
    const capacityValue=capacity*v.hourly;
    const cashValue=Math.max(0,capacityValue)*v.cashShare/100;
    const netCash=cashValue-v.running;
    const payback=netCash>0?v.setup/netCash:null;
    return {gross,capacity,capacityValue,cashValue,netCash,payback};
  }
  if(typeof module==='object'&&module.exports){module.exports={calculate};return}
  const doc=root.document;
  const form=doc.getElementById('value-form');
  const entries={tasks:'tasks',adoption:'adoption-rate',before:'before-min',after:'after-min',oversight:'oversight',hourly:'hourly',cashShare:'cash-share',running:'running',setup:'setup'};
  const euro=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
  const number=new Intl.NumberFormat('en-IE',{maximumFractionDigits:1});
  function display(id,value,negative=false){
    const el=doc.getElementById(id);el.textContent=value;el.dataset.negative=String(negative);
  }
  function update(){
    if(!form.checkValidity()){doc.getElementById('calc-error').hidden=false;return}
    const v=Object.fromEntries(Object.entries(entries).map(([k,id])=>[k,doc.getElementById(id).valueAsNumber]));
    if(Object.values(v).some(x=>!Number.isFinite(x))){doc.getElementById('calc-error').hidden=false;return}
    doc.getElementById('calc-error').hidden=true;
    const c=calculate(v);
    display('capacity',number.format(c.capacity)+' h',c.capacity<0);
    display('capacity-value',euro.format(c.capacityValue),c.capacityValue<0);
    display('cash-value',euro.format(c.cashValue));
    display('net-cash',euro.format(c.netCash),c.netCash<0);
    display('payback',c.payback===null?'Not recovered':number.format(c.payback)+' months');
    doc.getElementById('interpretation').textContent=c.capacity<=0
      ? 'This scenario does not release net capacity. Reassess the workflow, adoption and oversight effort before expanding.'
      : v.cashShare===0
        ? 'This scenario releases capacity but generates no assumed cash benefit. An operating decision is needed on how to redeploy released time.'
        : c.netCash<=0
          ? 'Illustrative cash conversion does not cover ongoing costs at these assumptions. Review the commercial case; cash benefits require Finance confirmation.'
          : 'This scenario has a positive illustrative monthly cash contribution, contingent on Finance validating the selected cash-convertible share. It is not a forecast or realised saving.';
  }
  if(form){
    form.addEventListener('submit',e=>{e.preventDefault();update()});
    form.addEventListener('input',update);
    form.addEventListener('reset',()=>setTimeout(update,0));
    doc.getElementById('print-playbook')?.addEventListener('click',()=>root.print());
    update();
  }
})(typeof window==='undefined'?{}:window);
