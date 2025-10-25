// Función para limpiar el formulario
    function limpiarFormulario() {
        const urlParams = new URLSearchParams(window.location.search);
        // 1. Verificamos si el parámetro 'limpiar' está presente en la URL
        if (urlParams.get('limpiar') === 'true') {
            const formulario = document.getElementById('form-contacto');
            // 2. Si el formulario existe, lo limpiamos
            if (formulario) {
                formulario.reset();
                // Opcional: Limpiar el parámetro de la URL para que no limpie la próxima vez que se recargue.
                history.replaceState(null, '', 'contactanos.html');
            }
        }
    }

    // Ejecutamos la función cuando la página esté lista
    window.onload = limpiarFormulario;