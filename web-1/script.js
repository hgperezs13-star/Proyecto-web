document.addEventListener('DOMContentLoaded', () => {
    initDropdownAutoClose();
    initHomePage();
    initContentStorePage();
    initHowToPage();
    initReservaPage();
    initBranchesAccountPage();
});

/* =========================================
   ALMACÉN COMPARTIDO (PRODUCTOS, LIKES, CARRITO, COMPRAS Y CUENTA)
   ========================================= */
const STORAGE_KEYS = {
    PRODUCTS: 'proyecto_web_products_v1',
    LIKES: 'proyecto_web_likes_v1',
    CART: 'proyecto_web_cart_v1',
    PURCHASES: 'proyecto_web_purchases_v1',
    CLIENT_ACCOUNT: 'proyecto_web_client_account_v1'
};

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

function getUserPurchases() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.PURCHASES));
        return Array.isArray(saved) ? saved : [];
    } catch (_) {
        return [];
    }
}

function saveUserPurchases(purchases) {
    localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(purchases));
}

function getClientAccount() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIENT_ACCOUNT)) || null;
    } catch (_) {
        return null;
    }
}

function saveClientAccount(account) {
    localStorage.setItem(STORAGE_KEYS.CLIENT_ACCOUNT, JSON.stringify(account));
}

function formatPrice(value) {
    return '$' + Number(value || 0).toLocaleString('es-AR');
}

/* =========================================
   ALGORITMO PERSONALIZADO SEGÚN GUSTOS
   ========================================= */
function getPersonalizedRecommendations() {
    const products = getProducts();
    const likes = getUserLikes();
    const cart = getUserCart();
    const purchases = getUserPurchases();
    const account = getClientAccount();

    const categoryScores = {
        ropa: 0,
        accesorios: 0,
        combos: 0,
        ofertas: 0
    };

    if (account?.preferredCategory && categoryScores[account.preferredCategory] !== undefined) {
        categoryScores[account.preferredCategory] += 3;
    }

    likes.forEach((id) => {
        const prod = products.find((p) => p.id === id);
        if (prod && categoryScores[prod.category] !== undefined) {
            categoryScores[prod.category] += 2;
        }
    });

    cart.forEach((item) => {
        const prod = products.find((p) => p.id === item.id);
        if (prod && categoryScores[prod.category] !== undefined) {
            categoryScores[prod.category] += 2 * (item.qty || 1);
        }
    });

    purchases.forEach((item) => {
        const prod = products.find((p) => p.id === item.id);
        if (prod && categoryScores[prod.category] !== undefined) {
            categoryScores[prod.category] += 3 * (item.qty || 1);
        }
    });

    const sortedCategories = Object.entries(categoryScores)
        .sort((a, b) => b[1] - a[1])
        .map(([cat]) => cat);

    const topCategories = sortedCategories.slice(0, 2);

    const rankedProducts = [...products]
        .map((prod) => {
            const catScore = categoryScores[prod.category] || 0;
            const likeBoost = likes.includes(prod.id) ? -1 : 0;
            const popularityBoost = (prod.likes || 0) * 0.05;
            return {
                ...prod,
                score: catScore + likeBoost + popularityBoost
            };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 4);

    return {
        topCategories,
        categoryScores,
        recommendations: rankedProducts
    };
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
        if (!igFeed) return;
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
        if (!bagDrawerBody || !bagDrawerFooter) return;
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
        if (!bagDrawer || !bagBackdrop) return;
        activeDrawerTab = tabName;
        renderBagDrawer();
        bagBackdrop.hidden = false;
        bagDrawer.classList.add('is-open');
        bagDrawer.setAttribute('aria-hidden', 'false');
    };

    const closeBagDrawer = () => {
        if (!bagDrawer || !bagBackdrop) return;
        bagBackdrop.hidden = true;
        bagDrawer.classList.remove('is-open');
        bagDrawer.setAttribute('aria-hidden', 'true');
    };

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            activeCategory = btn.dataset.category;
            renderFeed();
        });
    });

    if (igFeed) {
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
    }

    if (bagDrawerBody) {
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
    }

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
            if (ownerPanel) {
                ownerPanel.hidden = !ownerPanel.hidden;
                if (!ownerPanel.hidden) renderOwnerStockList();
            }
        });
    }

    if (closeOwnerBtn && ownerPanel) {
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

/* =========================================
3. CÓMO PEDIR: LUCES APAGADAS, ENERGÍA Y DESPLIEGUE
   ========================================= */
function initHowToPage() {
    if (!document.body.classList.contains('howto-body')) return;

    const beam = document.getElementById('energyBeam');
    const steps = Array.from(document.querySelectorAll('.step-module'));
    const revealWrap = document.getElementById('revealWrap');
    const openDrawerBtn = document.getElementById('revealBtn');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');
    const drawer = document.getElementById('contentDrawer');

    if (beam) beam.style.height = '0%';
    steps.forEach((step) => step.classList.remove('is-powered'));

    setTimeout(() => {
        document.body.classList.add('lights-off');
    }, 200);

    const beamHeights = ['20%', '60%', '100%'];
    let sequenceStarted = false;

    const showFloatingButton = () => {
        if (revealWrap) revealWrap.classList.add('is-ready');
    };

    const runStepSequence = async () => {
        if (sequenceStarted || !steps.length) return;
        sequenceStarted = true;

        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

        for (let i = 0; i < steps.length; i++) {
            // Estira el haz de energía hasta el módulo actual
            if (beam) {
                beam.style.height = beamHeights[i] || '100%';
            }

            // Enciende el módulo actual
            steps[i].classList.add('is-powered');

            // Permanece 1 segundo en este módulo antes de bajar al siguiente
            await wait(1000);
        }

        showFloatingButton();
    };

    // Inicia la secuencia tras apagar las luces
    setTimeout(runStepSequence, 700);

    // Respaldo si el usuario baja rápido con el scroll
    window.addEventListener('scroll', () => {
        const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 100;
        if (nearBottom) {
            steps.forEach((step) => step.classList.add('is-powered'));
            if (beam) beam.style.height = '100%';
            showFloatingButton();
        }
    }, { passive: true });

    const openDrawer = () => {
        if (!drawer) return;
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        if (openDrawerBtn) openDrawerBtn.setAttribute('aria-expanded', 'true');
    };

    const closeDrawer = () => {
        if (!drawer) return;
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        if (openDrawerBtn) openDrawerBtn.setAttribute('aria-expanded', 'false');
    };

    if (openDrawerBtn) openDrawerBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeDrawer();
    });
}

/* =========================================
4. RESERVAS: MAPA DE ARGENTINA + CARRITO + FORMULARIO
   ========================================= */
function initReservaPage() {
    const mapElement = document.getElementById('argentinaMap');
    const orderForm = document.getElementById('orderForm');
    if (!mapElement && !orderForm) return;

    const branches = [
        { id: 'caba', name: 'CABA - Palermo', address: 'Av. Santa Fe 3450, CABA', hours: 'Lun a Sáb 10:00 a 20:00', coords: [-34.5889, -58.4106] },
        { id: 'cordoba', name: 'Córdoba - Nueva Córdoba', address: 'Bv. Chacabuco 520, Córdoba', hours: 'Lun a Sáb 09:30 a 20:00', coords: [-31.4258, -64.1846] },
        { id: 'rosario', name: 'Rosario - Centro', address: 'Córdoba 1480, Rosario, Santa Fe', hours: 'Lun a Sáb 09:30 a 19:30', coords: [-32.9468, -60.6454] },
        { id: 'mendoza', name: 'Mendoza - Ciudad', address: 'Av. San Martín 1120, Mendoza', hours: 'Lun a Sáb 10:00 a 19:30', coords: [-32.8895, -68.8458] },
        { id: 'laplata', name: 'La Plata - Centro', address: 'Calle 7 nº 890, La Plata, Buenos Aires', hours: 'Lun a Sáb 10:00 a 19:30', coords: [-34.9205, -57.9536] }
    ];

    const branchSelect = document.getElementById('branch');
    const infoBox = document.getElementById('selectedBranchInfo');
    const pillsContainer = document.getElementById('branchesPills');
    const productsInput = document.getElementById('products');
    const cartSummaryBox = document.getElementById('cartReservationSummary');

    const cart = getUserCart();
    const products = getProducts();
    if (cart.length && productsInput) {
        const summaryLines = cart
            .map((item) => {
                const prod = products.find((p) => p.id === item.id);
                return prod ? `${prod.name} x${item.qty}` : null;
            })
            .filter(Boolean);

        if (summaryLines.length && !productsInput.value.trim()) {
            productsInput.value = summaryLines.join(', ');
        }
        if (cartSummaryBox) {
            const total = cart.reduce((sum, item) => {
                const prod = products.find((p) => p.id === item.id);
                return sum + (prod ? prod.price * item.qty : 0);
            }, 0);
            cartSummaryBox.innerHTML = `<strong>Carrito cargado (${summaryLines.join(' · ')}):</strong> Total estimado ${formatPrice(total)}`;
        }
    }

    let map = null;
    const markers = {};

    const selectBranch = (branchId, zoomToBranch = true) => {
        const branch = branches.find((b) => b.id === branchId) || branches[0];
        if (!branch) return;

        if (branchSelect) branchSelect.value = branch.name;
        if (infoBox) {
            infoBox.innerHTML = `<strong>${branch.name}:</strong> ${branch.address} — <em>${branch.hours}</em>`;
        }

        if (pillsContainer) {
            pillsContainer.querySelectorAll('.branch-pill').forEach((pill) => {
                pill.classList.toggle('is-active', pill.dataset.branchId === branch.id);
            });
        }

        if (map && zoomToBranch) {
            map.setView(branch.coords, 13, { animate: true });
            if (markers[branch.id]) markers[branch.id].openPopup();
        }
    };

    if (pillsContainer) {
        pillsContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.branch-pill');
            if (!pill) return;
            selectBranch(pill.dataset.branchId, true);
        });
    }

    if (branchSelect) {
        branchSelect.addEventListener('change', () => {
            const matched = branches.find((b) => b.name === branchSelect.value);
            if (matched) selectBranch(matched.id, true);
        });
    }

    if (mapElement && typeof L !== 'undefined') {
        map = L.map('argentinaMap', { scrollWheelZoom: false }).setView([-33.4, -63.6], 5);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(map);

        const maroonIcon = L.divIcon({
            className: 'custom-branch-pin',
            html: '<div style="width:18px;height:18px;border-radius:50%;background:rgb(55,9,9);border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.45);"></div>',
            iconSize: [18, 18],
            iconAnchor: [9, 9]
        });

        branches.forEach((branch) => {
            const marker = L.marker(branch.coords, { icon: maroonIcon }).addTo(map);
            marker.bindPopup(`<strong>${branch.name}</strong><br>${branch.address}<br><small>${branch.hours}</small>`);
            marker.on('click', () => selectBranch(branch.id, false));
            markers[branch.id] = marker;
        });
    }

    selectBranch('caba', false);

    if (orderForm) {
        const feedback = document.getElementById('formFeedback');
        const whatsappBusinessNumber = '5491100000000';

        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('clientName').value.trim();
            const phone = document.getElementById('clientPhone').value.trim();
            const branch = document.getElementById('branch').value;
            const deliveryType = document.getElementById('deliveryType').value;
            const paymentMethod = document.getElementById('paymentMethod').value;
            const productsText = document.getElementById('products').value.trim();
            const notes = document.getElementById('notes').value.trim();

            if (!name || !phone || !branch || !deliveryType || !paymentMethod || !productsText) {
                if (feedback) {
                    feedback.style.color = '#b91c1c';
                    feedback.textContent = 'Por favor, completá todos los campos obligatorios.';
                }
                return;
            }

            const currentCart = getUserCart();
            const allProducts = getProducts();
            const purchases = getUserPurchases();

            if (currentCart.length) {
                currentCart.forEach((entry) => {
                    const prod = allProducts.find((p) => p.id === entry.id);
                    if (prod) {
                        prod.stock = Math.max(0, prod.stock - entry.qty);
                        purchases.push({
                            id: prod.id,
                            name: prod.name,
                            category: prod.category,
                            price: prod.price,
                            qty: entry.qty,
                            branch,
                            date: new Date().toLocaleDateString('es-AR')
                        });
                    }
                });
                saveProducts(allProducts);
                saveUserPurchases(purchases);
                saveUserCart([]);
            }

            const message = [
                'Hola! Quiero confirmar una reserva:',
                `• Nombre: ${name}`,
                `• Teléfono: ${phone}`,
                `• Sucursal: ${branch}`,
                `• Entrega: ${deliveryType}`,
                `• Pago: ${paymentMethod}`,
                `• Productos: ${productsText}`,
                notes ? `• Notas: ${notes}` : null
            ].filter(Boolean).join('\n');

            const waUrl = `https://wa.me/${whatsappBusinessNumber}?text=${encodeURIComponent(message)}`;

            if (feedback) {
                feedback.style.color = '#15803d';
                feedback.innerHTML = `
                    ¡Reserva registrada! Stock actualizado y guardada en tu historial.<br>
                    <a class="whatsapp-confirm-link" href="${waUrl}" target="_blank" rel="noopener noreferrer">
                        <i class="fa-brands fa-whatsapp"></i> Enviar reserva por WhatsApp
                    </a>
                `;
            }
        });
    }
}

/* =========================================
5. SUCURSALES: CUENTA DE CLIENTE, HISTORIAL Y ALGORITMO
   ========================================= */
function initBranchesAccountPage() {
    if (!document.body.classList.contains('branches-page-body')) return;

    const form = document.getElementById('clientAccountForm');
    const summaryContainer = document.getElementById('clientAccountSummary');
    const savedSection = document.getElementById('clientSavedActivity');

    const renderAccountUI = () => {
        const account = getClientAccount();
        const products = getProducts();
        const likes = getUserLikes();
        const purchases = getUserPurchases();
        const algo = getPersonalizedRecommendations();

        if (!summaryContainer) return;

        if (!account) {
            summaryContainer.innerHTML = `
                <div class="client-badge-box">
                    <div>
                        <strong>Estado:</strong> Visitante sin cuenta
                    </div>
                    <span class="client-code">CREÁ TU CUENTA</span>
                </div>
                <p class="account-card__desc">
                    Completá el formulario para activar tu perfil de <strong>Cliente</strong>: guardá tus likes y compras, recibí recomendaciones según tus gustos y quedá registrado para beneficios o seguimiento de inconvenientes.
                </p>
            `;
        } else {
            summaryContainer.innerHTML = `
                <div class="client-badge-box">
                    <div>
                        <strong>Cliente:</strong> ${account.name}
                    </div>
                    <span class="client-code">${account.clientCode}</span>
                </div>
                <p class="account-card__desc">
                    <strong>Correo / Tel:</strong> ${account.contact}<br>
                    <strong>Sucursal preferida:</strong> ${account.branch}<br>
                    <strong>Estado empresa:</strong> Cliente verificado (elegible para beneficios y soporte prioritario)
                </p>
                <div class="algo-box">
                    <strong>Algoritmo personalizado según tus gustos:</strong>
                    <div class="algo-tags">
                        ${algo.topCategories.map((cat) => `<span class="algo-tag">Afinidad: ${cat.toUpperCase()}</span>`).join('')}
                    </div>
                </div>
            `;
        }

        if (savedSection) {
            const likedItems = products.filter((p) => likes.includes(p.id));

            savedSection.innerHTML = `
                <h3><i class="fa-solid fa-sparkles"></i> Recomendaciones para vos (Algoritmo)</h3>
                <div class="saved-mini-grid">
                    ${algo.recommendations.map((rec) => `
                        <div class="saved-mini-card">
                            <img src="${rec.image}" alt="${rec.name}">
                            <p class="saved-mini-card__title">${rec.name}</p>
                            <p class="saved-mini-card__meta">${rec.category.toUpperCase()} · ${formatPrice(rec.price)}</p>
                        </div>
                    `).join('')}
                </div>

                <h3 style="margin-top:1.5rem;"><i class="fa-solid fa-heart"></i> Tus Me Gusta guardados (${likedItems.length})</h3>
                <div class="saved-mini-grid">
                    ${likedItems.length ? likedItems.map((item) => `
                        <div class="saved-mini-card">
                            <img src="${item.image}" alt="${item.name}">
                            <p class="saved-mini-card__title">${item.name}</p>
                            <p class="saved-mini-card__meta">${formatPrice(item.price)}</p>
                        </div>
                    `).join('') : '<p class="account-card__desc">Todavía no guardaste Me Gusta en Contenido.</p>'}
                </div>

                <h3 style="margin-top:1.5rem;"><i class="fa-solid fa-bag-shopping"></i> Historial de compras / reservas (${purchases.length})</h3>
                <div class="saved-mini-grid">
                    ${purchases.length ? purchases.map((p) => `
                        <div class="saved-mini-card">
                            <p class="saved-mini-card__title">${p.name} (x${p.qty})</p>
                            <p class="saved-mini-card__meta">${p.branch} · ${p.date || ''}</p>
                            <p class="saved-mini-card__meta">${formatPrice(p.price * p.qty)}</p>
                        </div>
                    `).join('') : '<p class="account-card__desc">Todavía no registraste reservas o compras.</p>'}
                </div>
            `;
        }
    };

    if (form) {
        const existing = getClientAccount();
        if (existing) {
            const nameEl = document.getElementById('accName');
            const contactEl = document.getElementById('accContact');
            const branchEl = document.getElementById('accBranch');
            const prefEl = document.getElementById('accPreferredCategory');
            if (nameEl) nameEl.value = existing.name || '';
            if (contactEl) contactEl.value = existing.contact || '';
            if (branchEl) branchEl.value = existing.branch || 'CABA - Palermo';
            if (prefEl) prefEl.value = existing.preferredCategory || 'ropa';
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('accName').value.trim();
            const contact = document.getElementById('accContact').value.trim();
            const branch = document.getElementById('accBranch').value;
            const preferredCategory = document.getElementById('accPreferredCategory').value;

            if (!name || !contact) return;

            const prev = getClientAccount();
            const clientCode = prev?.clientCode || ('CLI-' + Math.floor(100000 + Math.random() * 900000));

            saveClientAccount({
                name,
                contact,
                branch,
                preferredCategory,
                clientCode
            });

            renderAccountUI();
            alert('¡Cuenta de cliente guardada y sincronizada!');
        });
    }

    renderAccountUI();
}