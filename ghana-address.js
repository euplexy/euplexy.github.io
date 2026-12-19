(()=>{
  let placesPromise,activeField,activeIndex=-1,choices=[];
  // Frequently used neighbourhood names supplement the GeoNames locality export.
  const neighbourhoods={
    'Greater Accra':['Madina','Osu','Cantonments','Labone','East Legon','West Legon','North Legon','Dzorwulu','Roman Ridge','North Ridge','Airport Residential','Spintex','Adabraka','Kokomlemle','Nima','Kaneshie','Achimota','Haatso','Adenta','Tse Addo','Asylum Down','Accra New Town','Accra','Tema','Tema New Town','Tema West','Sakumono','Lashibi','Klagon','Baatsona','Teshie','Nungua','Ashaiman','Adjei Kojo','Kpone','Dawhenya','Prampram','Afienya','Michel Camp','East Legon Hills','Oyarifa','Pantang','Ashaley Botwe','Adjiringanor','School Junction','Agbogba','Atomic Junction','Kwabenya','Dome','Taifa','Pokuase','Amasaman','Dansoman','Weija','Mallam','Gbawe','Lapaz','Abeka','Abelemkpe','Tesano','Shiashie','Airport Hills','Kokompe','Ablekuma','Sowutuom','McCarthy Hill','Odorkor','Darkuman',...Array.from({length:25},(_,i)=>'Tema Community '+(i+1))],
    'Ashanti':['Adum','Ahodwo','Asokwa','Manhyia','Suame','Bantama','Amakom','Asafo','Atonsu','New Tafo','Kotei','Kwadaso Estate','Ayigya','Kentinkrono','Gyenyase','Daban New Site','Kumasi','Asokore Mampong','Santasi','Patasi','Atasomanso','KNUST','Ayeduase','Boadi','Oduom','Ejisu','Asafo Market','Kejetia','Abuakwa','Tanoso','Tafo','Atonsu Agogo','Sokoban','Krofrom','Bomso','Asenua','Abrepo','Asokwa Industrial Area'],
    'Central':['Kasoa','Opeikuma','Millennium City','Buduburam','Cape Coast','Pedu','Abura','UCC','Elmina','Winneba'],
    'Eastern':['Koforidua','Adweso','Suhum','Aburi','Akosombo','Nsawam','Adukrom'],
    'Northern':['Tamale','Sagnarigu','Lamashegu','Kalpohin','Vittin','Gumani'],
    'Western':['Takoradi','Sekondi','Anaji','Effiakuma','Kwesimintsim','Beach Road','Tarkwa'],
    'Volta':['Ho','Hohoe','Denu','Aflao','Sogakope','Keta']
  };
  const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  function load(){
    if(!placesPromise)placesPromise=fetch(new URL('ghana-places.json',document.baseURI))
      .then(response=>{if(!response.ok)throw new Error('Location list unavailable');return response.json()})
      .then(places=>{
        const lookup=new Map(places.map(p=>[p.region+'|'+normalize(p.name),p]));
        for(const [region,names] of Object.entries(neighbourhoods))for(const name of names){
          const existing=lookup.get(region+'|'+normalize(name));
          if(existing)existing.preferred=true;
          else places.push({name,region,ascii:name,aliases:[],population:0,preferred:true});
        }
        return places.map(place=>{
        const name=normalize(place.name),region=normalize(place.region);
        return {place,name,full:name+' '+region+' ghana',alternatives:[normalize(place.ascii),...(place.aliases||[]).map(normalize)]};
        });
      })
      .catch(error=>{placesPromise=null;throw error});
    return placesPromise;
  }
  function listbox(field){
    const wrapper=field.closest('.address-field-wrap');
    let box=wrapper.querySelector('.address-suggestions');
    if(box)return box;
    box=document.createElement('div');box.id='ghana-address-options';box.className='address-suggestions';box.hidden=true;
    wrapper.append(box);
    field.setAttribute('role','combobox');field.setAttribute('aria-autocomplete','list');
    field.setAttribute('aria-controls','ghana-address-listbox');field.setAttribute('aria-expanded','false');
    return box;
  }
  function hide(field){
    if(!field)return;
    const box=field.closest('.address-field-wrap')?.querySelector('.address-suggestions');if(box)box.hidden=true;
    field.setAttribute('aria-expanded','false');field.removeAttribute('aria-activedescendant');
    activeIndex=-1;choices=[];
  }
  function choose(field,place){
    field.value=place.name+', '+place.region+', Ghana';
    const region=field.closest('form')?.elements.namedItem('region');
    if(region&&Array.from(region.options).some(option=>option.value===place.region)){
      region.value=place.region;region.dispatchEvent(new Event('change',{bubbles:true}));
    }
    hide(field);field.focus();
  }
  function highlight(field,index){
    const box=listbox(field),buttons=Array.from(box.querySelectorAll('[role=option]'));
    if(!buttons.length)return;
    activeIndex=(index+buttons.length)%buttons.length;
    buttons.forEach((button,i)=>button.setAttribute('aria-selected',String(i===activeIndex)));
    field.setAttribute('aria-activedescendant',buttons[activeIndex].id);
    buttons[activeIndex].scrollIntoView({block:'nearest'});
  }
  async function suggest(field){
    activeField=field;const box=listbox(field),query=normalize(field.value);
    hide(field);if(query.length<2||query==='ghana')return;
    try{
      const places=await load();
      if(activeField!==field||!field.isConnected||document.activeElement!==field||normalize(field.value)!==query)return;
      const ranked=[],region=field.form.elements.region.value;
      const compact=normalize(field.value).replace(/^(tema )?(comm?|community) *(?=\d)/,'tema community ').replace(/ /g,'');
      const terms=query.split(' ').filter(t=>t!=='ghana'),core=terms.join(' ');
      for(const {place,name,full,alternatives} of places){
        const local=name.replace(/ /g,'');
        const rank=name===core||local===compact?0:name.startsWith(core)||local.startsWith(compact)?1:alternatives.some(x=>x.startsWith(core))?2:
          terms.every(t=>full.includes(t))?3:alternatives.some(x=>x.includes(core))?4:99;
        if(rank<99)ranked.push({place,rank});
      }
      ranked.sort((a,b)=>a.rank-b.rank||Number(b.place.region===region)-Number(a.place.region===region)||Number(!!b.place.preferred)-Number(!!a.place.preferred)||b.place.population-a.place.population||a.place.name.localeCompare(b.place.name));
      choices=ranked.slice(0,14).map(x=>x.place);box.replaceChildren();
      const list=document.createElement('div');list.id='ghana-address-listbox';list.setAttribute('role','listbox');list.setAttribute('aria-label','Ghana locations');
      choices.forEach((place,index)=>{
        const button=document.createElement('button');button.type='button';button.id='ghana-place-'+index;
        button.setAttribute('role','option');button.setAttribute('aria-selected','false');button.tabIndex=-1;
        button.textContent=place.name+', '+place.region+', Ghana';
        button.addEventListener('pointerdown',event=>event.preventDefault());
        button.onclick=()=>choose(field,place);list.append(button);
      });
      if(!choices.length)return;
      const credit=document.createElement('div');credit.className='address-credit';
      const source=document.createElement('a');source.href='https://www.geonames.org/';source.textContent='GeoNames';
      const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by/4.0/';license.textContent='CC BY 4.0';
      for(const link of [source,license]){link.target='_blank';link.rel='noopener noreferrer';link.tabIndex=-1;
        link.addEventListener('pointerdown',event=>event.preventDefault())}
      credit.append('Localities adapted from ',source,' · ',license);
      box.append(list,credit);box.hidden=false;field.setAttribute('aria-expanded','true');
    }catch{hide(field)} // Free-text entry remains available if the list cannot load.
  }
  const isAddress=field=>field?.matches?.('#checkout-form input[name="address"]');
  document.addEventListener('focusin',event=>{if(isAddress(event.target)){activeField=event.target;listbox(event.target);if(event.target.value)suggest(event.target)}});
  document.addEventListener('input',event=>{if(isAddress(event.target))suggest(event.target)});
  document.addEventListener('focusout',event=>{if(isAddress(event.target)){hide(event.target);activeField=null}});
  document.addEventListener('keydown',event=>{
    const field=event.target;if(!isAddress(field)||field.getAttribute('aria-expanded')!=='true')return;
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();highlight(field,activeIndex<0?(event.key==='ArrowDown'?0:choices.length-1):activeIndex+(event.key==='ArrowDown'?1:-1));
    }else if(event.key==='Enter'&&activeIndex>=0&&choices[activeIndex]){
      event.preventDefault();choose(field,choices[activeIndex]);
    }else if(event.key==='Escape'){event.preventDefault();hide(field)}
  });
})();
