 const btnGarantia = document.getElementById('btn-garantia');
  const modalGarantia = document.getElementById('modal-garantia');
  const cerrarModal = document.querySelector('.cerrar-modal');

  btnGarantia.addEventListener('click', () => {
    modalGarantia.style.display = 'flex';
  });

  cerrarModal.addEventListener('click', () => {
    modalGarantia.style.display = 'none';
  });

  window.addEventListener('click', (e) => {
    if (e.target === modalGarantia) {
      modalGarantia.style.display = 'none';
    }
  });
// Archivo: app-cookies.js (o dentro de app-footer.js)

document.addEventListener("DOMContentLoaded", () => {
    const cookieBanner = document.getElementById("cookie-banner");
    const acceptButton = document.getElementById("accept-cookies");
    const cookieLink = document.querySelector(".cookie-link");

    const COOKIE_STORAGE_KEY = 'cookies_aceptadas';

    // 1. Verificar si las cookies ya fueron aceptadas
    const accepted = localStorage.getItem(COOKIE_STORAGE_KEY);

    if (!accepted) {
        // Si no han sido aceptadas, mostrar el banner después de un breve retraso
        setTimeout(() => {
            cookieBanner.classList.add('visible');
        }, 1000); // 1 segundo de retraso para mejor experiencia de usuario
    }

    // 2. Manejar la acción de Aceptar
    acceptButton?.addEventListener('click', () => {
        // Guardar el estado de aceptación en localStorage
        localStorage.setItem(COOKIE_STORAGE_KEY, 'true');
        
        // Ocultar el banner
        cookieBanner.classList.remove('visible');
    });

    // 3. Evitar que el link de la Política de Privacidad muestre el modal si está en otro archivo JS.
    // (Esto ya lo manejas en politica-privacidad.js)
});
  