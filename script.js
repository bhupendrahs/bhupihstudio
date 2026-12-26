// 1. Mobile Menu Toggle (Sabhi pages par kaam karega)
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// 2. Interactive 3D Mouse Tilt Effect on Hero Image
const heroSection = document.querySelector('.hero');
const tiltCard = document.getElementById('tiltCard');

if (heroSection && tiltCard) {
  heroSection.addEventListener('mousemove', (e) => {
    const x = (window.innerWidth / 2 - e.pageX) / 25;
    const y = (window.innerHeight / 2 - e.pageY) / 25;
    // Mouse hilane par auto-animation ruk kar mouse ke hisaab se 3D tilt hoga
    tiltCard.style.animation = 'none';
    tiltCard.style.transform = `rotateY(${-x}deg) rotateX(${y}deg)`;
  });

  heroSection.addEventListener('mouseleave', () => {
    // Mouse hatane par wapas smooth auto-rotation shuru ho jayega
    tiltCard.style.transform = '';
    tiltCard.style.animation = 'floatRotate3D 7s ease-in-out infinite';
  });
}
