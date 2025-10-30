// NASA Space Explorer — with NASA APOD JSON data
const $  = (s, r=document)=>r.querySelector(s);
const $$ = (s, r=document)=>Array.from(r.querySelectorAll(s));

// Use this URL to fetch NASA APOD JSON data
const apodData = 'https://cdn.jsdelivr.net/gh/GCA-Classroom/apod/data.json';

const els = {
  fact: $("#random-fact"),
  form: $("#controls-form"),
  gallery: $("#gallery"),
  modal: $("#modal"), modalMedia: $("#modal-media"),
  modalTitle: $("#modal-title"), modalDate: $("#modal-date"),
  modalExpl: $("#modal-expl"), modalSource: $("#modal-source"),
  closeBtns: $$("[data-close-modal]")
};

// Random fact (LevelUp)
const FACTS = [
  "Saturn's rings are mostly water ice, from grains to mountain-sized chunks.",
  "A day on Venus is longer than its year due to slow retrograde rotation.",
  "Neutron stars can spin hundreds of times per second.",
  "The Sun makes up 99.86% of our solar system's mass.",
  "Olympus Mons on Mars is ~3× taller than Everest."
];

// API - Fetch APOD data from JSON
async function fetchApodData(){
  const res = await fetch(apodData);
  if (!res.ok) throw new Error(`Failed to fetch data: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : [data];
}

// Skeletons
function showSkeletons(n=9){
  els.gallery.innerHTML = "";
  for (let i=0;i<n;i++){
    const s = document.createElement("div");
    s.className = "skeleton";
    s.setAttribute("aria-hidden", "true");
    els.gallery.appendChild(s);
  }
}
function clearGallery(){ els.gallery.innerHTML = ""; }

// Render
function renderCard(item){
  const { date, title, media_type, url, hdurl, thumbnail_url, explanation } = item;

  const card = document.createElement("article");
  card.className = "card media";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Open details for ${title} (${date})`);

  const img = document.createElement("img");
  img.className = "media-thumb";
  img.alt = `${title} (${date})`;
  img.src = (media_type === "video" ? (thumbnail_url || url) : url);

  const overlay = document.createElement("div");
  overlay.className = "media-overlay";
  overlay.innerHTML = `<h3 class="media-title">${title}</h3><p class="media-date">${date}</p>`;

  card.append(img, overlay);

  const open = () => openModal({ date, title, explanation, media_type, url, hdurl });
  card.addEventListener("click", open);
  card.addEventListener("keydown", (e)=>{ if (e.key==="Enter"||e.key===" ") { e.preventDefault(); open(); } });

  return card;
}
function renderGallery(items){
  clearGallery();
  items.forEach(i => els.gallery.appendChild(renderCard(i)));
}

// Modal
let lastFocused = null;
function openModal({ date, title, explanation, media_type, url, hdurl }){
  lastFocused = document.activeElement;
  els.modalMedia.innerHTML = "";

  if (media_type === "video"){
    // Extract video ID and convert to proper embed URL
    let embedUrl = "";
    
    if (url.includes("youtube.com/watch?v=")) {
      const videoId = url.split("v=")[1]?.split("&")[0];
      embedUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes("youtu.be/")) {
      const videoId = url.split("youtu.be/")[1]?.split("?")[0];
      embedUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes("vimeo.com")) {
      const videoId = url.split("/").pop();
      embedUrl = `https://player.vimeo.com/video/${videoId}`;
    } else if (url.includes("youtube.com/embed/")) {
      embedUrl = url;
    }
    
    if (embedUrl) {
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = title;
      iframe.loading = "lazy";
      iframe.frameBorder = "0";
      iframe.width = "100%";
      iframe.height = "100%";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "no-referrer";
      els.modalMedia.appendChild(iframe);
    } else {
      const link = document.createElement("a");
      link.href = url; link.target = "_blank"; link.rel = "noopener";
      link.textContent = "Open video";
      els.modalMedia.appendChild(link);
    }
  } else {
    const img = document.createElement("img");
    img.src = hdurl || url; img.alt = title;
    els.modalMedia.appendChild(img);
  }

  els.modalTitle.textContent = title;
  els.modalDate.textContent = date;
  els.modalExpl.textContent = explanation || "";
  els.modalSource.href = url;

  els.modal.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal(){
  els.modal.hidden = true;
  document.body.style.overflow = "";
  if (lastFocused && document.body.contains(lastFocused)) lastFocused.focus();
}
els.closeBtns.forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", (e)=>{ if (e.key === "Escape" && !els.modal.hidden) closeModal(); });

// Form submit
els.form.addEventListener("submit", async (e)=>{
  e.preventDefault();

  showSkeletons(9);
  try{
    const items = await fetchApodData();
    renderGallery(items);
  }catch(err){
    clearGallery();
    const errCard = document.createElement("div");
    errCard.className = "card";
    errCard.innerHTML = `<h3>We couldn't fetch APOD entries.</h3>
      <p class="muted">${err.message}</p>
      <p>Please try again later.</p>`;
    els.gallery.appendChild(errCard);
  }
});

// Init
(function init(){
  // Function to change fact
  function changeFact(){
    els.fact.textContent = FACTS[Math.floor(Math.random()*FACTS.length)];
  }
  
  // Show initial fact
  changeFact();
  
  // Rotate fact every 20 seconds
  setInterval(changeFact, 20000);
})();
