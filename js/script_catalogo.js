// script_catalogo.js (MEJORADO con Acordeón Exclusivo y UX)

document.addEventListener('DOMContentLoaded', () => {
  // --- elementos del buscador y helpers (igual que la versión anterior) ---
  const searchBox = document.querySelector('.search-box');
  const toggleBtn = document.getElementById('search-toggle');
  const searchInput = document.getElementById('search-input');
  const icon = toggleBtn ? toggleBtn.querySelector('.search-icon') : null;
  const catalogo = document.getElementById('catalogo');
  
  const noResultsMessage = document.createElement('p');
  noResultsMessage.textContent = '❌ No se encontraron repuestos que coincidan con la búsqueda.';
  noResultsMessage.style.cssText = 'padding: 20px; text-align: center; font-size: 1.2rem; color: #cc0000; background: #fff; border-radius: 8px; margin-top: 20px; display: none;';
  if (catalogo) {
    catalogo.parentNode.insertBefore(noResultsMessage, catalogo.nextSibling);
  }

  if (!searchInput || !toggleBtn || !searchBox || !catalogo) {
    console.error('script_catalogo.js: Error - Faltan elementos esenciales en el DOM.');
    return;
  }

  // --- helpers ---
  function stripDiacritics(text) {
    if (!text) return '';
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function normalizeText(text) {
    return stripDiacritics(String(text || '')).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function extractLabelFromBtn(btn) {
    if (!btn) return '';
    const spanLabel = btn.querySelector('span');
    if (spanLabel && spanLabel.textContent.trim().length > 0) {
      return spanLabel.textContent.trim();
    }
    const text = btn.childNodes && btn.childNodes.length
      ? Array.from(btn.childNodes).filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join(' ')
      : btn.textContent;
    return text.trim();
  }

  function relevanceScore(field, query) {
    if (!query || !field) return 0;
    const normField = normalizeText(field);
    
    if (normField === query) return 1000; 
    if (normField.startsWith(query)) return 800; 
    
    const queryWords = query.split(' ').filter(w => w.length > 2);
    let score = 0;

    queryWords.forEach(qWord => {
        if (normField.includes(qWord)) {
            score += 100;
        }
        const parts = normField.split(' ');
        if (parts.some(p => p.startsWith(qWord))) {
            score += 50;
        }
    });
    
    if (normField.includes(query)) return Math.max(score, 300); 
    return score;
  }

  function debounce(fn, wait = 160) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }
  
  // --- Funciones UX: Cierre obligatorio y texto dinámico ---

  // Cierra un repuesto individual
  function closeRepuesto(detalle, btn) {
      detalle.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      // Asegurar que el texto del botón se actualice al cerrar
      btn.textContent = 'Ver repuestos'; 
  }
  
  // Cierra todos los otros repuestos en la misma marca
  function closeOtherRepuestos(currentRepuestoItem) {
      const parentMarca = currentRepuestoItem.closest('.catalogo-marca-item');
      if (!parentMarca) return;

      const allRepuestos = parentMarca.querySelectorAll('.repuesto-item');

      allRepuestos.forEach(r => {
          if (r !== currentRepuestoItem) {
              const detalle = r.querySelector('.repuesto-detalle');
              const btn = r.querySelector('.repuesto-btn');
              if (detalle && btn) {
                  detalle.classList.remove('open');
                  btn.setAttribute('aria-expanded', 'false');
                  // El icono "+" se gestiona con CSS ahora
                  const icono = btn.querySelector('span:last-child');
                  if (icono) icono.textContent = '+'; 
              }
          }
      });
  }

  // --- Acordeón de MARCAS (Catálogo principal) ---
  document.querySelectorAll('.marca-toggle').forEach(btn => {
    // Establecer texto inicial
    btn.textContent = 'Ver repuestos';
      
    btn.addEventListener('click', () => {
      const marca = btn.closest('.catalogo-marca-item');
      if (!marca) return;
      const contenido = marca.querySelector('.marca-content');
      
      const isOpening = !contenido.classList.contains('open');

      // 1. Cerrar otros repuestos si se está abriendo la marca
      if (isOpening) {
        // En este punto, no cerramos otras marcas, solo gestionamos el contenido.
      }
        
      // 2. Abrir/Cerrar la marca actual
      const abierto = contenido.classList.toggle('open');
      btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      contenido.setAttribute('aria-hidden', abierto ? 'false' : 'true');

      // 3. ACTUALIZAR TEXTO DEL BOTÓN DE MARCA
      btn.textContent = abierto ? 'Ocultar repuestos' : 'Ver repuestos';
        
      // Resetear estado de los repuestos anidados si se está cerrando la marca
      if (!abierto) {
          marca.querySelectorAll('.repuesto-detalle.open').forEach(d => d.classList.remove('open'));
          marca.querySelectorAll('.repuesto-btn[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
      }
    });
  });

  // --- Acordeón de REPUESTOS (Detalle individual) ---
  document.querySelectorAll('.repuesto-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const repuestoItem = btn.closest('.repuesto-item');
      if (!repuestoItem) return;
      
      const detalle = repuestoItem.querySelector('.repuesto-detalle');
      const isOpening = !detalle.classList.contains('open');
      
      // 1. Lógica Exclusiva: Cerrar otros repuestos ANTES de abrir el actual
      if (isOpening) {
          closeOtherRepuestos(repuestoItem); 
      }
        
      // 2. Abrir/Cerrar el repuesto actual
      detalle.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpening ? 'true' : 'false');
      
      // Nota: El texto del botón no cambia, ya que el texto principal es el nombre del repuesto.
      // Solo el ícono cambia, que es manejado por CSS y el atributo aria-expanded.
    });
  });

  // --- Lógica de filtrado (igual que la versión anterior) ---
  function filterCatalog(term) {
    const query = normalizeText(term);
    const isSearching = query.length > 0;
    if (icon) icon.classList.toggle('spin', isSearching);
    let totalMatches = 0;

    const marcas = Array.from(document.querySelectorAll('.catalogo-marca-item'));
    marcas.forEach(marca => {
      const nombreMarca = normalizeText(marca.querySelector('.marca-title')?.textContent || '');
      const repuestos = Array.from(marca.querySelectorAll('.repuesto-item'));
      let marcaVisible = false;
      
      const marcaToggle = marca.querySelector('.marca-toggle');
      const marcaContent = marca.querySelector('.marca-content');

      // 1. ITERAR Y FILTRAR REPUESTOS
      repuestos.forEach(r => {
        const btn = r.querySelector('.repuesto-btn');
        const detalle = r.querySelector('.repuesto-detalle');
        
        const nombreRaw = extractLabelFromBtn(btn);
        const nombre = normalizeText(nombreRaw);
        const descripcion = normalizeText(detalle?.querySelector('p')?.textContent || ''); 

        // Ponderación de campos: Nombre (x5), Marca (x2), Descripción (x1)
        const score = 
          relevanceScore(nombre, query) * 5 + 
          relevanceScore(nombreMarca, query) * 2 + 
          relevanceScore(descripcion, query) * 1;

        const coincide = !isSearching || score > 0;

        // Mostrar/ocultar repuesto
        r.style.display = coincide ? '' : 'none';

        if (coincide && isSearching) {
          // Abrir detalle solo si coincide con la búsqueda
          detalle.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          marcaVisible = true;
          totalMatches++;
        } else if (!isSearching) {
          // Si no hay búsqueda, cerrar detalles
          detalle.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });

      // 2. MOSTRAR/OCULTAR MARCAS Y CONTROLAR ACORDEONES
      marca.style.display = marcaVisible ? '' : 'none';

      if (marcaVisible && isSearching) {
        // Al encontrar coincidencias, forzar la apertura del contenedor de la marca
        marcaContent.classList.add('open');
        marcaToggle.textContent = 'Ocultar repuestos';
        // No tocamos el atributo aria-expanded del botón de marca aquí para no confundir la UX con el texto de búsqueda.
      } else if (!isSearching) {
        // Al borrar la búsqueda, restaurar estado inicial (cerrar todo)
        marcaContent.classList.remove('open');
        marcaToggle.textContent = 'Ver repuestos';
      }
    });
    
    // **MEJORA DE UX:** Mostrar mensaje de no resultados
    noResultsMessage.style.display = isSearching && totalMatches === 0 ? 'block' : 'none';
  }

  const debouncedFilter = debounce(term => filterCatalog(term), 160);

  // --- interacción buscador contraíble (igual que la versión anterior) ---
  if (toggleBtn && searchBox) {
    toggleBtn.addEventListener('click', e => {
      e.stopPropagation();
      const active = searchBox.classList.toggle('active');
      toggleBtn.classList.toggle('active', active);
      if (active) {
        searchInput.focus();
        if (searchInput.value.length > 0) {
            filterCatalog(searchInput.value);
        }
      } else {
        if (searchInput.value.length > 0) {
          searchInput.value = '';
          filterCatalog(''); 
        }
      }
    });

    document.addEventListener('click', e => {
      if (!searchBox.contains(e.target)) {
        searchBox.classList.remove('active');
        toggleBtn.classList.remove('active');
      }
    });

    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
      }
    });

    searchInput.addEventListener('input', e => {
      debouncedFilter(e.target.value);
    });
  }
  
  // --- Helpers Globales (Actualizados) ---
  window.catalogoHelpers = {
    expandAll: () => {
      document.querySelectorAll('.catalogo-marca-item').forEach(m => {
        const c = m.querySelector('.marca-content');
        const t = m.querySelector('.marca-toggle');
        
        c?.classList.add('open');
        t.textContent = 'Ocultar repuestos';
        m.style.display = '';
        
        // Abrir todos los repuestos (sin exclusividad en este modo)
        m.querySelectorAll('.repuesto-item').forEach(r => {
             r.querySelector('.repuesto-detalle')?.classList.add('open');
             r.querySelector('.repuesto-btn')?.setAttribute('aria-expanded', 'true');
        });
      });
    },
    collapseAll: () => {
      document.querySelectorAll('.catalogo-marca-item').forEach(m => {
        const c = m.querySelector('.marca-content');
        const t = m.querySelector('.marca-toggle');
        
        c?.classList.remove('open');
        t.textContent = 'Ver repuestos';
        m.style.display = '';
        
        // Cerrar todos los repuestos
        m.querySelectorAll('.repuesto-item').forEach(r => {
          r.style.display = '';
          r.querySelector('.repuesto-detalle')?.classList.remove('open');
          r.querySelector('.repuesto-btn')?.setAttribute('aria-expanded', 'false');
        });
      });
    }
  };
});