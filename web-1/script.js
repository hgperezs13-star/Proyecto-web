document.addEventListener('DOMContentLoaded', () => {
    initDropdownAutoClose();
    initHowToPage();
    initReservaPage();
    initHomePage();
});

/* =========================================
   0. CIERRE DEL MENÚ AL TOCAR UN ENLACE
   ========================================= */
function initDropdownAutoClose() {
    const menuCheck = document.getElementById('menu-check');
    const navLinks = document.querySelectorAll('.nav__list .nav__link');
    if (!menuCheck || !navLinks.length) return;

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            menuCheck.checked = false;
        });
    });
}

/* =========================================
   1. PÁGINA "CÓMO PEDIR" (ENERGÍA Y PANEL)
   ========================================= */
function initHowToPage() {
    const howtoBody = document.querySelector('body.howto-body');
    if (!howtoBody) return;

    const beam = document.getElementById('energyBeam');
    const modules = document.querySelectorAll('.step-module');
    const revealWrap = document.getElementById('revealWrap');
    const revealBtn = document.getElementById('revealBtn');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');
    const drawer = document.getElementById('contentDrawer');

    requestAnimationFrame(() => {
        setTimeout(() => {
            howtoBody.classList.add('lights-off');
        }, 120);
    });

    const timeline = [
        { delay: 800, beamHeight: '15%', stepIndex: 0 },
        { delay: 1850, beamHeight: '55%', stepIndex: 1 },
        { delay: 2900, beamHeight: '100%', stepIndex: 2 }
    ];

    timeline.forEach(({ delay, beamHeight, stepIndex }) => {
        setTimeout(() => {
            if (beam) beam.style.height = beamHeight;
            if (modules[stepIndex]) {
                modules[stepIndex].classList.add('is-powered');
            }
        }, delay);
    });

    setTimeout(() => {
        if (revealWrap) revealWrap.classList.add('is-ready');
    }, 3650);

    const setDrawerState = (open) => {
        if (!drawer) return;
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        if (revealBtn) revealBtn.setAttribute('aria-expanded', String(open));
    };

    if (revealBtn) revealBtn.addEventListener('click', () => setDrawerState(true));
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', () => setDrawerState(false));
}

/* =========================================
   2. PÁGINA "RESERVAS" (MAPA Y WHATSAPP)
   ========================================= */
function initReservaPage() {
    const mapContainer = document.getElementById('argentinaMap');
    const reservaForm = document.getElementById('reservaForm');

    if (mapContainer && typeof L !== 'undefined') {
        const branches = [
            { lat: -31.73197, lng: -60.5238, name: 'Sucursal Paraná (Entre Ríos)', address: 'San Martín 450, Paraná' },
            { lat: -31.4001, lng: -58.0209, name: 'Sucursal Concordia (Entre Ríos)', address: 'Urquiza 820, Concordia' },
            { lat: -32.4846, lng: -58.2322, name: 'Sucursal Concepción del Uruguay (Entre Ríos)', address: '9 de Julio 125, C. del Uruguay' },
            { lat: -32.3095, lng: -60.7611, name: 'Sucursal Victoria (Entre Ríos)', address: 'Congreso 310, Victoria' },
            { lat: -34.6037, lng: -58.3816, name: 'Sucursal CABA', address: 'Av. Corrientes 1420, CABA' },
            { lat: -31.4201, lng: -64.1888, name: 'Sucursal Córdoba', address: 'Bv. San Juan 540, Córdoba' },
            { lat: -32.9468, lng: -60.6393, name: 'Sucursal Rosario (Santa Fe)', address: 'Peatonal Córdoba 1180, Rosario' }
        ];

        const map = L.map('argentinaMap').setView([-34.5, -63.5], 4.5);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap'
        }).addTo(map);

        const infoEl = document.getElementById('selectedBranchInfo');
        const pills = document.querySelectorAll('.branch-pill');
        const markers = [];

        const defaultMarkerStyle = {
            radius: 9,
            fillColor: '#991b1b',
            color: '#370909',
            weight: 3,
            opacity: 1,
            fillOpacity: 0.92
        };

        const activeMarkerStyle = {
            radius: 12,
            fillColor: '#dc2626',
            color: '#ffffff',
            weight: 3,
            opacity: 1,
            fillOpacity: 1
        };

        const setActiveBranch = (branch, zoomLevel = 12) => {
            map.setView([branch.lat, branch.lng], zoomLevel, { animate: true });

            if (infoEl) {
                infoEl.innerHTML = `<strong>${branch.name}</strong> — ${branch.address}`;
            }

            pills.forEach((pill) => {
                const sameLat = Math.abs(parseFloat(pill.dataset.lat) - branch.lat) < 0.0001;
                pill.classList.toggle('is-active', sameLat);
            });

            markers.forEach(({ marker, data }) => {
                const isSelected = Math.abs(data.lat - branch.lat) < 0.0001;
                marker.setStyle(isSelected ? activeMarkerStyle : defaultMarkerStyle);
            });
        };

        branches.forEach((branch) => {
            const marker = L.circleMarker([branch.lat, branch.lng], defaultMarkerStyle).addTo(map);
            marker.bindPopup(`<strong>${branch.name}</strong><br>${branch.address}`);
            marker.on('click', () => setActiveBranch(branch, 13));
            markers.push({ marker, data: branch });
        });

        pills.forEach((pill) => {
            pill.addEventListener('click', () => {
                setActiveBranch({
                    lat: parseFloat(pill.dataset.lat),
                    lng: parseFloat(pill.dataset.lng),
                    name: pill.dataset.name,
                    address: pill.dataset.address
                }, 13);
            });
        });
    }

    if (reservaForm) {
        reservaForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const nombre = document.getElementById('nombre')?.value.trim() || '';
            const email = document.getElementById('email')?.value.trim() || '';
            const telefono = document.getElementById('telefono')?.value.trim() || '';
            const localidad = document.getElementById('localidad')?.value.trim() || '';
            const articulo = document.getElementById('articulo')?.value.trim() || '';
            const mensaje = document.getElementById('mensaje')?.value.trim() || '';
            const feedback = document.getElementById('reservaFeedback');

            if (!email && !telefono) {
                if (feedback) {
                    feedback.style.color = '#b91c1c';
                    feedback.innerHTML = 'Ingresá al menos un correo electrónico o un número telefónico.';
                }
                return;
            }

            const whatsappNumber = '5493454164791';

            const contactoTexto = [
                email ? `Correo: ${email}` : null,
                telefono ? `Teléfono: ${telefono}` : null
            ].filter(Boolean).join(' | ');

            const resumen = [
                '¡Hola! Quiero hacer una reserva desde la web:',
                `• Nombre: ${nombre}`,
                `• Contacto: ${contactoTexto}`,
                `• Localidad (Entre Ríos): ${localidad}`,
                `• Artículo / Combo: ${articulo}`,
                mensaje ? `• Detalles: ${mensaje}` : null
            ].filter(Boolean).join('\n');

            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(resumen)}`;

            if (feedback) {
                feedback.style.color = 'rgb(55, 9, 9)';
                feedback.innerHTML = `
                    ¡Reserva armada! Si no se abrió WhatsApp automáticamente, tocá aquí:
                    <br>
                    <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="whatsapp-confirm-link">
                        <i class="fa-brands fa-whatsapp"></i> Enviar pedido por WhatsApp
                    </a>
                `;
            }

            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        });
    }
}

/* =========================================
   3. INICIO (ESCALADO, FLOTANTE Y MENÚ)
   ========================================= */
function initHomePage() {
    if (!document.body.classList.contains('home-page')) return;

    const nav = document.getElementById('mainNav') || document.querySelector('.nav');
    const menuCheck = document.getElementById('menu-check');
    const cardsSection = document.getElementById('cardsSection') || document.querySelector('.cards-section');
    const cardsContainer = document.getElementById('cardsContainer') || document.querySelector('.cards-container');
    const footer = document.getElementById('seccion-contactos');

    if (!cardsSection || !cardsContainer) return;

    const cards = Array.from(cardsContainer.querySelectorAll('.card'));
    let staggerTimers = [];
    let wasDockingTop = false;
    let baseSectionTop = cardsSection.getBoundingClientRect().top + window.scrollY - 20;

    const triggerStagger = (stepMs = 280) => {
        staggerTimers.forEach((id) => clearTimeout(id));
        staggerTimers = [];
        cards.forEach((card) => card.classList.remove('is-label-in'));

        cards.forEach((card, idx) => {
            const id = setTimeout(() => {
                card.classList.add('is-label-in');
            }, 120 + idx * stepMs);
            staggerTimers.push(id);
        });
    };

    const recalcBaseTop = () => {
        const isFixed = cardsContainer.classList.contains('is-following') ||
            cardsContainer.classList.contains('is-docking-top');
        if (!isFixed) {
            baseSectionTop = cardsSection.getBoundingClientRect().top + window.scrollY - 20;
        }
    };

    const handleScroll = () => {
        const scrollY = window.scrollY;
        const viewportBottom = scrollY + window.innerHeight;
        const docHeight = document.documentElement.scrollHeight;
        const footerTop = footer ? footer.getBoundingClientRect().top + scrollY : docHeight - 160;

        const isAtFooter = viewportBottom >= footerTop + 40 || viewportBottom >= docHeight - 30;
        const menuOpen = menuCheck ? menuCheck.checked : false;

        if (nav) {
            const hideNav = scrollY > 110 && !menuOpen && !isAtFooter;
            nav.classList.toggle('is-hidden-on-scroll', hideNav);
        }

        const nowDockingTop = isAtFooter && scrollY > 120;
        if (nowDockingTop && !wasDockingTop) {
            triggerStagger(220);
        }
        wasDockingTop = nowDockingTop;

        if (nowDockingTop) {
            cardsContainer.classList.remove('is-following');
            cardsContainer.classList.add('is-docking-top');
        } else if (scrollY >= baseSectionTop) {
            cardsContainer.classList.remove('is-docking-top');
            cardsContainer.classList.add('is-following');
        } else {
            cardsContainer.classList.remove('is-following', 'is-docking-top');
        }
    };

    if (menuCheck) {
        menuCheck.addEventListener('change', handleScroll);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', () => {
        recalcBaseTop();
        handleScroll();
    });

    triggerStagger(280);
    handleScroll();
}

document.addEventListener('DOMContentLoaded', () => {
    initDropdownAutoClose();
    initHomePage();
    initContentStorePage();
});

/* =========================================
   ALMACÉN COMPARTIDO (PRODUCTOS, LIKES, CARRITO)
   ========================================= */
const STORAGE_KEYS = {
    PRODUCTS: 'proyecto_web_products_v1',
    LIKES: 'proyecto_web_likes_v1',
    CART: 'proyecto_web_cart_v1'
};

// Clave de acceso rápido para habilitar el panel de dueño (cámbiala por la que prefieras)
const OWNER_PIN = '1234';

const DEFAULT_PRODUCTS = [
    {
        id: 'prod-1',
        name: 'Remera Básica Algodón',
        category: 'ropa',
        price: 18500,
        stock: 8,
        description: 'Corte clásico 100% algodón peinado. Talles S al XL.',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80',
        likes: 14,
        createdAt: 1733400001
    },
    {
        id: 'prod-2',
        name: 'Buzo Hoodie Urbano',
        category: 'ropa',
        price: 34000,
        stock: 5,
        description: 'Frisa invisible pesada con capucha forrada y bolsillo canguro.',
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80',
        likes: 22,
        createdAt: 1733400002
    },
    {
        id: 'prod-3',
        name: 'Mochila Urbana Negra',
        category: 'accesorios',
        price: 26500,
        stock: 4,
        description: 'Compartimento acolchado, cierres reforzados y tela impermeable.',
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80',
        likes: 11,
        createdAt: 1733400003
    },
    {
        id: 'prod-4',
        name: 'Combo Temporada Completo',
        category: 'combos',
        price: 49900,
        stock: 3,
        description: 'Incluye buzo + remera básica + accesorio a elección con precio promocional.',
        image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=700&q=80',
        likes: 31,
        createdAt: 1733400004
    },
    {
        id: 'prod-5',
        name: 'Campera Liviana Selección',
        category: 'ofertas',
        price: 29900,
        stock: 6,
        description: 'Últimas unidades con descuento especial de temporada.',
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=80',
        likes: 19,
        createdAt: 1733400005
    },
    {
        id: 'prod-6',
        name: 'Jean Clásico Corte Recto',
        category: 'ropa',
        price: 31500,
        stock: 7,
        description: 'Denim rígido resistente, calce cómodo para uso diario.',
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80',
        likes: 16,
        createdAt: 1733400006
    }
];

function getProducts() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS));
        if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
}

function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function getUserLikes() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKES));
        return Array.isArray(saved) ? saved : [];
    } catch (_) {
        return [];
    }
}

function saveUserLikes(likes) {
    localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
}

function getUserCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART));
        return Array.isArray(saved) ? saved : [];
    } catch (_) {
        return [];
    }
}

function saveUserCart(cart) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

function formatPrice(value) {
    return '$' + Number(value || 0).toLocaleString('es-AR');
}

/* =========================================
   0. CIERRE DEL MENÚ DESPLEGABLE
   ========================================= */
function initDropdownAutoClose() {
    const menuCheck = document.getElementById('menu-check');
    const navLinks = document.querySelectorAll('.nav__list .nav__link');
    if (!menuCheck || !navLinks.length) return;

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            menuCheck.checked = false;
        });
    });
}

/* =========================================
   1. INICIO: MENÚ ESCALONADO Y NOVEDADES DINÁMICAS
   ========================================= */
function initHomePage() {
    if (!document.body.classList.contains('home-page')) return;

    renderHomeNovedades();

    const nav = document.getElementById('mainNav');
    const menuCheck = document.getElementById('menu-check');
    const cardsSection = document.getElementById('cardsSection');
    const cardsContainer = document.getElementById('cardsContainer');
    const footer = document.getElementById('seccion-contactos');

    if (!cardsSection || !cardsContainer) return;

    const cards = Array.from(cardsContainer.querySelectorAll('.card'));
    let staggerTimers = [];
    let wasDockingTop = false;
    let baseSectionTop = cardsSection.getBoundingClientRect().top + window.scrollY - 20;

    const triggerStagger = (stepMs = 280) => {
        staggerTimers.forEach((id) => clearTimeout(id));
        staggerTimers = [];
        cards.forEach((card) => card.classList.remove('is-label-in'));

        cards.forEach((card, idx) => {
            const id = setTimeout(() => {
                card.classList.add('is-label-in');
            }, 120 + idx * stepMs);
            staggerTimers.push(id);
        });
    };

    const recalcBaseTop = () => {
        const isFixed = cardsContainer.classList.contains('is-following') ||
            cardsContainer.classList.contains('is-docking-top');
        if (!isFixed) {
            baseSectionTop = cardsSection.getBoundingClientRect().top + window.scrollY - 20;
        }
    };

    const handleScroll = () => {
        const scrollY = window.scrollY;
        const viewportBottom = scrollY + window.innerHeight;
        const docHeight = document.documentElement.scrollHeight;
        const footerTop = footer ? footer.getBoundingClientRect().top + scrollY : docHeight - 160;

        const isAtFooter = viewportBottom >= footerTop + 40 || viewportBottom >= docHeight - 30;
        const menuOpen = menuCheck ? menuCheck.checked : false;

        if (nav) {
            const hideNav = scrollY > 110 && !menuOpen && !isAtFooter;
            nav.classList.toggle('is-hidden-on-scroll', hideNav);
        }

        const nowDockingTop = isAtFooter && scrollY > 120;
        if (nowDockingTop && !wasDockingTop) {
            triggerStagger(220);
        }
        wasDockingTop = nowDockingTop;

        if (nowDockingTop) {
            cardsContainer.classList.remove('is-following');
            cardsContainer.classList.add('is-docking-top');
        } else if (scrollY >= baseSectionTop) {
            cardsContainer.classList.remove('is-docking-top');
            cardsContainer.classList.add('is-following');
        } else {
            cardsContainer.classList.remove('is-following', 'is-docking-top');
        }
    };

    if (menuCheck) menuCheck.addEventListener('change', handleScroll);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', () => {
        recalcBaseTop();
        handleScroll();
    });

    triggerStagger(280);
    handleScroll();
}

function renderHomeNovedades() {
    const container = document.getElementById('homeNewsMarquees');
    if (!container) return;

    // Ordenamos del más reciente al más antiguo
    const recentProducts = [...getProducts()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const half = Math.ceil(recentProducts.length / 2);
    const row1 = recentProducts.slice(0, half);
    const row2 = recentProducts.slice(half).length > 0 ? recentProducts.slice(half) : recentProducts;

    const buildRowHTML = (items, directionClass) => {
        const cardsMarkup = items.map((item) => `
            <a href="tarjetas/contenido.html" class="marquee-item">
                <img src="${item.image}" alt="${item.name}">
                <figcaption>
                    ${item.name}
                    <span class="marquee-item__price">${formatPrice(item.price)}</span>
                </figcaption>
            </a>
        `).join('');

        // Duplicamos para bucle infinito continuo
        return `
            <div class="marquee-row ${directionClass}">
                <div class="marquee-track">
                    ${cardsMarkup}
                    ${cardsMarkup}
                </div>
            </div>
        `;
    };

    container.innerHTML =
        buildRowHTML(row1, 'marquee-row--left') +
        buildRowHTML(row2, 'marquee-row--right');
}

/* =========================================
   2. CONTENIDO: FEED TIPO IG, FAVORITOS, CARRITO Y DUEÑO
   ========================================= */
function initContentStorePage() {
    if (!document.body.classList.contains('content-page')) return;

    const igFeed = document.getElementById('igFeed');
    const filterButtons = document.querySelectorAll('.filter-pill');
    const ownerPanel = document.getElementById('ownerPanel');
    const toggleOwnerBtn = document.getElementById('toggleOwnerPanelBtn');
    const closeOwnerBtn = document.getElementById('closeOwnerPanelBtn');
    const ownerForm = document.getElementById('ownerProductForm');
    const ownerStockList = document.getElementById('ownerStockList');

    const bagDrawer = document.getElementById('userBagDrawer');
    const bagBackdrop = document.getElementById('bagBackdrop');
    const openLikesBtn = document.getElementById('openLikesBtn');
    const openCartBtn = document.getElementById('openCartBtn');
    const closeBagDrawerBtn = document.getElementById('closeBagDrawerBtn');
    const drawerTabs = document.querySelectorAll('.drawer-tab');
    const bagDrawerBody = document.getElementById('bagDrawerBody');
    const bagDrawerFooter = document.getElementById('bagDrawerFooter');

    let activeCategory = 'todos';
    let activeDrawerTab = 'cart';
    let isOwnerUnlocked = false;

    const updateBadges = () => {
        const likes = getUserLikes();
        const cart = getUserCart();
        const totalCartUnits = cart.reduce((acc, item) => acc + item.qty, 0);

        const likesBadge = document.getElementById('likesCountBadge');
        const cartBadge = document.getElementById('cartCountBadge');
        const drawerLikes = document.getElementById('drawerLikesCount');
        const drawerCart = document.getElementById('drawerCartCount');

        if (likesBadge) likesBadge.textContent = likes.length;
        if (cartBadge) cartBadge.textContent = totalCartUnits;
        if (drawerLikes) drawerLikes.textContent = likes.length;
        if (drawerCart) drawerCart.textContent = totalCartUnits;
    };

    const renderFeed = () => {
        const products = getProducts().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        const likes = getUserLikes();

        const filtered = activeCategory === 'todos'
            ? products
            : products.filter((p) => p.category === activeCategory);

        if (!filtered.length) {
            igFeed.innerHTML = `<p class="subtitle">Todavía no hay productos cargados en este apartado.</p>`;
            return;
        }

        igFeed.innerHTML = filtered.map((prod) => {
            const isLiked = likes.includes(prod.id);
            const outOfStock = prod.stock <= 0;

            return `
                <article class="ig-post" data-id="${prod.id}">
                    <header class="ig-post__header">
                        <div class="ig-post__brand">
                            <img src="../assets/logo.svg" alt="Proyecto">
                            <span>Proyecto Oficial</span>
                        </div>
                        <span class="ig-post__tag">${prod.category}</span>
                    </header>

                    <div class="ig-post__media">
                        <img src="${prod.image}" alt="${prod.name}">
                        <span class="ig-post__stock-pill ${outOfStock ? 'is-out' : ''}">
                            ${outOfStock ? 'Sin stock' : `Stock: ${prod.stock}`}
                        </span>
                    </div>

                    <div class="ig-post__actions">
                        <button type="button" class="ig-like-btn ${isLiked ? 'is-liked' : ''}" data-action="like" data-id="${prod.id}" aria-label="Me gusta">
                            <i class="${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                            <span>${prod.likes || 0}</span>
                        </button>

                        <button type="button" class="ig-add-cart-btn" data-action="add-cart" data-id="${prod.id}" ${outOfStock ? 'disabled' : ''}>
                            <i class="fa-solid fa-cart-plus"></i>
                            <span>${outOfStock ? 'Agotado' : 'Añadir'}</span>
                        </button>
                    </div>

                    <div class="ig-post__body">
                        <div class="ig-post__title-row">
                            <h3 class="ig-post__title">${prod.name}</h3>
                            <span class="ig-post__price">${formatPrice(prod.price)}</span>
                        </div>
                        <p class="ig-post__desc">${prod.description}</p>
                    </div>
                </article>
            `;
        }).join('');
    };

    const renderOwnerStockList = () => {
        if (!ownerStockList) return;
        const products = getProducts().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        ownerStockList.innerHTML = products.map((prod) => `
            <div class="stock-row">
                <div class="stock-row__info">
                    <strong>${prod.name}</strong> (${prod.category}) — ${formatPrice(prod.price)}
                </div>
                <div class="stock-row__controls">
                    <button type="button" class="stock-btn" data-stock-action="dec" data-id="${prod.id}">-1</button>
                    <span><strong>Stock: ${prod.stock}</strong></span>
                    <button type="button" class="stock-btn" data-stock-action="inc" data-id="${prod.id}">+1</button>
                    <button type="button" class="stock-btn stock-btn--delete" data-stock-action="del" data-id="${prod.id}" title="Eliminar producto">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    };

    const renderBagDrawer = () => {
        const products = getProducts();
        const likes = getUserLikes();
        const cart = getUserCart();

        drawerTabs.forEach((tab) => {
            tab.classList.toggle('is-active', tab.dataset.tab === activeDrawerTab);
        });

        if (activeDrawerTab === 'likes') {
            const likedProducts = products.filter((p) => likes.includes(p.id));
            if (!likedProducts.length) {
                bagDrawerBody.innerHTML = `<p>Aún no le diste Me Gusta a ninguna prenda.</p>`;
            } else {
                bagDrawerBody.innerHTML = likedProducts.map((p) => `
                    <div class="bag-item">
                        <img src="${p.image}" alt="${p.name}">
                        <div class="bag-item__info">
                            <h5>${p.name}</h5>
                            <p>${formatPrice(p.price)}</p>
                        </div>
                        <button type="button" class="stock-btn" data-drawer-action="move-to-cart" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
                            + Carrito
                        </button>
                    </div>
                `).join('');
            }
            bagDrawerFooter.innerHTML = `<p style="margin:0;font-size:0.9rem;color:#555;">Tocá "+ Carrito" en tus favoritos para sumarlos a tu pedido.</p>`;
            return;
        }

        // Pestaña Carrito
        if (!cart.length) {
            bagDrawerBody.innerHTML = `<p>Tu carrito está vacío. Agregá prendas desde el catálogo.</p>`;
            bagDrawerFooter.innerHTML = '';
            return;
        }

        let total = 0;
        bagDrawerBody.innerHTML = cart.map((entry) => {
            const prod = products.find((p) => p.id === entry.id);
            if (!prod) return '';
            const subtotal = prod.price * entry.qty;
            total += subtotal;

            return `
                <div class="bag-item">
                    <img src="${prod.image}" alt="${prod.name}">
                    <div class="bag-item__info">
                        <h5>${prod.name}</h5>
                        <p>${formatPrice(prod.price)} x ${entry.qty} = ${formatPrice(subtotal)}</p>
                    </div>
                    <div class="stock-row__controls">
                        <button type="button" class="stock-btn" data-drawer-action="cart-dec" data-id="${prod.id}">-</button>
                        <span>${entry.qty}</span>
                        <button type="button" class="stock-btn" data-drawer-action="cart-inc" data-id="${prod.id}">+</button>
                    </div>
                </div>
            `;
        }).join('');

        bagDrawerFooter.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem;">
                <strong>Total estimado:</strong>
                <strong style="font-size:1.15rem;color:rgb(55,9,9);">${formatPrice(total)}</strong>
            </div>
            <a href="reserva.html" class="btn-submit" style="display:block;text-align:center;text-decoration:none;">
                Continuar a Reserva
            </a>
        `;
    };

    const openBagDrawer = (tabName) => {
        activeDrawerTab = tabName;
        renderBagDrawer();
        bagBackdrop.hidden = false;
        bagDrawer.classList.add('is-open');
        bagDrawer.setAttribute('aria-hidden', 'false');
    };

    const closeBagDrawer = () => {
        bagBackdrop.hidden = true;
        bagDrawer.classList.remove('is-open');
        bagDrawer.setAttribute('aria-hidden', 'true');
    };

    // Eventos de filtros por categoría
    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            activeCategory = btn.dataset.category;
            renderFeed();
        });
    });

    // Eventos en el feed (Me gusta y Añadir al carrito)
    igFeed.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;

        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const products = getProducts();
        const product = products.find((p) => p.id === id);
        if (!product) return;

        if (action === 'like') {
            let likes = getUserLikes();
            if (likes.includes(id)) {
                likes = likes.filter((item) => item !== id);
                product.likes = Math.max(0, (product.likes || 1) - 1);
            } else {
                likes.push(id);
                product.likes = (product.likes || 0) + 1;
            }
            saveUserLikes(likes);
            saveProducts(products);
            updateBadges();
            renderFeed();
        }

        if (action === 'add-cart') {
            if (product.stock <= 0) return;
            const cart = getUserCart();
            const existing = cart.find((item) => item.id === id);
            const currentQty = existing ? existing.qty : 0;

            if (currentQty >= product.stock) {
                alert('Alcanzaste el máximo de stock disponible para este producto.');
                return;
            }

            if (existing) {
                existing.qty += 1;
            } else {
                cart.push({ id, qty: 1 });
            }

            saveUserCart(cart);
            updateBadges();
            openBagDrawer('cart');
        }
    });

    // Eventos dentro del cajón de Carrito / Me Gusta
    bagDrawerBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-drawer-action]');
        if (!btn) return;

        const id = btn.dataset.id;
        const action = btn.dataset.drawerAction;
        const products = getProducts();
        const prod = products.find((p) => p.id === id);
        let cart = getUserCart();

        if (action === 'move-to-cart' && prod && prod.stock > 0) {
            const existing = cart.find((c) => c.id === id);
            if (existing) {
                if (existing.qty < prod.stock) existing.qty += 1;
            } else {
                cart.push({ id, qty: 1 });
            }
            saveUserCart(cart);
            updateBadges();
            activeDrawerTab = 'cart';
            renderBagDrawer();
        }

        if (action === 'cart-inc' && prod) {
            const existing = cart.find((c) => c.id === id);
            if (existing && existing.qty < prod.stock) {
                existing.qty += 1;
                saveUserCart(cart);
                updateBadges();
                renderBagDrawer();
            }
        }

        if (action === 'cart-dec') {
            const existing = cart.find((c) => c.id === id);
            if (existing) {
                existing.qty -= 1;
                if (existing.qty <= 0) {
                    cart = cart.filter((c) => c.id !== id);
                }
                saveUserCart(cart);
                updateBadges();
                renderBagDrawer();
            }
        }
    });

    if (openLikesBtn) openLikesBtn.addEventListener('click', () => openBagDrawer('likes'));
    if (openCartBtn) openCartBtn.addEventListener('click', () => openBagDrawer('cart'));
    if (closeBagDrawerBtn) closeBagDrawerBtn.addEventListener('click', closeBagDrawer);
    if (bagBackdrop) bagBackdrop.addEventListener('click', closeBagDrawer);

    drawerTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            activeDrawerTab = tab.dataset.tab;
            renderBagDrawer();
        });
    });

    // Acceso y gestión del Modo Dueño
    if (toggleOwnerBtn) {
        toggleOwnerBtn.addEventListener('click', () => {
            if (!isOwnerUnlocked) {
                const pin = prompt('Ingresá la clave de dueño para administrar productos y stock (clave demo: 1234):');
                if (pin !== OWNER_PIN) {
                    if (pin !== null) alert('Clave incorrecta.');
                    return;
                }
                isOwnerUnlocked = true;
            }
            ownerPanel.hidden = !ownerPanel.hidden;
            if (!ownerPanel.hidden) renderOwnerStockList();
        });
    }

    if (closeOwnerBtn) {
        closeOwnerBtn.addEventListener('click', () => {
            ownerPanel.hidden = true;
        });
    }

    if (ownerForm) {
        ownerForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('prodName').value.trim();
            const category = document.getElementById('prodCategory').value;
            const price = parseFloat(document.getElementById('prodPrice').value) || 0;
            const stock = parseInt(document.getElementById('prodStock').value, 10) || 0;
            const description = document.getElementById('prodDesc').value.trim();
            const fileInput = document.getElementById('prodImageFile');
            const urlInput = document.getElementById('prodImageUrl').value.trim();

            const finalizeProduct = (imageSrc) => {
                const products = getProducts();
                products.unshift({
                    id: 'prod-' + Date.now(),
                    name,
                    category,
                    price,
                    stock,
                    description,
                    image: imageSrc || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=700&q=80',
                    likes: 0,
                    createdAt: Date.now()
                });
                saveProducts(products);
                ownerForm.reset();
                renderFeed();
                renderOwnerStockList();
                alert('¡Producto publicado en el catálogo y en Novedades!');
            };

            if (fileInput && fileInput.files && fileInput.files[0]) {
                const reader = new FileReader();
                reader.onload = () => finalizeProduct(reader.result);
                reader.readAsDataURL(fileInput.files[0]);
            } else {
                finalizeProduct(urlInput);
            }
        });
    }

    if (ownerStockList) {
        ownerStockList.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-stock-action]');
            if (!btn) return;

            const id = btn.dataset.id;
            const action = btn.dataset.stockAction;
            let products = getProducts();
            const target = products.find((p) => p.id === id);
            if (!target) return;

            if (action === 'inc') target.stock += 1;
            if (action === 'dec') target.stock = Math.max(0, target.stock - 1);
            if (action === 'del') {
                products = products.filter((p) => p.id !== id);
            }

            saveProducts(products);
            renderOwnerStockList();
            renderFeed();
        });
    }

    updateBadges();
    renderFeed();
}