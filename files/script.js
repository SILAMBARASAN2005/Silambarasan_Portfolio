// ============================================
// Year in footer
// ============================================
document.getElementById('year').textContent = new Date().getFullYear();

// ============================================
// Typing effect in hero
// ============================================
const typedTextEl = document.getElementById('typedText');
const phrases = ['Hello, World!', "I'm Silambarasan", 'MCA Student & Developer'];
let phraseIndex = 0, charIndex = 0, deleting = false;

function typeLoop(){
  const current = phrases[phraseIndex];

  if(!deleting){
    typedTextEl.textContent = current.slice(0, charIndex + 1);
    charIndex++;
    if(charIndex === current.length){
      deleting = true;
      setTimeout(typeLoop, 1400);
      return;
    }
  } else {
    typedTextEl.textContent = current.slice(0, charIndex - 1);
    charIndex--;
    if(charIndex === 0){
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
    }
  }
  setTimeout(typeLoop, deleting ? 40 : 75);
}
typeLoop();

// ============================================
// Sidebar file-tree + tab-bar navigation
// ============================================
const fileItems = document.querySelectorAll('.file-item');
const tabs = document.querySelectorAll('.tab');
const sections = document.querySelectorAll('.section');

function setActive(target){
  fileItems.forEach(el => el.classList.toggle('active', el.dataset.target === target));
  tabs.forEach(el => el.classList.toggle('active', el.dataset.target === target));
}

fileItems.forEach(item=>{
  item.addEventListener('click', ()=>{
    setActive(item.dataset.target);
    closeSidebarOnMobile();
  });
});

tabs.forEach(tab=>{
  tab.addEventListener('click', ()=>{
    const target = tab.dataset.target;
    document.getElementById(target).scrollIntoView({behavior:'smooth'});
    setActive(target);
  });
});

// Highlight nav based on scroll position
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      setActive(entry.target.id);
    }
  });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

sections.forEach(section => observer.observe(section));

// ============================================
// Mobile sidebar toggle
// ============================================
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');

sidebarToggle?.addEventListener('click', ()=>{
  sidebar.classList.toggle('open');
});

function closeSidebarOnMobile(){
  if(window.innerWidth <= 880){
    sidebar.classList.remove('open');
  }
}

document.addEventListener('click', (e)=>{
  if(window.innerWidth <= 880 && sidebar.classList.contains('open')){
    if(!sidebar.contains(e.target) && e.target !== sidebarToggle){
      sidebar.classList.remove('open');
    }
  }
});

// ============================================
// Animate skill bars when visible
// ============================================
const skillFills = document.querySelectorAll('.skill-fill');
const skillObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.style.width = entry.target.dataset.fill + '%';
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

skillFills.forEach(el => skillObserver.observe(el));

// ============================================
// Contact form — submit via fetch to contact.php
// ============================================
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

contactForm.addEventListener('submit', async (e)=>{
  e.preventDefault();

  formStatus.textContent = '';
  formStatus.className = 'form-status';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  try{
    const formData = new FormData(contactForm);
    const response = await fetch(contactForm.action, {
      method: 'POST',
      body: formData,
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    });

    const result = await response.json().catch(()=>null);

    if(response.ok && result && result.success){
      formStatus.textContent = result.message || 'Message sent successfully!';
      formStatus.classList.add('success');
      contactForm.reset();
    } else {
      formStatus.textContent = (result && result.message) || 'Something went wrong. Please try again.';
      formStatus.classList.add('error');
    }
  } catch(err){
    formStatus.textContent = 'Could not reach the server. If you are opening this file directly, run it through a PHP server.';
    formStatus.classList.add('error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
  }
});
