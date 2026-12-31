(() => {
  "use strict";
  const PHONE = "6282211266154"; // Nomor WhatsApp resmi JR Donuts, format internasional tanpa tanda +
  const products = window.JR_PRODUCTS || [];
  const toppings = window.JR_TOPPINGS || [];
  const sauces = window.JR_SAUCES || [];
  const $ = (selector, root=document) => root.querySelector(selector);
  const rupiah = value => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value).replace(/\s/g,"");
  const state = { size:6, items:[], selectedExtra:null, isBoxEditing:false, search:"", sort:"featured", category:"all" };
  const dialog = $("#checkoutDialog");
  let toastTimer;

  function toast(message){
    const node=$("#toast"); node.textContent=message; node.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.classList.remove("show"),2300);
  }
  function safeText(value){ return String(value ?? "").replace(/[&<>"']/g, ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])); }
  function donutMarkup(product, small=false){
    const alt=safeText(product.imageAlt || product.name);
    const src=safeText(product.image || product.imageFallback || "assets/hero/jr-donuts-editorial-preview.webp");
    const fallback=safeText(product.imageFallback || "assets/hero/jr-donuts-editorial-preview.webp");
    return `<img class="donut-photo${small?" is-small":""}" src="${src}" alt="${alt}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}'">`;
  }
  function toneStyle(tone){
    const palette={
      chocolate:["#a66d4c","#5c3529","#321d18","#f4d8a6"],strawberry:["#f7b4a5","#d97868","#a54b48","#fff1d4"],
      matcha:["#c6ce9c","#879568","#586346","#f4e8c5"],vanilla:["#fff0c9","#d8b982","#b48b56","#a66d4c"],
      blueberry:["#c2b8d9","#8174a8","#51486e","#fff0c8"],caramel:["#f1c98c","#c58a4d","#88572f","#fff0c8"],
      oreo:["#8d6a58","#49342e","#211b19","#eee0cf"],redvelvet:["#d58b77","#a84e43","#71342e","#f3d8bc"]
    }[tone] || ["#f1d6ad","#c18a56","#805332","#fff"];
    return `--d-light:${palette[0]};--d-main:${palette[1]};--d-dark:${palette[2]};--sprinkle:${palette[3]}`;
  }
  function renderProducts(){
    const grid=$("#productGrid");
    let list=products.filter(p=>(state.category==="all"||p.category===state.category) && (p.name+" "+p.category+" "+p.desc).toLowerCase().includes(state.search));
    if(state.sort==="low") list.sort((a,b)=>a.price-b.price);
    else if(state.sort==="high") list.sort((a,b)=>b.price-a.price);
    else list.sort((a,b)=>a.featured-b.featured);
    grid.innerHTML=list.length ? list.map(p=>`
      <article class="product-card" data-tone="${p.tone}" data-id="${p.id}" draggable="true" tabindex="0" role="button" aria-label="Tambah ${safeText(p.name)} ke box">
        <div class="product-visual">${donutMarkup(p)}<span class="product-index">0${p.featured}</span></div>
        <div class="product-info"><span class="product-category">${safeText(p.category)}</span><h3>${safeText(p.name)}</h3><p>${safeText(p.desc)}</p>
          <div class="product-foot"><span class="product-price">${rupiah(p.price)}</span><button class="add-product" type="button" aria-label="Tambah ${safeText(p.name)} ke box">Add to box <span>＋</span></button></div>
        </div>
      </article>`).join("") : `<div class="empty-state">Rasa yang kamu cari belum tersedia.</div>`;
  }
  function renderExtras(){
    $("#toppingGrid").innerHTML=toppings.map(t=>`
      <button type="button" class="extra-option" data-extra-type="topping" data-id="${t.id}" draggable="true">
        <span class="extra-emoji">${t.emoji}</span><span><b>${t.name}</b><small>+${rupiah(t.price)}</small></span>
      </button>`).join("");
    $("#sauceOptions").innerHTML=sauces.map(s=>`
      <button type="button" class="sauce-option ${s.id==="none"?"selected":""}" data-extra-type="sauce" data-id="${s.id}">${s.emoji} ${s.name}${s.price?` +${rupiah(s.price)}`:""}</button>`).join("");
  }
  function getItemExtra(item){
    const toppingTotal=item.toppings.reduce((sum,id)=>sum+(toppings.find(t=>t.id===id)?.price||0),0);
    const sauce=sauces.find(s=>s.id===item.sauce);
    return toppingTotal+(sauce?.price||0);
  }
  function getTotals(){
    const donutsTotal=state.items.reduce((sum,item)=>sum+item.price,0);
    const extrasTotal=state.items.reduce((sum,item)=>sum+getItemExtra(item),0);
    return {donutsTotal,extrasTotal,total:donutsTotal+extrasTotal};
  }
  function renderBox(){
    const grid=$("#boxGrid"), complete=state.items.length===state.size;
    const showClosedBox=complete&&!state.isBoxEditing;
    $("#boxProgress").textContent=`${state.items.length} / ${state.size} SELECTED`;
    $("#boxHint").textContent=showClosedBox?"Your custom box is ready to be wrapped.":state.isBoxEditing?"Edit your donuts, toppings, or sauces, then finish editing.":"Tap a donut from the menu to fill an empty spot.";
    $("#closedBox").hidden=!showClosedBox;
    grid.hidden=showClosedBox;
    $("#editBoxBtn").hidden=!complete;
    $("#editBoxBtn").textContent=state.isBoxEditing?"Finish editing":"Edit box";
    grid.className=`box-grid size-${state.size}`;
    grid.innerHTML=Array.from({length:state.size},(_,index)=>{
      const item=state.items[index];
      if(!item) return `<button class="box-slot" type="button" data-slot="${index}" aria-label="Slot kosong ${index+1}"></button>`;
      const count=item.toppings.length+(item.sauce!=="none"?1:0);
      const extrasLabel=[...item.toppings.map(id=>toppings.find(t=>t.id===id)?.emoji||""),item.sauce!=="none"?(sauces.find(s=>s.id===item.sauce)?.emoji||""):""].join("");
      return `<button class="box-slot filled" type="button" data-slot="${index}" aria-label="Edit ${safeText(item.name)} pada slot ${index+1}">
        ${donutMarkup(item)}<span class="slot-edit">✎</span>${count?`<span class="slot-extra">${extrasLabel}</span>`:""}
      </button>`;
    }).join("");
    const totals=getTotals();
    $("#donutSubtotal").textContent=rupiah(totals.donutsTotal);
    $("#extrasSubtotal").textContent=rupiah(totals.extrasTotal);
    $("#grandTotal").textContent=rupiah(totals.total);
    $("#checkoutBtn").disabled=!complete;
    persist();
  }
  function persist(){
    try{localStorage.setItem("jrDonutsStudio_v2",JSON.stringify(state));}catch(_){}
  }
  function restore(){
    try{
      const saved=JSON.parse(localStorage.getItem("jrDonutsStudio_v2")||"null");
      if(!saved)return;
      state.size=[6,12].includes(Number(saved.size))?Number(saved.size):6;
      state.items=(Array.isArray(saved.items)?saved.items:[]).map(old=>{
        const product=products.find(p=>p.id===old.id);
        if(!product)return null;
        return {...product,toppings:(old.toppings||[]).filter(id=>toppings.some(t=>t.id===id)),sauce:sauces.some(s=>s.id===old.sauce)?old.sauce:"none"};
      }).filter(Boolean).slice(0,state.size);
    }catch(_){}
  }
  function animateDonutIntoBox(sourceElement, slotIndex){
    const studio=$("#studio"), target=$(`#boxGrid .box-slot[data-slot="${slotIndex}"]`);
    const source=sourceElement?.querySelector(".product-visual img") || sourceElement?.querySelector("img");
    if(!studio || !target){
      target?.animate([{transform:"scale(.82)",opacity:.55},{transform:"scale(1)",opacity:1}],{duration:360,easing:"cubic-bezier(.2,.8,.2,1)"});
      return;
    }
    const start=source?.getBoundingClientRect();
    const clone=source ? source.cloneNode(true) : null;
    studio.scrollIntoView({behavior:"smooth",block:"start"});
    window.setTimeout(()=>{
      const destination=$(`#boxGrid .box-slot[data-slot="${slotIndex}"]`);
      if(!destination)return;
      destination.classList.add("slot-arrival");
      destination.animate(
        [{transform:"scale(.88)",filter:"brightness(1.15)"},{transform:"scale(1)",filter:"brightness(1)"}],
        {duration:460,easing:"cubic-bezier(.18,.75,.25,1)"}
      );
      if(clone && start){
        const end=destination.getBoundingClientRect();
        Object.assign(clone.style,{
          position:"fixed",left:`${start.left}px`,top:`${start.top}px`,
          width:`${start.width}px`,height:`${start.height}px`,
          margin:"0",zIndex:"9999",pointerEvents:"none",
          borderRadius:"8px",objectFit:"cover",boxShadow:"0 18px 35px rgba(40,28,18,.24)"
        });
        document.body.appendChild(clone);
        const dx=end.left+end.width/2-(start.left+start.width/2);
        const dy=end.top+end.height/2-(start.top+start.height/2);
        const scale=Math.min(end.width/start.width,end.height/start.height);
        const animation=clone.animate(
          [{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:.25}],
          {duration:680,easing:"cubic-bezier(.2,.72,.18,1)"}
        );
        animation.onfinish=()=>clone.remove();
        animation.oncancel=()=>clone.remove();
      }
      window.setTimeout(()=>destination.classList.remove("slot-arrival"),650);
    },460);
  }
  function addProduct(id, sourceElement=null){
    const product=products.find(p=>p.id===id); if(!product)return;
    if(state.items.length>=state.size){toast("Box sudah penuh. Hapus satu donat atau pilih box 12.");return;}
    const slotIndex=state.items.length;
    state.items.push({...product,toppings:[],sauce:"none"});renderBox();
    animateDonutIntoBox(sourceElement,slotIndex);
    toast(`${product.name} masuk ke box.`);
  }
  function addExtraToSlot(slotIndex,extraType,id){
    const item=state.items[slotIndex];
    if(!item){toast("Pilih atau masukkan donat ke slot ini dulu.");return;}
    if(extraType==="topping"){
      const topping=toppings.find(t=>t.id===id);if(!topping)return;
      if(item.toppings.includes(id)){item.toppings=item.toppings.filter(x=>x!==id);toast(`${topping.name} dihapus.`);}
      else{item.toppings.push(id);toast(`${topping.name} ditambahkan · +${rupiah(topping.price)}.`);}
    }else{
      const sauce=sauces.find(s=>s.id===id);if(!sauce)return;
      item.sauce=id;toast(id==="none"?"Saus tambahan dihapus.":`${sauce.name} drizzle dipilih · ${rupiah(sauce.price)}.`);
    }
    state.selectedExtra=null;
    document.querySelectorAll("[data-extra-type]").forEach(el=>el.classList.remove("selected"));
    renderBox();
  }
  function setSelectedExtra(type,id){
    state.selectedExtra={type,id};
    document.querySelectorAll("[data-extra-type]").forEach(el=>el.classList.toggle("selected",el.dataset.extraType===type&&el.dataset.id===id));
    const label=type==="topping"?toppings.find(x=>x.id===id)?.name:sauces.find(x=>x.id===id)?.name;
    toast(`${label} dipilih. Sekarang ketuk donat di box.`);
  }
  function selectSize(size){
    if(size===state.size)return;
    if(state.items.length&&!confirm(`Ganti ke box ${size}? Isi box saat ini akan dikosongkan.`))return;
    state.size=size;state.items=[];state.selectedExtra=null;state.isBoxEditing=false;
    document.querySelectorAll(".size-option").forEach(btn=>btn.classList.toggle("active",Number(btn.dataset.size)===size));
    renderBox();toast(`Box ${size} dipilih.`);
  }
  function openCheckout(){
    if(state.items.length!==state.size){toast(`Lengkapi box dulu (${state.items.length}/${state.size}).`);return;}
    $("#dialogTotal").textContent=rupiah(getTotals().total);
    dialog.showModal();
  }
  function buildWhatsAppMessage(data){
    const totals=getTotals();
    const lines=state.items.map((item,index)=>{
      const toppingNames=item.toppings.map(id=>toppings.find(t=>t.id===id)).filter(Boolean);
      const sauce=sauces.find(s=>s.id===item.sauce);
      const extras=[...toppingNames.map(t=>`${t.name} (+${rupiah(t.price)})`)];
      if(sauce&&sauce.price)extras.push(`${sauce.name} drizzle (+${rupiah(sauce.price)})`);
      return `${index+1}. ${item.name} — ${rupiah(item.price)}${extras.length?`\n   + ${extras.join(", ")}\n   Total item: ${rupiah(item.price+getItemExtra(item))}`:""}`;
    });
    const orderId="JR-"+Date.now().toString().slice(-7);
    return [
      "*PESANAN BARU — JR DONUTS*",`Kode pesanan: ${orderId}`,"",
      `Nama: ${data.name}`,`Metode: ${data.method}`,
      ...(data.method==="Delivery"?[`Alamat: ${data.address}`]:[]),
      "","*DETAIL BOX*",
      `Box ${state.size} donat`,...lines,"",
      `Subtotal donat: ${rupiah(totals.donutsTotal)}`,
      `Tambahan topping & saus: ${rupiah(totals.extrasTotal)}`,
      `*TOTAL: ${rupiah(totals.total)}*`,
      ...(data.note?[`Catatan: ${data.note}`]:[]),
      "","Mohon konfirmasi pesanan, ongkir (jika delivery), dan estimasi selesai. Terima kasih."
    ].join("\n");
  }
  function submitOrder(event){
    event.preventDefault();
    const name=$("#customerName").value.trim();
    const method=$("#orderMethod").value;
    const address=$("#customerAddress").value.trim();
    const note=$("#customerNote").value.trim();
    if(!name){toast("Isi nama pemesan dulu.");return;}
    if(method==="Delivery"&&!address){toast("Isi alamat pengiriman dulu.");$("#customerAddress").focus();return;}
    const message=buildWhatsAppMessage({name,method,address,note});
    const url=`https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
    // Buka WhatsApp langsung ke nomor JR Donuts; pelanggan tidak perlu mengisi nomor tujuan.
    const opened=window.open(url,"_blank");
    if(opened){opened.opener=null;}else{location.assign(url);}
    dialog.close();
    toast("Membuka WhatsApp JR Donuts…");
  }
  function bindEvents(){
    $("#productGrid").addEventListener("click",event=>{
      const card=event.target.closest(".product-card");
      if(card && (event.target.closest(".add-product") || !event.target.closest("button"))) addProduct(card.dataset.id,card);
    });
    $("#productGrid").addEventListener("keydown",event=>{
      if((event.key==="Enter"||event.key===" ")&&event.target.classList.contains("product-card")){event.preventDefault();addProduct(event.target.dataset.id,event.target);}
    });
    $("#productGrid").addEventListener("dragstart",event=>{
      const card=event.target.closest(".product-card");if(!card)return;
      event.dataTransfer.setData("application/x-jrdonut",JSON.stringify({type:"product",id:card.dataset.id}));
      event.dataTransfer.effectAllowed="copy";
    });
    $("#searchInput").addEventListener("input",event=>{state.search=event.target.value.trim().toLowerCase();renderProducts();});
    $("#sortSelect").addEventListener("change",event=>{state.sort=event.target.value;renderProducts();});
    document.querySelectorAll(".category-filter").forEach(btn=>btn.addEventListener("click",()=>{
      state.category=btn.dataset.category;
      document.querySelectorAll(".category-filter").forEach(item=>item.classList.toggle("active",item===btn));
      renderProducts();
    }));
    document.querySelectorAll(".size-option").forEach(btn=>btn.addEventListener("click",()=>selectSize(Number(btn.dataset.size))));
    $("#toppingGrid").addEventListener("click",event=>{
      const btn=event.target.closest("[data-extra-type]");if(btn)setSelectedExtra("topping",btn.dataset.id);
    });
    $("#toppingGrid").addEventListener("dragstart",event=>{
      const btn=event.target.closest("[data-extra-type]");if(!btn)return;
      event.dataTransfer.setData("application/x-jrdonut",JSON.stringify({type:"topping",id:btn.dataset.id}));
      event.dataTransfer.effectAllowed="copy";
    });
    $("#sauceOptions").addEventListener("click",event=>{
      const btn=event.target.closest("[data-extra-type]");if(btn)setSelectedExtra("sauce",btn.dataset.id);
    });
    $("#boxGrid").addEventListener("click",event=>{
      const slot=event.target.closest(".box-slot");if(!slot)return;
      const index=Number(slot.dataset.slot);
      if(state.selectedExtra){addExtraToSlot(index,state.selectedExtra.type,state.selectedExtra.id);return;}
      if(state.items[index]){const item=state.items[index];if(confirm(`Hapus ${item.name} dari box?`)){state.items.splice(index,1);state.isBoxEditing=false;renderBox();toast("Donat dihapus dari box.");}}
      else toast("Pilih donat dari menu, lalu tambahkan ke box.");
    });
    $("#boxGrid").addEventListener("dragover",event=>{if(event.target.closest(".box-slot")){event.preventDefault();event.target.closest(".box-slot").classList.add("drag-over");}});
    $("#boxGrid").addEventListener("dragleave",event=>{event.target.closest(".box-slot")?.classList.remove("drag-over");});
    $("#boxGrid").addEventListener("drop",event=>{
      const slot=event.target.closest(".box-slot");if(!slot)return;event.preventDefault();slot.classList.remove("drag-over");
      let payload;try{payload=JSON.parse(event.dataTransfer.getData("application/x-jrdonut"));}catch(_){return;}
      const index=Number(slot.dataset.slot);
      if(payload.type==="product"){
        const product=products.find(p=>p.id===payload.id);if(!product)return;
        if(state.items[index]){toast("Slot sudah terisi. Kosongkan slot dulu.");return;}
        if(index===state.items.length)addProduct(product.id);
        else toast("Isi box secara berurutan dari slot pertama.");
      }else if(payload.type==="topping")addExtraToSlot(index,"topping",payload.id);
    });
    $("#editBoxBtn").addEventListener("click",()=>{
      state.isBoxEditing=!state.isBoxEditing;
      renderBox();
      toast(state.isBoxEditing?"Mode edit dibuka.":"Box selesai diedit dan ditutup kembali.");
    });
    $("#clearBoxBtn").addEventListener("click",()=>{
      if(!state.items.length)return toast("Box sudah kosong.");
      if(confirm("Kosongkan semua donat dan kustomisasi?")){state.items=[];state.selectedExtra=null;state.isBoxEditing=false;renderBox();toast("Box berhasil dikosongkan.");}
    });
    $("#checkoutBtn").addEventListener("click",openCheckout);
    $("#closeDialog").addEventListener("click",()=>dialog.close());
    $("#orderMethod").addEventListener("change",event=>{
      const delivery=event.target.value==="Delivery";$("#addressWrap").hidden=!delivery;$("#customerAddress").required=delivery;
    });
    $("#checkoutForm").addEventListener("submit",submitOrder);
    $("#year").textContent=new Date().getFullYear();
  }
  restore();bindEvents();renderProducts();renderExtras();
  document.querySelectorAll(".size-option").forEach(btn=>btn.classList.toggle("active",Number(btn.dataset.size)===state.size));
  renderBox();
})();