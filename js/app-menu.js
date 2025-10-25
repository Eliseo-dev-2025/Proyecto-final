document.addEventListener('DOMContentLoaded', () => {
const menuToggle = document.querySelector('.menu-toggle');
    const navList = document.querySelector('.nav-list');
    const header = document.querySelector('#home-header'); // Seleccionamos el header de la página de inicio

    // Lógica para el menú móvil (hamburguesa)
    if (menuToggle && navList) {
        menuToggle.addEventListener('click', () => {
            navList.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }

    // Lógica para el header transparente que cambia con el scroll
    // Esto solo se ejecutará si estamos en la página de inicio (porque solo ahí existe #home-header)
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) { // Si el scroll es mayor a 50px
                header.classList.add('header-scrolled');
            } else {
                header.classList.remove('header-scrolled');
            }
        });
    }

    // Lógica para marcar el enlace de la página activa
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-list a');

    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
});