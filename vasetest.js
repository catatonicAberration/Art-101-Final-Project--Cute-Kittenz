const vase = document.getElementById('vase');
const phone = document.getElementById('phone');
const vaseContainer = document.getElementById('vase-container');


vase.addEventListener('click', () => {
    vase.style.transform = 'rotate(90deg)';
    setTimeout(() => {
        phone.classList.add('show');
    }, 500); 
});
