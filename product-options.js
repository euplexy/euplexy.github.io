(()=>{
  const labels={shoe_size:'Shoe size',volume:'Bottle size',storage:'Storage',data:'Data bundle',custom:'Option'};
  const presets={
    shoe_size:Array.from({length:11},(_,i)=>'EU '+(36+i)),
    volume:['30 ml','50 ml','75 ml','80 ml','100 ml'],
    storage:['64 GB','128 GB','256 GB','512 GB','1 TB','2 TB'],
    data:['1 GB','2 GB','3 GB','5 GB','10 GB','15 GB','20 GB','50 GB'],
    custom:[]
  };
  const values=p=>Array.isArray(p?.optionValues)?p.optionValues:[];
  const clothingSizes=['XS','S','M','L','XL','XXL','3XL'];
  const presetFor=(type,category,sub='')=>type==='custom'&&category==='fashion'&&/clothing/i.test(sub)?clothingSizes:(presets[type]||[]);
  const displayValues=(type,available,category,sub)=>[...new Set([...presetFor(type,category,sub),...available])];
  const price=(p,option='')=>Number(p?.optionPrices?.[option]??p?.price??0);
  const valid=(p,option='')=>p?.optionType?values(p).includes(option):!option;
  window.EuplexyOptions={labels,presets,values,presetFor,displayValues,price,valid};
})();
