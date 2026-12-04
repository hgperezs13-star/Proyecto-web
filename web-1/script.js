document.addEventListener('DOMContentLoaded', () => {
    initHowToPage();
    initReservaPage();
    initHomePage();
});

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

            // Reemplazá este número por el WhatsApp real de tu negocio (código país + área + número)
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
   3. INICIO (TARJETAS FLOTANTES Y MENÚ)
   ========================================= */
function initHomePage() {
    if (!document.body.classList.contains('home-page')) return;

    const nav = document.querySelector('.nav');
    const menuCheck = document.getElementById('menu-check');
    const cardsSection = document.querySelector('.cards-section');
    const cardsContainer = document.querySelector('.cards-container');
    const footer = document.getElementById('seccion-contactos');

    if (!cardsSection || !cardsContainer) return;

    let baseSectionTop = cardsSection.getBoundingClientRect().top + window.scrollY - 20;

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

        if (isAtFooter && scrollY > 120) {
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

    handleScroll();
}