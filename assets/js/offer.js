const offer = document.querySelector('.offer');
const hideThreshold = 500;

function updateOffer() {
  const scrollY = window.scrollY;
  const docHeight = document.documentElement.scrollHeight;
  const winHeight = window.innerHeight;

  const distanceToBottom = docHeight - (scrollY + winHeight);

  const rotation = scrollY * 0.3;

  if (distanceToBottom <= hideThreshold) {
    offer.style.opacity = '0';
    offer.style.pointerEvents = 'none';
  } else {
    offer.style.opacity = '1';
    offer.style.pointerEvents = 'auto';
  }

  offer.style.transform = `rotate(${rotation}deg)`;
}

window.addEventListener('scroll', updateOffer, { passive: true });
window.addEventListener('resize', updateOffer); 
updateOffer(); 
</script> 
<script>
  document.querySelectorAll('.wrapper_menu a').forEach(function (link) {
    link.addEventListener('click', function () {
      const checkbox = document.getElementById('active');
      if (checkbox) {
        checkbox.checked = false;
      }
    });
  });