(()=>{
  const stages=['payment pending','payment made','ready for delivery','out for delivery','delivered'];
  const labels=['Order placed','Payment confirmed','Ready for delivery','Out for delivery','Delivered'];
  const actions=['Confirm payment','Mark ready for delivery','Mark out for delivery','Mark delivered'];
  const terminal=['order cancelled','order refunded'];
  function label(status){return ({'order cancelled':'Order cancelled','order refunded':'Order refunded'})[status]||labels[stages.indexOf(status)]||labels[0]}
  function next(status){const index=stages.indexOf(status);return index>=0&&index<stages.length-1?{status:stages[index+1],label:actions[index]}:null}
  function markup(status){
    if(terminal.includes(status))return `<div class="order-track-terminal ${status==='order refunded'?'refunded':'cancelled'}" role="status">${label(status)}</div>`;
    const current=Math.max(0,stages.indexOf(status));
    return `<ol class="order-track" aria-label="Order progress">${labels.map((name,index)=>`<li class="${index<current?'complete':index===current?'current':'upcoming'}" ${index===current?'aria-current="step"':''}><span class="track-dot">${index<current?'✓':index+1}</span><span class="track-label">${name}</span></li>`).join('')}</ol>`;
  }
  window.EuplexyOrderProgress={stages,terminal,label,next,markup};
})();
