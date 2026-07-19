const app = document.querySelector('#app');
const toast = document.querySelector('#toast');
const logoutButton = document.querySelector('#logoutButton');

const state = {
    session: PortalApi.getSession(),
    tab: 'overview',
    data: {
        properties: [],
        users: [],
        agencies: [],
        consultations: [],
        deletionRequests: [],
        moderators: []
    }
};

const role = () => state.session?.role;

const notify = (message) => {
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2800);
};

const page = () => window.location.hash.replace('#', '') || 'home';

const renderHome = () => {
    app.innerHTML = `
        <section class="hero">
            <div class="hero-inner">
                <div class="hero-copy stack">
                    <span class="hero-eyebrow">Plataforma de gesti&oacute;n inmobiliaria</span>
                    <h1>Un panel para cada rol de tu inmobiliaria</h1>
                    <p>Clientes, agentes, moderadores y administradores trabajan desde interfaces dedicadas, pensadas para su d&iacute;a a d&iacute;a.</p>
                    <div class="hero-actions">
                        <a class="primary" href="#dashboard">Entrar al panel <span aria-hidden="true">&rarr;</span></a>
                        <a class="hero-outline" href="#privacy">Ver privacidad</a>
                    </div>
                    <div class="hero-roles" aria-label="Roles disponibles">
                        <div class="hero-role"><span class="role-mark" aria-hidden="true">CL</span><span>Clientes</span></div>
                        <div class="hero-role"><span class="role-mark" aria-hidden="true">AG</span><span>Agentes</span></div>
                        <div class="hero-role"><span class="role-mark" aria-hidden="true">MO</span><span>Moderadores</span></div>
                        <div class="hero-role"><span class="role-mark" aria-hidden="true">AD</span><span>Administradores</span></div>
                    </div>
                </div>
            </div>
        </section>
    `;
};

const renderPrivacy = () => {
    app.innerHTML = `
        <section class="section stack">
            <h2>Politica de privacidad</h2>
            <div class="panel stack">
                <p>El portal recopila datos de identificacion, contacto, credenciales protegidas y registros asociados a propiedades, favoritos y consultas.</p>
                <p>La informacion se usa para autenticar usuarios, gestionar publicaciones, responder consultas y mantener trazabilidad de acciones relevantes.</p>
                <p>Las contrasenas se almacenan con hash y las rutas privadas se protegen con token. Los usuarios pueden solicitar desregistro desde la app movil o esta pagina web.</p>
                <p>Algunos registros pueden conservarse desactivados por razones tecnicas, seguridad o auditoria, sin permitir acceso operativo a la cuenta eliminada.</p>
            </div>
        </section>
    `;
};

const renderDeleteAccount = () => {
    app.innerHTML = `
        <section class="section stack">
            <h2>Solicitud de eliminacion de cuenta</h2>
            <form id="deleteAccountForm" class="panel stack">
                <div class="form-grid">
                    <div class="field">
                        <label>Email</label>
                        <input name="email" type="email" required>
                    </div>
                    <div class="field">
                        <label>RUT opcional</label>
                        <input name="rut">
                    </div>
                </div>
                <div class="field">
                    <label>Motivo opcional</label>
                    <textarea name="reason"></textarea>
                </div>
                <input name="requestedFrom" type="hidden" value="web">
                <button class="primary" type="submit">Enviar solicitud</button>
            </form>
        </section>
    `;
};

const loginTemplate = () => `
    <section class="section">
        <form id="loginForm" class="panel stack">
            <h2>Ingreso web</h2>
            <p class="muted">Solo Admin y Moderador deben acceder a este panel.</p>
            <div class="form-grid">
                <div class="field">
                    <label>Email</label>
                    <input name="email" type="email" required>
                </div>
                <div class="field">
                    <label>Contrasena</label>
                    <input name="password" type="password" required>
                </div>
            </div>
            <button class="primary" type="submit">Iniciar sesion</button>
        </form>
    </section>
`;

const loadDashboardData = async () => {
    const calls = [
        PortalApi.properties.list(),
        PortalApi.consultations.list()
    ];

    if (role() === 'Admin') {
        calls.push(PortalApi.users.list());
        calls.push(PortalApi.agencies.list());
        calls.push(PortalApi.accountDeletion.list());
        calls.push(PortalApi.admin.moderators());
    } else {
        calls.push(PortalApi.agencies.list());
    }

    const results = await Promise.allSettled(calls);
    state.data.properties = results[0].status === 'fulfilled' ? results[0].value.properties || [] : [];
    state.data.consultations = results[1].status === 'fulfilled' ? results[1].value.consultations || [] : [];

    if (role() === 'Admin') {
        state.data.users = results[2].status === 'fulfilled' ? results[2].value.users || [] : [];
        state.data.agencies = results[3].status === 'fulfilled' ? results[3].value.agencies || [] : [];
        state.data.deletionRequests = results[4].status === 'fulfilled' ? results[4].value.requests || [] : [];
        state.data.moderators = results[5].status === 'fulfilled' ? results[5].value.data || [] : [];
    } else {
        state.data.agencies = results[2].status === 'fulfilled' ? results[2].value.agencies || [] : [];
    }
};

const rows = (items, mapper, empty = 'Sin registros') => {
    if (!items.length) return `<tr><td colspan="6" class="muted">${empty}</td></tr>`;
    return items.map(mapper).join('');
};

const overviewTemplate = () => `
    <div class="grid">
        <article class="card metric">
            <span class="muted">Propiedades</span>
            <strong>${state.data.properties.length}</strong>
        </article>
        <article class="card metric">
            <span class="muted">Consultas</span>
            <strong>${state.data.consultations.length}</strong>
        </article>
        <article class="card metric">
            <span class="muted">Agencias</span>
            <strong>${state.data.agencies.length}</strong>
        </article>
    </div>
`;

const usersTemplate = () => `
    <div class="panel stack">
        <h2>Usuarios</h2>
        <table class="table">
            <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th>Rol</th><th>Activo</th></tr></thead>
            <tbody>
                ${rows(state.data.users, (user) => `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.name} ${user.lastName}</td>
                        <td>${user.email}</td>
                        <td><span class="pill">${user.role?.name || user.roleId}</span></td>
                        <td>${user.isActive ? 'Si' : 'No'}</td>
                    </tr>
                `)}
            </tbody>
        </table>
    </div>
`;

const agenciesTemplate = () => `
    <div class="grid">
        ${role() === 'Admin' ? `
            <form id="agencyForm" class="card stack">
                <h3>Nueva agencia</h3>
                <div class="field"><label>Nombre</label><input name="name" required></div>
                <div class="field"><label>RUT agencia</label><input name="agencyRut" required></div>
                <div class="field"><label>Email contacto</label><input name="contactEmail" type="email" required></div>
                <div class="field"><label>Telefono</label><input name="phone"></div>
                <button class="secondary" type="submit">Crear agencia</button>
            </form>
        ` : ''}
        <div class="card ${role() === 'Admin' ? 'wide' : 'full'} stack">
            <h2>Agencias</h2>
            <table class="table">
                <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th>Ciudad</th><th>Activa</th></tr></thead>
                <tbody>
                    ${rows(state.data.agencies, (agency) => `
                        <tr>
                            <td>${agency.id}</td>
                            <td>${agency.name}</td>
                            <td>${agency.contactEmail}</td>
                            <td>${agency.city || '-'}</td>
                            <td>${agency.isActive ? 'Si' : 'No'}</td>
                        </tr>
                    `)}
                </tbody>
            </table>
        </div>
    </div>
`;

const propertiesTemplate = () => `
    <div class="panel stack">
        <h2>Propiedades</h2>
        <table class="table">
            <thead><tr><th>ID</th><th>Titulo</th><th>Operacion</th><th>Estado</th><th>Agente</th></tr></thead>
            <tbody>
                ${rows(state.data.properties, (property) => `
                    <tr>
                        <td>${property.id}</td>
                        <td>${property.title}</td>
                        <td>${property.operationType}</td>
                        <td><span class="pill">${property.status}</span></td>
                        <td>${property.agent?.email || property.agentId}</td>
                    </tr>
                `)}
            </tbody>
        </table>
    </div>
`;

const consultationsTemplate = () => `
    <div class="panel stack">
        <h2>Consultas</h2>
        <table class="table">
            <thead><tr><th>ID</th><th>Propiedad</th><th>Cliente</th><th>Estado</th><th>Mensaje</th></tr></thead>
            <tbody>
                ${rows(state.data.consultations, (consultation) => `
                    <tr>
                        <td>${consultation.id}</td>
                        <td>${consultation.property?.title || consultation.propertyId}</td>
                        <td>${consultation.client?.email || consultation.clientId}</td>
                        <td><span class="pill">${consultation.status}</span></td>
                        <td>${consultation.message}</td>
                    </tr>
                `)}
            </tbody>
        </table>
    </div>
`;

const deletionRequestsTemplate = () => `
    <div class="panel stack">
        <h2>Desregistro</h2>
        <table class="table">
            <thead><tr><th>ID</th><th>Email</th><th>Origen</th><th>Estado</th><th>Accion</th></tr></thead>
            <tbody>
                ${rows(state.data.deletionRequests, (request) => `
                    <tr>
                        <td>${request.id}</td>
                        <td>${request.email}</td>
                        <td>${request.requestedFrom}</td>
                        <td><span class="pill">${request.status}</span></td>
                        <td>
                            <button class="outline" data-request="${request.id}" data-status="reviewed">Revisar</button>
                            <button class="danger" data-request="${request.id}" data-status="completed">Completar</button>
                        </td>
                    </tr>
                `)}
            </tbody>
        </table>
    </div>
`;

const dashboardBody = () => {
    if (state.tab === 'overview') return overviewTemplate();
    if (state.tab === 'users') return usersTemplate();
    if (state.tab === 'agencies') return agenciesTemplate();
    if (state.tab === 'properties') return propertiesTemplate();
    if (state.tab === 'consultations') return consultationsTemplate();
    if (state.tab === 'deletion') return deletionRequestsTemplate();
    return overviewTemplate();
};

const renderDashboard = async () => {
    if (!state.session) {
        app.innerHTML = loginTemplate();
        return;
    }

    if (!['Admin', 'Moderator'].includes(role())) {
        app.innerHTML = `
            <section class="section">
                <div class="panel stack">
                    <h2>Rol no permitido</h2>
                    <p class="muted">La plataforma web es exclusiva para Admin y Moderador. Cliente y Agente deben usar la aplicacion Expo.</p>
                </div>
            </section>
        `;
        return;
    }

    await loadDashboardData();

    const adminTabs = [
        ['overview', 'Resumen'],
        ['users', 'Usuarios'],
        ['agencies', 'Agencias'],
        ['properties', 'Propiedades'],
        ['consultations', 'Consultas'],
        ['deletion', 'Desregistro']
    ];

    const moderatorTabs = [
        ['overview', 'Resumen'],
        ['agencies', 'Mi agencia'],
        ['properties', 'Propiedades'],
        ['consultations', 'Consultas']
    ];

    const tabs = role() === 'Admin' ? adminTabs : moderatorTabs;

    app.innerHTML = `
        <section class="section">
            <div class="toolbar">
                <div>
                    <h2>Panel ${role()}</h2>
                    <p class="muted">${state.session.user.email}</p>
                </div>
                <div class="tabs">
                    ${tabs.map(([tab, label]) => `<button class="tab ${state.tab === tab ? 'active' : ''}" data-tab="${tab}">${label}</button>`).join('')}
                </div>
            </div>
            ${dashboardBody()}
        </section>
    `;
};

const render = async () => {
    const currentPage = page();

    document.body.classList.toggle('home-page', currentPage === 'home');
    document.querySelectorAll('.site-nav a').forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentPage}`);
    });
    logoutButton.classList.toggle('hidden', !state.session);

    try {
        if (currentPage === 'home') renderHome();
        if (currentPage === 'privacy') renderPrivacy();
        if (currentPage === 'delete-account') renderDeleteAccount();
        if (currentPage === 'dashboard') await renderDashboard();
    } catch (error) {
        app.innerHTML = `<section class="section"><div class="panel">${error.message}</div></section>`;
    }
};

document.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const payload = Object.fromEntries(new FormData(form).entries());

    try {
        if (form.id === 'loginForm') {
            state.session = await PortalApi.login(payload.email, payload.password);
            notify('Sesion iniciada');
        }

        if (form.id === 'deleteAccountForm') {
            await PortalApi.accountDeletion.create(payload);
            form.reset();
            notify('Solicitud enviada');
        }

        if (form.id === 'agencyForm') {
            await PortalApi.agencies.create(payload);
            notify('Agencia creada');
        }

        await render();
    } catch (error) {
        notify(error.message);
    }
});

document.addEventListener('click', async (event) => {
    const tab = event.target.closest('[data-tab]');
    const requestAction = event.target.closest('[data-request]');

    if (tab) {
        state.tab = tab.dataset.tab;
        await render();
    }

    if (requestAction) {
        try {
            await PortalApi.accountDeletion.update(requestAction.dataset.request, requestAction.dataset.status);
            notify('Solicitud actualizada');
            await render();
        } catch (error) {
            notify(error.message);
        }
    }
});

logoutButton.addEventListener('click', async () => {
    PortalApi.clearSession();
    state.session = null;
    state.tab = 'overview';
    await render();
});

window.addEventListener('hashchange', render);
render();
