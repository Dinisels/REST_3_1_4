'use strict';

const API = {
    users: '/api/admin/users',
    roles: '/api/admin/users/roles',

    // Для вкладки User нужен отдельный endpoint.
    // При необходимости поменяйте адрес.
    currentUser: '/api/user'
};

let allRoles = [];

let editModal;
let deleteModal;

document.addEventListener('DOMContentLoaded', async () => {
    editModal = new bootstrap.Modal(
        document.getElementById('edit-user-modal')
    );

    deleteModal = new bootstrap.Modal(
        document.getElementById('delete-user-modal')
    );

    registerEventListeners();

    try {
        await loadRoles();
        await loadUsers();
        await loadCurrentUser();
    } catch (error) {
        showError(error.message);
    }
});


/* =========================================================
   CSRF
   ========================================================= */

function getCsrfHeaders() {
    const tokenElement = document.querySelector('meta[name="_csrf"]');
    const headerElement = document.querySelector(
        'meta[name="_csrf_header"]'
    );

    const token = tokenElement?.getAttribute('content');
    const header = headerElement?.getAttribute('content');

    if (!token || !header) {
        return {};
    }

    return {
        [header]: token
    };
}


/* =========================================================
   HTTP
   ========================================================= */

async function request(url, options = {}) {
    const requestOptions = {
        method: options.method || 'GET',
        headers: {
            Accept: 'application/json',
            ...getCsrfHeaders(),
            ...(options.headers || {})
        }
    };

    if (options.body !== undefined) {
        requestOptions.headers['Content-Type'] = 'application/json';
        requestOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, requestOptions);

    if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
    }

    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get('content-type');

    if (contentType?.includes('application/json')) {
        return response.json();
    }

    return response.text();
}

async function extractErrorMessage(response) {
    const defaultMessage =
        `Ошибка запроса: ${response.status} ${response.statusText}`;

    try {
        const contentType = response.headers.get('content-type');

        if (contentType?.includes('application/json')) {
            const body = await response.json();

            return (
                body.message ||
                body.error ||
                body.detail ||
                defaultMessage
            );
        }

        const text = await response.text();
        return text || defaultMessage;
    } catch (error) {
        return defaultMessage;
    }
}


/* =========================================================
   ROLES
   ========================================================= */

async function loadRoles() {
    allRoles = await request(API.roles);

    fillRoleSelect(
        document.getElementById('new-roles'),
        []
    );

    fillRoleSelect(
        document.getElementById('edit-roles'),
        []
    );

    fillRoleSelect(
        document.getElementById('delete-roles'),
        []
    );
}

function fillRoleSelect(selectElement, selectedRoleIds = []) {
    if (!selectElement) {
        return;
    }

    selectElement.innerHTML = '';

    const selectedIds = selectedRoleIds.map(Number);

    allRoles.forEach(role => {
        const option = document.createElement('option');

        option.value = role.id;
        option.textContent = normalizeRoleName(role.name);
        option.selected = selectedIds.includes(Number(role.id));

        selectElement.appendChild(option);
    });
}

function getSelectedRoleIds(selectElement) {
    return Array.from(selectElement.selectedOptions)
        .map(option => Number(option.value));
}

function normalizeRoleName(roleName) {
    if (!roleName) {
        return '';
    }

    return roleName.replace(/^ROLE_/, '');
}

function getRolesText(roles) {
    if (!Array.isArray(roles)) {
        return '';
    }

    return roles
        .map(role => normalizeRoleName(role.name))
        .join(', ');
}


/* =========================================================
   USERS TABLE
   ========================================================= */

async function loadUsers() {
    const users = await request(API.users);
    renderUsersTable(users);
}

function renderUsersTable(users) {
    const tableBody = document.getElementById('users-table-body');

    tableBody.innerHTML = '';

    users.forEach(user => {
        tableBody.appendChild(createUserRow(user));
    });
}

function createUserRow(user) {
    const row = document.createElement('tr');

    row.appendChild(createTextCell(user.id));
    row.appendChild(createTextCell(user.name));
    row.appendChild(createTextCell(user.age));
    row.appendChild(createTextCell(user.email));
    row.appendChild(createTextCell(getRolesText(user.roles)));

    const editCell = document.createElement('td');
    const editButton = document.createElement('button');

    editButton.type = 'button';
    editButton.className = 'btn btn-info text-white';
    editButton.textContent = 'Edit';
    editButton.dataset.userId = user.id;
    editButton.addEventListener('click', () => openEditModal(user.id));

    editCell.appendChild(editButton);
    row.appendChild(editCell);

    const deleteCell = document.createElement('td');
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'btn btn-danger';
    deleteButton.textContent = 'Delete';
    deleteButton.dataset.userId = user.id;
    deleteButton.addEventListener(
        'click',
        () => openDeleteModal(user.id)
    );

    deleteCell.appendChild(deleteButton);
    row.appendChild(deleteCell);

    return row;
}

function createTextCell(value) {
    const cell = document.createElement('td');
    cell.textContent = value ?? '';
    return cell;
}


/* =========================================================
   CREATE USER
   ========================================================= */

async function createUser(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const roleIds = getSelectedRoleIds(
        document.getElementById('new-roles')
    );

    if (roleIds.length === 0) {
        showError('Выберите хотя бы одну роль.');
        return;
    }

    const requestBody = {
        name: document.getElementById('new-name').value.trim(),
        age: Number(document.getElementById('new-age').value),
        email: document.getElementById('new-email').value.trim(),
        password: document.getElementById('new-password').value,
        roleIds: roleIds
    };

    try {
        await request(API.users, {
            method: 'POST',
            body: requestBody
        });

        form.reset();

        fillRoleSelect(
            document.getElementById('new-roles'),
            []
        );

        await loadUsers();

        showSuccess('Пользователь успешно добавлен.');

        const usersTableTab = document.getElementById(
            'users-table-tab'
        );

        bootstrap.Tab
            .getOrCreateInstance(usersTableTab)
            .show();
    } catch (error) {
        showError(error.message);
    }
}


/* =========================================================
   EDIT USER
   ========================================================= */

async function openEditModal(userId) {
    try {
        const user = await request(`${API.users}/${userId}`);

        document.getElementById('edit-id').value = user.id;
        document.getElementById('edit-id-view').value = user.id;
        document.getElementById('edit-name').value = user.name ?? '';
        document.getElementById('edit-age').value = user.age ?? '';
        document.getElementById('edit-email').value = user.email ?? '';
        document.getElementById('edit-password').value = '';

        const selectedRoleIds = Array.isArray(user.roles)
            ? user.roles.map(role => Number(role.id))
            : [];

        fillRoleSelect(
            document.getElementById('edit-roles'),
            selectedRoleIds
        );

        editModal.show();
    } catch (error) {
        showError(error.message);
    }
}

async function updateUser(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const userId = document.getElementById('edit-id').value;

    const roleIds = getSelectedRoleIds(
        document.getElementById('edit-roles')
    );

    if (roleIds.length === 0) {
        showError('Выберите хотя бы одну роль.');
        return;
    }

    const password = document
        .getElementById('edit-password')
        .value;

    const requestBody = {
        name: document.getElementById('edit-name').value.trim(),
        age: Number(document.getElementById('edit-age').value),
        email: document.getElementById('edit-email').value.trim(),
        password: password.trim() === '' ? null : password,
        roleIds: roleIds
    };

    try {
        await request(`${API.users}/${userId}`, {
            method: 'PUT',
            body: requestBody
        });

        editModal.hide();

        await loadUsers();
        await loadCurrentUser();

        showSuccess('Пользователь успешно изменён.');
    } catch (error) {
        showError(error.message);
    }
}


/* =========================================================
   DELETE USER
   ========================================================= */

async function openDeleteModal(userId) {
    try {
        const user = await request(`${API.users}/${userId}`);

        document.getElementById('delete-id').value = user.id;
        document.getElementById('delete-id-view').value = user.id;
        document.getElementById('delete-name').value =
            user.name ?? '';
        document.getElementById('delete-age').value =
            user.age ?? '';
        document.getElementById('delete-email').value =
            user.email ?? '';

        const selectedRoleIds = Array.isArray(user.roles)
            ? user.roles.map(role => Number(role.id))
            : [];

        fillRoleSelect(
            document.getElementById('delete-roles'),
            selectedRoleIds
        );

        deleteModal.show();
    } catch (error) {
        showError(error.message);
    }
}

async function deleteUser(event) {
    event.preventDefault();

    const userId = document.getElementById('delete-id').value;

    try {
        await request(`${API.users}/${userId}`, {
            method: 'DELETE'
        });

        deleteModal.hide();

        await loadUsers();

        showSuccess('Пользователь успешно удалён.');
    } catch (error) {
        showError(error.message);
    }
}


/* =========================================================
   CURRENT USER
   ========================================================= */

async function loadCurrentUser() {
    try {
        const user = await request(API.currentUser);

        renderNavbarUser(user);
        renderCurrentUserTable(user);
    } catch (error) {
        console.warn(
            'Не удалось загрузить текущего пользователя:',
            error.message
        );

        document.getElementById(
            'navbar-user-email'
        ).textContent = 'Unknown user';

        document.getElementById(
            'navbar-user-roles'
        ).textContent = '';

        document.getElementById(
            'current-user-table-body'
        ).innerHTML = '';
    }
}

function renderNavbarUser(user) {
    document.getElementById(
        'navbar-user-email'
    ).textContent = user.email ?? '';

    document.getElementById(
        'navbar-user-roles'
    ).textContent = getRolesText(user.roles);
}

function renderCurrentUserTable(user) {
    const tableBody = document.getElementById(
        'current-user-table-body'
    );

    tableBody.innerHTML = '';

    const row = document.createElement('tr');

    row.appendChild(createTextCell(user.id));
    row.appendChild(createTextCell(user.name));
    row.appendChild(createTextCell(user.age));
    row.appendChild(createTextCell(user.email));
    row.appendChild(createTextCell(getRolesText(user.roles)));

    tableBody.appendChild(row);
}


/* =========================================================
   ALERTS
   ========================================================= */

function showSuccess(message) {
    showAlert(message, 'success');
}

function showError(message) {
    showAlert(message, 'danger');
}

function showAlert(message, type) {
    const container = document.getElementById('alert-container');

    container.innerHTML = '';

    const alert = document.createElement('div');

    alert.className =
        `alert alert-${type} alert-dismissible fade show`;

    alert.setAttribute('role', 'alert');

    const text = document.createElement('span');
    text.textContent = message;

    const closeButton = document.createElement('button');

    closeButton.type = 'button';
    closeButton.className = 'btn-close';
    closeButton.setAttribute('data-bs-dismiss', 'alert');
    closeButton.setAttribute('aria-label', 'Close');

    alert.appendChild(text);
    alert.appendChild(closeButton);

    container.appendChild(alert);

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

    window.setTimeout(() => {
        if (alert.isConnected) {
            bootstrap.Alert.getOrCreateInstance(alert).close();
        }
    }, 5000);
}


/* =========================================================
   EVENTS
   ========================================================= */

function registerEventListeners() {
    document
        .getElementById('new-user-form')
        .addEventListener('submit', createUser);

    document
        .getElementById('edit-user-form')
        .addEventListener('submit', updateUser);

    document
        .getElementById('delete-user-form')
        .addEventListener('submit', deleteUser);

    document
        .getElementById('admin-tab')
        .addEventListener('shown.bs.tab', loadUsers);

    document
        .getElementById('user-tab')
        .addEventListener('shown.bs.tab', loadCurrentUser);
}