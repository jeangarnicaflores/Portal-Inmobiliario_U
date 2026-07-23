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
        <section class="section public-section privacy-section">
            <header class="public-heading">
                <span class="page-meta">&Uacute;ltima actualizaci&oacute;n: julio de 2026</span>
                <h1>Pol&iacute;tica de privacidad</h1>
                <p>C&oacute;mo recopilamos, usamos y protegemos tus datos dentro del portal.</p>
            </header>
            <div class="privacy-list">
                <article class="privacy-item">
                    <span class="info-index" aria-hidden="true">01</span>
                    <div>
                        <h3>Qu&eacute; datos recopilamos</h3>
                        <p>Datos de identificaci&oacute;n y contacto, junto con registros asociados a propiedades, favoritos y consultas.</p>
                    </div>
                </article>
                <article class="privacy-item">
                    <span class="info-index" aria-hidden="true">02</span>
                    <div>
                        <h3>Para qu&eacute; los usamos</h3>
                        <p>Autenticar usuarios, gestionar publicaciones, responder consultas y mantener la trazabilidad de acciones relevantes.</p>
                    </div>
                </article>
                <article class="privacy-item">
                    <span class="info-index" aria-hidden="true">03</span>
                    <div>
                        <h3>C&oacute;mo los protegemos</h3>
                        <p>Aplicamos controles de acceso y medidas de seguridad para impedir el uso no autorizado de la informaci&oacute;n.</p>
                    </div>
                </article>
                <article class="privacy-item warning-item">
                    <span class="info-index" aria-hidden="true">04</span>
                    <div>
                        <h3>Retenci&oacute;n de registros</h3>
                        <p>Algunos registros pueden conservarse desactivados por razones t&eacute;cnicas, de seguridad o auditor&iacute;a, sin permitir acceso operativo a una cuenta eliminada.</p>
                    </div>
                </article>
            </div>
        </section>
    `;
};

const renderDeleteAccount = () => {
    app.innerHTML = `
        <section class="section public-section delete-section">
            <header class="public-heading">
                <span class="page-meta">Administraci&oacute;n de cuenta</span>
                <h1>Solicitud de eliminaci&oacute;n de cuenta</h1>
                <p>Env&iacute;a tu solicitud y un administrador revisar&aacute; los antecedentes antes de procesarla.</p>
            </header>
            <div class="request-warning">
                <strong>Importante</strong>
                <span>La solicitud no elimina tu cuenta inmediatamente. Una vez completada, la eliminaci&oacute;n no podr&aacute; revertirse.</span>
            </div>
            <form id="deleteAccountForm" class="panel public-panel public-form stack">
                <div class="field">
                    <label>Email</label>
                    <input name="email" type="email" placeholder="nombre@correo.com" autocomplete="email" required>
                </div>
                <div class="field">
                    <label>RUT <span class="optional">(opcional)</span></label>
                    <input name="rut" placeholder="12.345.678-9">
                </div>
                <div class="field">
                    <label>Motivo <span class="optional">(opcional)</span></label>
                    <textarea name="reason" placeholder="Cu&eacute;ntanos por qu&eacute; quieres eliminar tu cuenta"></textarea>
                </div>
                <label class="confirmation">
                    <input name="confirmed" type="checkbox" required>
                    <span>Entiendo que una eliminaci&oacute;n completada no se puede deshacer.</span>
                </label>
                <input name="requestedFrom" type="hidden" value="web">
                <button class="danger full-action" type="submit">Enviar solicitud</button>
            </form>
        </section>
    `;
};

const loginTemplate = () => `
    <section class="section public-section login-section">
        <header class="login-heading">
            <span class="access-label">Acceso restringido</span>
            <h1>Ingreso web</h1>
            <p>Solo administradores y moderadores</p>
        </header>
        <form id="loginForm" class="panel public-panel login-panel stack">
            <div class="field">
                <label>Email</label>
                <input name="email" type="email" placeholder="nombre@correo.com" autocomplete="email" required>
            </div>
            <div class="field">
                <label>Contrase&ntilde;a</label>
                <input name="password" type="password" placeholder="Ingresa tu contrase&ntilde;a" autocomplete="current-password" required>
            </div>
            <button class="primary full-action" type="submit">Iniciar sesi&oacute;n</button>
        </form>
        <p class="security-note">Conexi&oacute;n protegida</p>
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
                    <p class="muted">La plataforma web es exclusiva para administradores y moderadores. Clientes y agentes deben usar la aplicaci&oacute;n m&oacute;vil.</p>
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
    const usesPublicShell = ['privacy', 'delete-account'].includes(currentPage)
        || (currentPage === 'dashboard' && !state.session);

    document.body.classList.toggle('home-page', currentPage === 'home');
    document.body.classList.toggle('public-page', usesPublicShell);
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
