
const modules = {
    games: ["GAMES", "Sua biblioteca de jogos."],
    projects: ["PROJECTS", "Central de gerenciamento dos seus projetos."],
    gallery: ["GALLERY", "Suas imagens, artes e coleções."],
    media: ["MEDIA CENTER", "Central de músicas, vídeos e animações."],
    archive: ["ARCHIVE", "Gerenciamento dos seus arquivos e documentos."],
    settings: ["SYSTEM SETTINGS", "Personalização e configurações do WOLFVERSE."],
    notes: ["NOTES", "Seu espaço para anotações."],
    calendar: ["CALENDAR", "Organização de datas e compromissos."],
    files: ["FILE MANAGER", "Gerenciador de arquivos."],
    profile: ["USER PROFILE", "Seu perfil pessoal."]
};

const screen = document.getElementById("module-screen");
const title = document.getElementById("module-title");
const label = document.getElementById("module-label");
const description = document.getElementById("module-description");
const body = document.getElementById("module-body");

const PROJECTS_STORAGE_KEY = "wolfverse_projects_v1";
const SETTINGS_KEY = "wolfverse_settings_v1";
const LAST_MODULE_KEY = "wolfverse_last_module";

// ==========================================
// UTILITÁRIOS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ==========================================
// PROJECTS — ARMAZENAMENTO
// ==========================================

function loadProjects() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(PROJECTS_STORAGE_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.warn("Não foi possível ler os projetos salvos.", error);
        return [];
    }
}

let projects = loadProjects();
let activeProjectId = null;

function saveProjects() {
    try {
        localStorage.setItem(
            PROJECTS_STORAGE_KEY,
            JSON.stringify(projects)
        );

        return true;
    } catch (error) {
        alert("Não foi possível salvar. O armazenamento do navegador pode estar cheio ou bloqueado.");
        console.error(error);
        return false;
    }
}

function projectProgress(project) {
    const tasks = Array.isArray(project.tasks) ? project.tasks : [];

    if (!tasks.length) return 0;

    return Math.round(
        tasks.filter(task => task.done).length / tasks.length * 100
    );
}

// ==========================================
// MODULE NAVIGATION
// ==========================================

function openModule(key) {
    const module = modules[key];
    localStorage.setItem(LAST_MODULE_KEY, key);

    if (!module) return;

    title.textContent = module[0];
    label.textContent = "WOLFVERSE // " + key.toUpperCase();
    description.textContent = module[1];

    
screen.classList.remove(
    "gallery-mode",
    "settings-mode",
    "media-mode",
    "archive-mode"
);

if (key === "projects") {
    renderProjects();

} else if (key === "gallery") {
    screen.classList.add("gallery-mode");
    renderGallery();

} else if (key === "media") {
    screen.classList.add("media-mode");
    renderMediaCenter();

} else if (key === "archive") {
    screen.classList.add("archive-mode");
    renderArchive();

} else if (key === "settings") {
    screen.classList.add("settings-mode");
    renderSettings();

} else {
    body.innerHTML = `
        <div class="module-placeholder">
            MODULE INITIALIZED // FUNCTIONALITY UNDER DEVELOPMENT
        </div>
    `;
}


    screen.classList.add("open");
}

document.querySelectorAll("[data-module]").forEach(button => {
    button.addEventListener("click", () => {
        openModule(button.dataset.module);
    });
});

document.getElementById("close-module").addEventListener("click", () => {
    screen.classList.remove("open");
    localStorage.removeItem(LAST_MODULE_KEY);
});

screen.addEventListener("click", event => {
    if (event.target === screen) {
        screen.classList.remove("open");
        localStorage.removeItem(LAST_MODULE_KEY);
    }
});

// ==========================================
// PROJECTS — MAIN INTERFACE
// ==========================================

function renderProjects() {
    const totalTasks = projects.reduce(
        (sum, project) => sum + (project.tasks?.length || 0),
        0
    );

    const completedTasks = projects.reduce(
        (sum, project) =>
            sum + (project.tasks || []).filter(task => task.done).length,
        0
    );

    body.innerHTML = `
        <section class="projects-app">

            <div class="projects-toolbar">

                <div class="projects-stats">

                    <div class="project-stat">
                        <strong>${projects.length}</strong>
                        <span>PROJETOS</span>
                    </div>

                    <div class="project-stat">
                        <strong>${totalTasks}</strong>
                        <span>TAREFAS</span>
                    </div>

                    <div class="project-stat">
                        <strong>${completedTasks}</strong>
                        <span>CONCLUÍDAS</span>
                    </div>

                </div>

                <button class="wv-primary-button" id="new-project-button">
                    ＋ NOVO PROJETO
                </button>

            </div>

            <div class="project-form-wrap" id="project-form-wrap" hidden>

                <form id="project-form" class="project-form">

                    <h3>NOVO PROJETO</h3>

                    <label>
                        Nome do projeto
                        <input
                            name="name"
                            maxlength="60"
                            placeholder="Ex.: Meu jogo no Godot"
                            required
                        >
                    </label>

                    <div class="project-form-row">

                        <label>
                            Categoria
                            <select name="category">
                                <option>Programação</option>
                                <option>Jogos</option>
                                <option>Estudos</option>
                                <option>Pessoal</option>
                                <option>Design</option>
                                <option>Outro</option>
                            </select>
                        </label>

                        <label>
                            Status
                            <select name="status">
                                <option value="planned">Planejado</option>
                                <option value="active">Em andamento</option>
                                <option value="paused">Pausado</option>
                                <option value="done">Concluído</option>
                            </select>
                        </label>

                    </div>

                    <label>
                        Descrição
                        <textarea
                            name="description"
                            rows="2"
                            maxlength="240"
                            placeholder="O que você pretende construir?"
                        ></textarea>
                    </label>

                    <div class="project-form-actions">

                        <button
                            type="button"
                            class="wv-ghost-button"
                            id="cancel-project"
                        >
                            CANCELAR
                        </button>

                        <button
                            class="wv-primary-button"
                            type="submit"
                        >
                            SALVAR PROJETO
                        </button>

                    </div>

                </form>

            </div>

            <div class="projects-list" id="projects-list"></div>

            <p class="projects-storage-note">
                ● SALVAMENTO LOCAL ATIVO · SEUS PROJETOS FICAM NESTE NAVEGADOR
            </p>

        </section>
    `;

    document.getElementById("new-project-button").addEventListener("click", () => {
        const formWrap = document.getElementById("project-form-wrap");

        formWrap.hidden = !formWrap.hidden;

        if (!formWrap.hidden) {
            formWrap.querySelector("input").focus();
        }
    });

    document.getElementById("cancel-project").addEventListener("click", () => {
        document.getElementById("project-form-wrap").hidden = true;
    });

    document.getElementById("project-form").addEventListener("submit", event => {
        event.preventDefault();

        const data = new FormData(event.currentTarget);
        const name = String(data.get("name") || "").trim();

        if (!name) return;

        projects.unshift({
            id: crypto.randomUUID
                ? crypto.randomUUID()
                : String(Date.now()),

            name,
            category: data.get("category"),
            status: data.get("status"),
            description: String(data.get("description") || "").trim(),
            tasks: [],
            createdAt: new Date().toISOString()
        });

        saveProjects();
        renderProjects();
    });

    renderProjectCards();
}

// ==========================================
// PROJECTS — STATUS
// ==========================================

function statusInfo(status) {
    return ({
        planned: ["PLANEJADO", "planned"],
        active: ["EM ANDAMENTO", "active"],
        paused: ["PAUSADO", "paused"],
        done: ["CONCLUÍDO", "done"]
    })[status] || ["PLANEJADO", "planned"];
}

// ==========================================
// PROJECTS — CARDS
// ==========================================

function renderProjectCards() {
    const list = document.getElementById("projects-list");

    if (!list) return;

    if (!projects.length) {
        list.innerHTML = `
            <div class="projects-empty">
                <span class="projects-empty-icon">⌘</span>
                <h3>NENHUM PROJETO CADASTRADO</h3>
                <p>Crie seu primeiro projeto para começar a organizar suas ideias.</p>
            </div>
        `;

        return;
    }

    list.innerHTML = projects.map(project => {
        const progress = projectProgress(project);
        const [statusText, statusClass] = statusInfo(project.status);
        const tasks = project.tasks || [];

        return `
            <article
                class="project-card"
                data-project-id="${escapeHTML(project.id)}"
            >

                <div class="project-card-top">

                    <div>
                        <span class="project-category">
                            ${escapeHTML(project.category)}
                        </span>

                        <h3>${escapeHTML(project.name)}</h3>
                    </div>

                    <span class="project-status ${statusClass}">
                        ${statusText}
                    </span>

                </div>

                ${project.description
                    ? `<p class="project-description">${escapeHTML(project.description)}</p>`
                    : ""
                }

                <div class="project-progress-heading">
                    <span>PROGRESSO</span>
                    <strong>${progress}%</strong>
                </div>

                <div class="project-progress-track">
                    <span style="width:${progress}%"></span>
                </div>

                <div class="project-card-bottom">

                    <small>
                        ${tasks.filter(task => task.done).length}/${tasks.length}
                        TAREFAS CONCLUÍDAS
                    </small>

                    <div>
                        <button
                            class="wv-ghost-button project-open"
                            data-action="open"
                        >
                            ABRIR
                        </button>

                        <button
                            class="wv-danger-button"
                            data-action="delete"
                        >
                            EXCLUIR
                        </button>
                    </div>

                </div>

            </article>
        `;
    }).join("");

    list.querySelectorAll("[data-action]").forEach(button => {
        button.addEventListener("click", () => {
            const card = button.closest("[data-project-id]");
            const id = card.dataset.projectId;

            if (button.dataset.action === "open") {
                renderProjectDetail(id);
            }

            if (button.dataset.action === "delete") {
                deleteProject(id);
            }
        });
    });
}

// ==========================================
// PROJECTS — DELETE
// ==========================================

function deleteProject(id) {
    const project = projects.find(item => item.id === id);

    if (!project) return;

    if (
        settings.confirmDelete &&
        !confirm(`Excluir o projeto "${project.name}" e suas tarefas?`)
    ) {
        return;
    }

    projects = projects.filter(item => item.id !== id);

    saveProjects();
    renderProjects();
}

// ==========================================
// PROJECTS — DETAIL
// ==========================================

function renderProjectDetail(id) {
    const project = projects.find(item => item.id === id);

    if (!project) {
        renderProjects();
        return;
    }

    activeProjectId = id;

    const [statusText, statusClass] = statusInfo(project.status);
    const progress = projectProgress(project);

    body.innerHTML = `
        <section class="projects-app project-detail">

            <button
                class="wv-ghost-button project-back"
                id="back-to-projects"
            >
                ← TODOS OS PROJETOS
            </button>

            <div class="project-detail-heading">

                <div>
                    <span class="project-category">
                        ${escapeHTML(project.category)}
                    </span>

                    <h3>${escapeHTML(project.name)}</h3>
                </div>

                <span class="project-status ${statusClass}">
                    ${statusText}
                </span>

            </div>

            ${project.description
                ? `<p class="project-description">${escapeHTML(project.description)}</p>`
                : ""
            }

            <div class="project-detail-progress">
                <strong>${progress}%</strong>
                <span>PROGRESSO GERAL</span>

                <div class="project-progress-track">
                    <span style="width:${progress}%"></span>
                </div>
            </div>

            <div class="task-heading">
                <h3>TAREFAS</h3>
                <span>${(project.tasks || []).length} REGISTRADAS</span>
            </div>

            <form id="task-form" class="task-form">
                <input
                    name="task"
                    maxlength="100"
                    placeholder="Adicionar uma nova tarefa..."
                    required
                >

                <button class="wv-primary-button" type="submit">
                    ＋ ADICIONAR
                </button>
            </form>

            <div class="task-list" id="task-list"></div>

            <div class="project-edit-row">
                <label>
                    Status do projeto

                    <select id="project-status-select">
                        <option value="planned">Planejado</option>
                        <option value="active">Em andamento</option>
                        <option value="paused">Pausado</option>
                        <option value="done">Concluído</option>
                    </select>
                </label>
            </div>

        </section>
    `;

    document.getElementById("back-to-projects").addEventListener("click", () => {
        renderProjects();
    });

    const statusSelect = document.getElementById("project-status-select");

    statusSelect.value = project.status || "planned";

    statusSelect.addEventListener("change", () => {
        project.status = statusSelect.value;

        saveProjects();
        renderProjectDetail(id);
    });

    document.getElementById("task-form").addEventListener("submit", event => {
        event.preventDefault();

        const input = new FormData(event.currentTarget).get("task");
        const text = String(input || "").trim();

        if (!text) return;

        project.tasks.push({
            id: String(Date.now()),
            text,
            done: false
        });

        saveProjects();
        renderProjectDetail(id);
    });

    renderTaskList(project);
}

// ==========================================
// PROJECTS — TASK LIST
// ==========================================

function renderTaskList(project) {
    const list = document.getElementById("task-list");

    if (!list) return;

    if (!project.tasks?.length) {
        list.innerHTML = `
            <p class="task-empty">
                Ainda não há tarefas. Adicione a primeira acima.
            </p>
        `;

        return;
    }

    list.innerHTML = project.tasks.map(task => `
        <div
            class="task-item ${task.done ? "is-done" : ""}"
            data-task-id="${escapeHTML(task.id)}"
        >

            <label>
                <input type="checkbox" ${task.done ? "checked" : ""}>
                <span>${escapeHTML(task.text)}</span>
            </label>

            <button
                class="wv-danger-button"
                type="button"
                aria-label="Excluir tarefa"
            >
                ✕
            </button>

        </div>
    `).join("");

    list.querySelectorAll(".task-item").forEach(row => {
        const task = project.tasks.find(
            item => item.id === row.dataset.taskId
        );

        if (!task) return;

        row.querySelector("input").addEventListener("change", event => {
            task.done = event.target.checked;

            saveProjects();
            renderProjectDetail(project.id);
        });

        row.querySelector("button").addEventListener("click", () => {
            if (
                settings.confirmDelete &&
                !confirm(`Excluir a tarefa "${task.text}"?`)
            ) {
                return;
            }

            project.tasks = project.tasks.filter(
                item => item.id !== task.id
            );

            saveProjects();
            renderProjectDetail(project.id);
        });
    });
}

// ==========================================
// WOLFVERSE — GALLERY DATABASE
// ==========================================

const GALLERY_DB_NAME = "wolfverse_gallery_v1";
const GALLERY_DB_VERSION = 1;

let galleryDB = null;
let gallerySelectedIds = new Set();
let galleryImagesCache = [];

let galleryAlbumsCache = [];
let galleryActiveAlbumId = null;


// ==========================================
// MEDIA CENTER - DATABASE
// ==========================================

let mediaDB = null;

let mediaFilesCache = [];
let mediaAlbumsCache = [];
let mediaSelectedIds = new Set();

let mediaActiveAlbumId = null;
let mediaActiveFilter = "all";

function openMediaDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("wolfverse_media_v1", 1);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains("media")) {
                db.createObjectStore("media", {
                    keyPath: "id"
                });
            }

            if (!db.objectStoreNames.contains("albums")) {
                db.createObjectStore("albums", {
                    keyPath: "id"
                });
            }
        };

        request.onsuccess = (event) => {
            mediaDB = event.target.result;
            resolve(mediaDB);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}


function saveMediaFile(fileData) {
    return new Promise((resolve, reject) => {
        const transaction = mediaDB.transaction("media", "readwrite");
        const store = transaction.objectStore("media");

        const request = store.put(fileData);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function getMediaFiles() {
    return new Promise((resolve, reject) => {
        const transaction = mediaDB.transaction("media", "readonly");
        const store = transaction.objectStore("media");

        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function deleteMediaFile(id) {
    return new Promise((resolve, reject) => {
        const transaction = mediaDB.transaction("media", "readwrite");
        const store = transaction.objectStore("media");

        const request = store.delete(id);

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}

function generateVideoThumbnail(file) {
    return new Promise(resolve => {
        const video = document.createElement("video");
        const url = URL.createObjectURL(file);

        video.preload = "metadata";
        video.muted = true;
        video.playsInline = true;

        const cleanup = () => {
            URL.revokeObjectURL(url);
            video.removeAttribute("src");
            video.load();
        };

        video.onloadedmetadata = () => {
            video.currentTime = Math.min(
                1,
                video.duration / 2
            );
        };

        video.onseeked = () => {
            try {
                const canvas = document.createElement("canvas");

                const maxWidth = 480;
                const ratio = Math.min(
                    maxWidth / video.videoWidth,
                    1
                );

                canvas.width = Math.round(video.videoWidth * ratio);
                canvas.height = Math.round(video.videoHeight * ratio);

                const context = canvas.getContext("2d");

                context.drawImage(
                    video,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                canvas.toBlob(blob => {
                    cleanup();
                    resolve(blob);
                }, "image/jpeg", 0.75);

            } catch (error) {
                cleanup();
                resolve(null);
            }
        };

        video.onerror = () => {
            cleanup();
            resolve(null);
        };

        video.src = url;
    });
}

function getMediaFileInfo(file) {
    const extension = file.name.split(".").pop().toLowerCase();

    const audioFormats = [
        "mp3", "wav", "flac", "ogg", "m4a", "aac", "wma"
    ];

    const videoFormats = [
        "mp4", "mkv", "avi", "mov", "webm", "wmv", "flv"
    ];

    let kind = null;

    if (audioFormats.includes(extension)) {
        kind = "audio";
    } else if (videoFormats.includes(extension)) {
        kind = "video";
    }

    return {
        kind,
        format: extension.toUpperCase(),
        mimeType: file.type || "application/octet-stream"
    };
}

async function importMediaFiles(files) {
    let imported = 0;
    let ignored = 0;
    let failed = 0;

    for (const file of files) {
        try {
            const info = getMediaFileInfo(file);

            if (!info.kind) {
                ignored++;
                continue;
            }
            let thumbnail = null;

if (info.kind === "video") {
    try {
        thumbnail = await generateVideoThumbnail(file);
    } catch (error) {
        console.warn(
            "Não foi possível gerar miniatura:",
            file.name,
            error
        );
    }
}

            const mediaData = {
    id: crypto.randomUUID(),
    name: file.name,
    kind: info.kind,
    format: info.format,
    mimeType: info.mimeType,
    size: file.size,
    lastModified: file.lastModified,
    albumId: mediaActiveAlbumId,
    blob: file,
    thumbnail: thumbnail,
    dateAdded: Date.now()
};

            await saveMediaFile(mediaData);
            imported++;

        } catch (error) {
            console.error("Erro ao importar:", file.name, error);
            failed++;
        }
    }

    return { imported, ignored, failed };
}

function saveMediaAlbum(albumData) {
    return new Promise((resolve, reject) => {
        const transaction = mediaDB.transaction("albums", "readwrite");
        const store = transaction.objectStore("albums");

        const request = store.put(albumData);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function getMediaAlbums() {
    return new Promise((resolve, reject) => {
        const transaction = mediaDB.transaction("albums", "readonly");
        const store = transaction.objectStore("albums");

        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function deleteMediaAlbum(id) {
    return new Promise((resolve, reject) => {
        const transaction = mediaDB.transaction(
            ["albums", "media"],
            "readwrite"
        );

        const albumsStore = transaction.objectStore("albums");
        const mediaStore = transaction.objectStore("media");

        const request = mediaStore.getAll();

        request.onsuccess = () => {
            request.result.forEach(file => {
                if (file.albumId === id) {
                    file.albumId = null;
                    mediaStore.put(file);
                }
            });

            albumsStore.delete(id);
        };

        request.onerror = () => reject(request.error);

        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
    });
}

async function createMediaAlbum(name) {
    const albumName = name.trim();

    if (!albumName) return null;

    const album = {
        id: crypto.randomUUID(),
        name: albumName,
        dateCreated: Date.now()
    };

    await saveMediaAlbum(album);

    return album;
}

async function renameMediaAlbum(id, newName) {
    const albumName = newName.trim();

    if (!albumName) return false;

    const albums = await getMediaAlbums();
    const album = albums.find(item => item.id === id);

    if (!album) return false;

    album.name = albumName;

    await saveMediaAlbum(album);

    return true;
}

async function moveMediaFiles(ids, albumId) {
    const files = await getMediaFiles();

    for (const file of files) {
        if (ids.includes(file.id)) {
            file.albumId = albumId;
            await saveMediaFile(file);
        }
    }

    return true;
}

async function refreshMediaFiles() {
    mediaFilesCache = await getMediaFiles();
    mediaAlbumsCache = await getMediaAlbums();

    renderMediaAlbums();
    renderMediaLibrary(mediaActiveFilter);
}

async function renderMediaCenter() {
    body.innerHTML = `
        <div class="media-container">

            <div class="media-toolbar">
                <div>
                    <h2>MY MEDIA</h2>
                    <p>Sua biblioteca pessoal de áudio e vídeo.</p>
                </div>

                <div class="media-actions">

                    <label class="media-import-button">
                        + ADICIONAR ARQUIVOS
                        <input
                            type="file"
                            id="media-file-input"
                            accept="audio/*,video/*,.flac,.mkv,.avi,.wmv,.flv"
                            multiple
                            hidden
                        >
                    </label>

                    <label class="media-import-button">
                        IMPORTAR PASTA
                        <input
                            type="file"
                            id="media-folder-input"
                            accept="audio/*,video/*,.flac,.mkv,.avi,.wmv,.flv"
                            webkitdirectory
                            multiple
                            hidden
                        >
                    </label>

                    <button
                        class="media-import-button"
                        id="media-select-all"
                        type="button"
                    >
                        SELECT ALL
                    </button>

                    <button
                        class="media-import-button"
                        id="media-download-selected"
                        type="button"
                        disabled
                    >
                        DOWNLOAD SELECTED (0)
                    </button>

                    <button
                        class="media-import-button"
                        id="media-move-selected"
                        type="button"
                        disabled
                    >
                        MOVE SELECTED
                    </button>

                </div>
            </div>

            <section class="media-albums-section">

                <div class="media-section-heading">
                    <div>
                        <h3>MY FOLDERS</h3>
                        <p>Organize seus áudios e vídeos em pastas.</p>
                    </div>

                    <button
                        class="media-import-button"
                        id="media-create-album"
                        type="button"
                    >
                        + NOVA PASTA
                    </button>
                </div>

                <div
                    id="media-album-grid"
                    class="media-album-grid"
                ></div>

            </section>

            <div class="media-filters">

                <button class="media-filter active" data-filter="all">
                    ALL MEDIA
                </button>

                <button class="media-filter" data-filter="audio">
                    AUDIO
                </button>

                <button class="media-filter" data-filter="video">
                    VIDEO
                </button>

            </div>

            <div class="media-current-location">
                <button id="media-show-all" type="button">
                    TODOS OS ARQUIVOS
                </button>

                <span id="media-current-album">
                    / BIBLIOTECA
                </span>
            </div>

            <div class="media-information">
                <span id="media-file-count">0 arquivos</span>
                <span id="media-storage-size">0 MB</span>
            </div>

            <div
                id="media-file-grid"
                class="media-file-grid"
            >
                <p class="media-empty">
                    Sua biblioteca está vazia. Importe alguns arquivos!
                </p>
            </div>

        </div>
    `;

    mediaSelectedIds.clear();
    mediaActiveAlbumId = null;

    await openMediaDatabase();
    await refreshMediaFiles();

    const fileInput = document.getElementById("media-file-input");
    const folderInput = document.getElementById("media-folder-input");

    async function handleImport(files) {
        if (!files.length) return;

        const result = await importMediaFiles(files);

        alert(
            `Importação concluída!\n\n` +
            `Importados: ${result.imported}\n` +
            `Ignorados: ${result.ignored}\n` +
            `Com falha: ${result.failed}`
        );

        await refreshMediaFiles();
    }

    fileInput.addEventListener("change", () => {
        handleImport(Array.from(fileInput.files));
        fileInput.value = "";
    });

    folderInput.addEventListener("change", () => {
        handleImport(Array.from(folderInput.files));
        folderInput.value = "";
    });

    document.getElementById("media-create-album")
        .addEventListener("click", async () => {
            const name = prompt("Digite o nome da nova pasta:");

            if (!name || !name.trim()) return;

            await createMediaAlbum(name);
            await refreshMediaFiles();
        });

    document.getElementById("media-show-all")
        .addEventListener("click", () => {
            mediaActiveAlbumId = null;
            mediaSelectedIds.clear();
            renderMediaLibrary(mediaActiveFilter);
        });

    document.querySelectorAll(".media-filter")
        .forEach(button => {
            button.addEventListener("click", () => {
                document.querySelectorAll(".media-filter")
                    .forEach(item => item.classList.remove("active"));

                button.classList.add("active");

mediaActiveFilter = button.dataset.filter;
renderMediaLibrary(mediaActiveFilter);
            });
        });

    document.getElementById("media-select-all")
        .addEventListener("click", () => {
            const visibleFiles = mediaFilesCache.filter(file => {
                const matchesAlbum = mediaActiveAlbumId
                    ? file.albumId === mediaActiveAlbumId
                    : true;

                const activeFilter = document.querySelector(
                    ".media-filter.active"
                )?.dataset.filter || "all";

                const matchesFilter = activeFilter === "all"
                    ? true
                    : file.kind === activeFilter;

                return matchesAlbum && matchesFilter;
            });

            const allSelected = visibleFiles.every(
                file => mediaSelectedIds.has(file.id)
            );

            if (allSelected) {
                visibleFiles.forEach(file => {
                    mediaSelectedIds.delete(file.id);
                });
            } else {
                visibleFiles.forEach(file => {
                    mediaSelectedIds.add(file.id);
                });
            }

            renderMediaLibrary(
                document.querySelector(".media-filter.active")
                    ?.dataset.filter || "all"
            );
        });
    document.getElementById("media-download-selected")
        .addEventListener("click", downloadSelectedMediaFiles);
        document.getElementById("media-move-selected")
    .addEventListener("click", moveSelectedMediaFiles);
}

function renderMediaAlbums() {
    const container = document.getElementById("media-album-grid");

    if (!container) return;

    container.innerHTML = "";

    if (mediaAlbumsCache.length === 0) {
        container.innerHTML = `
            <p class="media-empty">
                Nenhuma pasta criada ainda.
            </p>
        `;
        return;
    }

    mediaAlbumsCache.forEach(album => {
        const card = document.createElement("div");
        card.className = "media-album-card";

        card.innerHTML = `
            <div class="media-album-icon">📁</div>

            <div class="media-album-info">
                <h4></h4>
                <span>Abrir pasta</span>
            </div>

            <div class="media-album-actions">
                <button class="media-rename-album" title="Renomear">
                    ✎
                </button>

                <button class="media-delete-album" title="Excluir">
                    ×
                </button>
            </div>
        `;

        card.querySelector("h4").textContent = album.name;

        card.addEventListener("click", event => {
            if (event.target.closest(".media-album-actions")) return;

            mediaActiveAlbumId = album.id;
mediaSelectedIds.clear();
renderMediaLibrary(mediaActiveFilter);
        });

        card.querySelector(".media-rename-album")
            .addEventListener("click", async () => {
                const newName = prompt("Digite o novo nome da pasta:", album.name);

                if (!newName || !newName.trim()) return;

                await renameMediaAlbum(album.id, newName);
                await refreshMediaFiles();
            });

        card.querySelector(".media-delete-album")
            .addEventListener("click", async () => {
                const confirmed = confirm(
                    `Excluir a pasta "${album.name}"?\n\nOs arquivos continuarão na biblioteca.`
                );

                if (!confirmed) return;

                await deleteMediaAlbum(album.id);

                if (mediaActiveAlbumId === album.id) {
                    mediaActiveAlbumId = null;
                }

                await refreshMediaFiles();
            });

        container.appendChild(card);
    });
}


function renderMediaLibrary(filter = "all") {
    const container = document.getElementById("media-file-grid");

    if (!container) return;

    container.innerHTML = "";

    const filteredFiles = mediaFilesCache.filter(file => {
        const matchesAlbum = mediaActiveAlbumId
            ? file.albumId === mediaActiveAlbumId
            : true;

        const matchesFilter = filter === "all"
            ? true
            : file.kind === filter;

        return matchesAlbum && matchesFilter;
    });

    const currentAlbum = mediaAlbumsCache.find(
        album => album.id === mediaActiveAlbumId
    );

    const albumLabel = document.getElementById("media-current-album");

    if (albumLabel) {
        albumLabel.textContent = currentAlbum
            ? `/ ${currentAlbum.name.toUpperCase()}`
            : "/ BIBLIOTECA";
    }

    const count = document.getElementById("media-file-count");
    const storage = document.getElementById("media-storage-size");

    if (count) {
        count.textContent = `${filteredFiles.length} arquivos`;
    }

    if (storage) {
        const totalSize = filteredFiles.reduce(
            (total, file) => total + file.size,
            0
        );

        storage.textContent = `${(totalSize / (1024 * 1024)).toFixed(2)} MB`;
    }

    if (filteredFiles.length === 0) {
        container.innerHTML = `
            <p class="media-empty">
                Nenhum arquivo encontrado nesta seção.
            </p>
        `;
        return;
    }

    filteredFiles.forEach(file => {
        const card = document.createElement("div");
        card.className = "media-file-card";

        const icon = file.kind === "audio" ? "♫" : "▶";

        card.innerHTML = `
            <div class="media-file-preview">
                ${
                    file.kind === "video" && file.thumbnail
                        ? `<img class="media-video-thumbnail" alt="">`
                        : `<span>${icon}</span>`
                }
            </div>

            <label class="media-file-select">
                <input
                    type="checkbox"
                    class="media-file-checkbox"
                    title="Selecionar arquivo"
                >
            </label>

            <div class="media-file-info">
    <h4 class="media-file-name"></h4>
    <span>${file.format} • ${file.kind.toUpperCase()}</span>
    <span class="media-file-size"></span>

    <button
        class="wv-danger-button media-delete-file"
        type="button"
        title="Excluir arquivo"
    >
        EXCLUIR
    </button>
</div>
        `;

        card.querySelector(".media-file-name").textContent = file.name;

        card.querySelector(".media-file-size").textContent =
            `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

        if (file.kind === "video" && file.thumbnail) {
            const thumbnailUrl = URL.createObjectURL(file.thumbnail);
            const thumbnail = card.querySelector(".media-video-thumbnail");

            thumbnail.src = thumbnailUrl;

            thumbnail.addEventListener("load", () => {
                URL.revokeObjectURL(thumbnailUrl);
            }, { once: true });

            thumbnail.addEventListener("error", () => {
                URL.revokeObjectURL(thumbnailUrl);
            }, { once: true });
        }

        const checkbox = card.querySelector(".media-file-checkbox");

        checkbox.checked = mediaSelectedIds.has(file.id);

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                mediaSelectedIds.add(file.id);
            } else {
                mediaSelectedIds.delete(file.id);
            }

            updateMediaSelectionUI();
        });

        card.querySelector(".media-delete-file")
    .addEventListener("click", async event => {
        event.stopPropagation();

        if (
            settings.confirmDelete &&
            !confirm(`Excluir permanentemente "${file.name}"?`)
        ) {
            return;
        }

        try {
            await deleteMediaFile(file.id);

            mediaSelectedIds.delete(file.id);

            await refreshMediaFiles();

        } catch (error) {
            console.error("Erro ao excluir arquivo:", error);
            alert("Não foi possível excluir este arquivo.");
        }
    });

        card.querySelector(".media-file-preview")
            .addEventListener("click", () => {
                openMediaPlayer(file.id);
            });

        card.querySelector(".media-file-info")
            .addEventListener("click", () => {
                openMediaPlayer(file.id);
            });

        container.appendChild(card);
    });

    updateMediaSelectionUI();
}


function updateMediaSelectionUI() {
    const selectAllButton = document.getElementById("media-select-all");
    const downloadButton = document.getElementById("media-download-selected");
    const moveButton = document.getElementById("media-move-selected");

    const selectedCount = mediaSelectedIds.size;

    if (downloadButton) {
        downloadButton.textContent = `DOWNLOAD SELECTED (${selectedCount})`;
        downloadButton.disabled = selectedCount === 0;
    }

    if (moveButton) {
        moveButton.disabled = selectedCount === 0;
    }

    if (selectAllButton) {
        selectAllButton.textContent = selectedCount > 0
            ? "DESELECT ALL"
            : "SELECT ALL";
    }
}


async function downloadSelectedMediaFiles() {
    const selectedFiles = mediaFilesCache.filter(file =>
        mediaSelectedIds.has(file.id)
    );

    if (selectedFiles.length === 0) return;

    for (const file of selectedFiles) {
        const url = URL.createObjectURL(file.blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

async function moveSelectedMediaFiles() {
    const selectedIds = [...mediaSelectedIds];

    if (selectedIds.length === 0) return;

    const options = [
        "0 - ARQUIVOS SEM PASTA",
        ...mediaAlbumsCache.map(
            (album, index) => `${index + 1} - ${album.name}`
        )
    ];

    const choice = prompt(
        "Escolha o destino dos arquivos:\n\n" +
        options.join("\n")
    );

    if (choice === null) return;

    const option = Number(choice);

    if (
        !Number.isInteger(option) ||
        option < 0 ||
        option > mediaAlbumsCache.length
    ) {
        alert("Opção inválida.");
        return;
    }

    const albumId = option === 0
        ? null
        : mediaAlbumsCache[option - 1].id;

    try {
        await moveMediaFiles(selectedIds, albumId);

        mediaSelectedIds.clear();

        await refreshMediaFiles();

        alert("Arquivos movimentados com sucesso!");

    } catch (error) {
        console.error("Erro ao mover arquivos:", error);
        alert("Não foi possível mover os arquivos.");
    }
}

function openGalleryDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(
            GALLERY_DB_NAME,
            GALLERY_DB_VERSION
        );

        request.onupgradeneeded = event => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains("images")) {
                db.createObjectStore("images", {
                    keyPath: "id"
                });
            }

            if (!db.objectStoreNames.contains("albums")) {
                db.createObjectStore("albums", {
                    keyPath: "id"
                });
            }
        };

        request.onsuccess = () => {
            galleryDB = request.result;

            galleryDB.onversionchange = () => {
                galleryDB.close();
                galleryDB = null;
            };

            resolve(galleryDB);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}
function openMediaPlayer(id) {
    const file = mediaFilesCache.find(item => item.id === id);

    if (!file) {
        alert("Arquivo não encontrado.");
        return;
    }

    const mediaUrl = URL.createObjectURL(file.blob);

    const modal = document.createElement("div");
    modal.className = "media-player-modal";

    const player = file.kind === "audio"
        ? `<audio controls autoplay src="${mediaUrl}"></audio>`
        : `<video controls autoplay src="${mediaUrl}"></video>`;

    modal.innerHTML = `
        <div class="media-player-content">
            <button class="media-player-close">✕</button>

            <h2>${escapeHTML(file.name)}</h2>
            <p>${escapeHTML(file.format)} · ${file.kind.toUpperCase()}</p>

            ${player}
        </div>
    `;

    document.body.appendChild(modal);

    function closePlayer() {
        const media = modal.querySelector("audio, video");

        if (media) {
            media.pause();
            media.removeAttribute("src");
            media.load();
        }

        URL.revokeObjectURL(mediaUrl);
        modal.remove();
    }

    modal.querySelector(".media-player-close")
        .addEventListener("click", closePlayer);

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closePlayer();
        }
    });
}
// ==========================================
// GALLERY — IMAGE STORAGE
// ==========================================

function saveGalleryImage(image) {
    return new Promise((resolve, reject) => {
        const transaction = galleryDB.transaction(
            ["images"],
            "readwrite"
        );

        const store = transaction.objectStore("images");
        const request = store.put(image);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        transaction.onerror = () => reject(transaction.error);
    });
}

function getGalleryImages() {
    return new Promise((resolve, reject) => {
        if (!galleryDB) {
            reject(new Error("Banco de dados da GALLERY não está aberto."));
            return;
        }

        const transaction = galleryDB.transaction(
            ["images"],
            "readonly"
        );

        const request = transaction
            .objectStore("images")
            .getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function deleteGalleryImage(id) {
    return new Promise((resolve, reject) => {
        const transaction = galleryDB.transaction(
            ["images"],
            "readwrite"
        );

        const request = transaction
            .objectStore("images")
            .delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
        transaction.onerror = () => reject(transaction.error);
    });
}
// ==========================================
// GALLERY — ALBUM STORAGE
// ==========================================

function getGalleryAlbums() {
    return new Promise((resolve, reject) => {
        const transaction = galleryDB.transaction(
            ["albums"],
            "readonly"
        );

        const request = transaction
            .objectStore("albums")
            .getAll();

        request.onsuccess = () => {
            galleryAlbumsCache = request.result;
            resolve(request.result);
        };

        request.onerror = () => reject(request.error);
    });
}

// ==========================================
// GALLERY — CREATE ALBUM
// ==========================================

async function createGalleryAlbum(name) {
    const album = {
        id: crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()),

        name: name.trim(),
        createdAt: Date.now()
    };

    return new Promise((resolve, reject) => {
        const transaction = galleryDB.transaction(
            ["albums"],
            "readwrite"
        );

        const request = transaction
            .objectStore("albums")
            .add(album);

        request.onsuccess = () => resolve(album);
        request.onerror = () => reject(request.error);
    });
}

// ==========================================
// GALLERY — RENAME ALBUM
// ==========================================

async function renameGalleryAlbum(id, newName) {
    const album = galleryAlbumsCache.find(
        item => item.id === id
    );

    if (!album) return;

    album.name = newName.trim();

    return new Promise((resolve, reject) => {
        const transaction = galleryDB.transaction(
            ["albums"],
            "readwrite"
        );

        const request = transaction
            .objectStore("albums")
            .put(album);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// ==========================================
// GALLERY — DELETE ALBUM
// ==========================================

async function deleteGalleryAlbum(id) {
    const images = await getGalleryImages();

    const transaction = galleryDB.transaction(
        ["albums", "images"],
        "readwrite"
    );

    transaction.objectStore("albums").delete(id);

    const imageStore = transaction.objectStore("images");

    images.forEach(image => {
        if (image.albumId === id) {
            image.albumId = null;
            imageStore.put(image);
        }
    });

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

// ==========================================
// GALLERY — MOVE IMAGES TO ALBUM
// ==========================================

async function moveGalleryImagesToAlbum(imageIds, albumId) {
    const images = await getGalleryImages();

    const transaction = galleryDB.transaction(
        ["images"],
        "readwrite"
    );

    const store = transaction.objectStore("images");

    images.forEach(image => {
        if (imageIds.includes(image.id)) {
            image.albumId = albumId;
            store.put(image);
        }
    });

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

// ==========================================
// GALLERY — IMPORT IMAGES
// ==========================================

async function importGalleryFiles(files) {
    let imported = 0;
    let ignored = 0;
    let failed = 0;

    for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
            ignored++;
            continue;
        }

        try {
            const image = {
                id: crypto.randomUUID
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random()}`,

                name: file.name,
                type: file.type,
                size: file.size,
                lastModified: file.lastModified,
                importedAt: Date.now(),
                category: file.type.split("/")[1] || "unknown",
                albumId: null,
                blob: file
            };

            await saveGalleryImage(image);
            imported++;

        } catch (error) {
            console.error("Falha ao importar:", file.name, error);
            failed++;
        }
    }

    return {
        imported,
        ignored,
        failed
    };
}

// ==========================================
// GALLERY — MAIN INTERFACE
// ==========================================


async function renderGallery() {
    body.innerHTML = `
        <div class="gallery-container">

            <div class="gallery-toolbar">

                <div>
                    <h2>MY GALLERY</h2>
                    <p>Sua biblioteca pessoal de imagens.</p>
                </div>

                <div class="gallery-actions">

                    <label class="gallery-import-button">
                        + ADICIONAR IMAGENS
                        <input type="file" id="gallery-file-input"
                            accept="image/*" multiple hidden>
                    </label>

                    <label class="gallery-import-button">
                        IMPORTAR PASTA
                        <input type="file" id="gallery-folder-input"
                            accept="image/*" webkitdirectory multiple hidden>
                    </label>

                    <button class="gallery-import-button"
                        id="gallery-select-all" type="button">
                        SELECT ALL
                    </button>

                    <button class="gallery-import-button"
                        id="gallery-download-selected" type="button" disabled>
                        DOWNLOAD SELECTED (0)
                    </button>
                    <button
    class="gallery-import-button"
    id="gallery-move-selected"
    type="button"
    disabled
>
    MOVE SELECTED
</button>

                </div>
            </div>

            <section class="gallery-albums-section">

                <div class="gallery-section-heading">
                    <div>
                        <h3>MY FOLDERS</h3>
                        <p>Organize suas imagens em álbuns.</p>
                    </div>

                    <button class="gallery-import-button"
                        id="gallery-create-album">
                        + NOVA PASTA
                    </button>
                </div>

                <div id="gallery-album-grid" class="gallery-album-grid"></div>

            </section>

            <div class="gallery-current-location">
                <button id="gallery-show-all" type="button">
                    TODAS AS IMAGENS
                </button>
                <span id="gallery-current-album">/ BIBLIOTECA</span>
            </div>

            <div class="gallery-information">
                <span id="gallery-image-count">0 imagens</span>
                <span id="gallery-storage-size">0 MB</span>
            </div>

            <div id="gallery-image-grid" class="gallery-image-grid">
                <p class="gallery-empty">
                    Sua galeria está vazia. Importe algumas imagens!
                </p>
            </div>

        </div>
    `;

    gallerySelectedIds.clear();
    galleryActiveAlbumId = null;

    try {
        await openGalleryDatabase();
        await getGalleryAlbums();
        await refreshGalleryAlbums();
        await refreshGalleryImages();

    } catch (error) {
        console.error("Erro ao abrir a GALLERY:", error);
        body.innerHTML += `
            <p>Não foi possível abrir o banco de dados da GALLERY.</p>
        `;
        return;
    }

    const fileInput = document.getElementById("gallery-file-input");
    const folderInput = document.getElementById("gallery-folder-input");

    async function handleImport(files) {
        if (!files.length) return;

        try {
            const result = await importGalleryFiles(files);

            alert(
                `Importação concluída!\n\n` +
                `Importadas: ${result.imported}\n` +
                `Ignoradas: ${result.ignored}\n` +
                `Com falha: ${result.failed}`
            );

            await refreshGalleryImages();

        } catch (error) {
            console.error("Erro ao importar imagens:", error);
            alert("Ocorreu um erro ao importar as imagens.");
        }
    }

    fileInput.addEventListener("change", () => {
        handleImport(fileInput.files);
        fileInput.value = "";
    });

    folderInput.addEventListener("change", () => {
        handleImport(folderInput.files);
        folderInput.value = "";
    });

    document.getElementById("gallery-select-all")
    .addEventListener("click", () => {
        const activeAlbum = galleryAlbumsCache.find(
            album => album.id === galleryActiveAlbumId
        );

        const visibleImages = activeAlbum
            ? galleryImagesCache.filter(
                image => image.albumId === activeAlbum.id
            )
            : galleryImagesCache.filter(image => !image.albumId);

        if (
            visibleImages.length > 0 &&
            visibleImages.every(image => gallerySelectedIds.has(image.id))
        ) {
            visibleImages.forEach(image => {
                gallerySelectedIds.delete(image.id);
            });
        } else {
            visibleImages.forEach(image => {
                gallerySelectedIds.add(image.id);
            });
        }

        refreshGalleryImages();
    });

    document.getElementById("gallery-download-selected")
        .addEventListener("click", () => {
            downloadSelectedGalleryImages();
        });
        document.getElementById("gallery-move-selected")
    .addEventListener("click", moveSelectedGalleryImages);

    document.getElementById("gallery-create-album")
        .addEventListener("click", async () => {
            const name = prompt("Digite o nome da nova pasta:");

            if (!name || !name.trim()) return;

            try {
                await createGalleryAlbum(name);
                await getGalleryAlbums();
                await refreshGalleryAlbums();
            } catch (error) {
                console.error("Erro ao criar pasta:", error);
                alert("Não foi possível criar a pasta.");
            }
        });

    document.getElementById("gallery-show-all")
        .addEventListener("click", () => {
            galleryActiveAlbumId = null;
            gallerySelectedIds.clear();
            refreshGalleryImages();
        });
}


// ==========================================
// GALLERY — ALBUM INTERFACE
// ==========================================

async function refreshGalleryAlbums() {
    const grid = document.getElementById("gallery-album-grid");

    if (!grid) return;

    await getGalleryAlbums();

    grid.innerHTML = "";

    if (!galleryAlbumsCache.length) {
        grid.innerHTML = `
            <p class="gallery-empty">
                Nenhuma pasta criada. Clique em + NOVA PASTA.
            </p>
        `;
        return;
    }

    galleryAlbumsCache.forEach(album => {
        const imageCount = galleryImagesCache.filter(
            image => image.albumId === album.id
        ).length;

        const card = document.createElement("div");
        card.className = "gallery-album-card";

        card.innerHTML = `
            <div class="gallery-album-icon">📁</div>
            <div class="gallery-album-info">
                <strong>${escapeHTML(album.name)}</strong>
                <span>${imageCount} imagens</span>
            </div>
            <button class="gallery-album-menu" type="button">⋮</button>
        `;

        card.addEventListener("click", event => {
            if (event.target.closest(".gallery-album-menu")) return;

            galleryActiveAlbumId = album.id;
            gallerySelectedIds.clear();
            refreshGalleryImages();
        });

        card.querySelector(".gallery-album-menu")
            .addEventListener("click", event => {
                event.stopPropagation();

                const action = prompt(
                    `Pasta: ${album.name}\n\n` +
                    "1 - Renomear\n" +
                    "2 - Excluir"
                );

                if (action === "1") {
                    const newName = prompt("Novo nome:", album.name);

                    if (newName && newName.trim()) {
                        renameGalleryAlbum(album.id, newName)
                            .then(refreshGalleryAlbums);
                    }
                }

                if (action === "2") {
                    if (!confirm(
                        `Excluir a pasta "${album.name}"? As imagens serão mantidas na biblioteca.`
                    )) return;

                    deleteGalleryAlbum(album.id).then(async () => {
                        if (galleryActiveAlbumId === album.id) {
                            galleryActiveAlbumId = null;
                        }

                        await refreshGalleryAlbums();
                        await refreshGalleryImages();
                    });
                }
            });

        grid.appendChild(card);
    });
}


// ==========================================
// GALLERY — IMAGE VIEWER
// ==========================================

async function openGalleryViewer(id) {
    try {
        const images = await getGalleryImages();

        const image = images.find(item => item.id === id);

        if (!image) return;

        const imageURL = URL.createObjectURL(image.blob);

        const viewer = document.createElement("div");
        viewer.className = "gallery-viewer";

        viewer.innerHTML = `
            <button
                class="gallery-viewer-close"
                type="button"
                aria-label="Fechar visualizador"
            >
                ✕
            </button>

            <img
                class="gallery-viewer-image"
                alt=""
            >

            <p class="gallery-viewer-name"></p>
        `;

        const preview = viewer.querySelector(".gallery-viewer-image");

        preview.src = imageURL;
        preview.alt = image.name;

        viewer.querySelector(".gallery-viewer-name").textContent =
            image.name;

        document.body.appendChild(viewer);

        function closeViewer() {
            URL.revokeObjectURL(imageURL);
            viewer.remove();
        }

        viewer.querySelector(".gallery-viewer-close")
            .addEventListener("click", closeViewer);

        viewer.addEventListener("click", event => {
            if (event.target === viewer) {
                closeViewer();
            }
        });

    } catch (error) {
        console.error("Erro ao abrir imagem:", error);
        alert("Não foi possível abrir esta imagem.");
    }
}

// ==========================================
// GALLERY — REFRESH IMAGES
// ==========================================


async function refreshGalleryImages() {
    const images = await getGalleryImages();
    galleryImagesCache = images;

    await refreshGalleryAlbums();

    const grid = document.getElementById("gallery-image-grid");
    const count = document.getElementById("gallery-image-count");
    const storage = document.getElementById("gallery-storage-size");
    const location = document.getElementById("gallery-current-album");

    if (!grid || !count || !storage) return;

    const activeAlbum = galleryAlbumsCache.find(
        album => album.id === galleryActiveAlbumId
    );

    const visibleImages = activeAlbum
        ? images.filter(image => image.albumId === activeAlbum.id)
        : images.filter(image => !image.albumId);

    if (location) {
        location.textContent = activeAlbum
            ? `/ ${activeAlbum.name.toUpperCase()}`
            : "/ IMAGENS SEM PASTA";
    }

    const visibleIds = new Set(visibleImages.map(image => image.id));

gallerySelectedIds = new Set(
    [...gallerySelectedIds].filter(id => visibleIds.has(id))
);

    count.textContent = `${visibleImages.length} imagem(ns)`;

    const totalSize = images.reduce(
        (total, image) => total + image.size,
        0
    );

    storage.textContent = `${(totalSize / (1024 * 1024)).toFixed(2)} MB`;

    grid.innerHTML = "";

    if (visibleImages.length === 0) {
        grid.innerHTML = `
            <p class="gallery-empty">
                ${activeAlbum
                    ? "Esta pasta ainda não possui imagens."
                    : "Não existem imagens sem pasta."}
            </p>
        `;

        updateGallerySelectionUI();
        return;
    }

    visibleImages.forEach(image => {
        const card = document.createElement("div");
        card.className = "gallery-image-card";

        card.innerHTML = `
            <label class="gallery-image-select">
                <input
                    type="checkbox"
                    class="gallery-image-checkbox"
                    data-id="${image.id}"
                    ${gallerySelectedIds.has(image.id) ? "checked" : ""}
                >
            </label>

            <img src="${URL.createObjectURL(image.blob)}"
                 alt="${escapeHTML(image.name)}">

            <div class="gallery-image-info">
    <strong>${escapeHTML(image.name)}</strong>

    <button
        class="wv-danger-button gallery-delete-image"
        type="button"
        title="Excluir imagem"
    >
        EXCLUIR
    </button>
</div>
        `;

        const img = card.querySelector("img");

        img.addEventListener("load", () => {
            URL.revokeObjectURL(img.src);
        });

        card.querySelector(".gallery-image-checkbox")
            .addEventListener("change", event => {
                if (event.target.checked) {
                    gallerySelectedIds.add(image.id);
                } else {
                    gallerySelectedIds.delete(image.id);
                }

                updateGallerySelectionUI();
            });

            card.querySelector(".gallery-delete-image")
    .addEventListener("click", async event => {
        event.stopPropagation();

        if (
            settings.confirmDelete &&
            !confirm(`Excluir permanentemente a imagem "${image.name}"?`)
        ) {
            return;
        }

        try {
            await deleteGalleryImage(image.id);

            gallerySelectedIds.delete(image.id);

            await refreshGalleryImages();

        } catch (error) {
            console.error("Erro ao excluir imagem:", error);
            alert("Não foi possível excluir esta imagem.");
        }
    });

        img.addEventListener("click", () => {
            openGalleryViewer(image.id);
        });

        grid.appendChild(card);
    });

    updateGallerySelectionUI();
}


// ==========================================
// GALLERY — SELECTION CONTROLS
// ==========================================

function updateGallerySelectionUI() {
    const downloadButton = document.getElementById(
        "gallery-download-selected"
    );

    const selectAllButton = document.getElementById(
        "gallery-select-all"
    );

    if (!downloadButton || !selectAllButton) return;

    const selectedCount = gallerySelectedIds.size;
    const totalCount = galleryImagesCache.length;

    downloadButton.textContent =
        `DOWNLOAD SELECTED (${selectedCount})`;

    downloadButton.disabled = selectedCount === 0;

    selectAllButton.textContent =
        totalCount > 0 && selectedCount === totalCount
            ? "DESELECT ALL"
            : "SELECT ALL";
}

// ==========================================
// GALLERY — DOWNLOAD SELECTED
// ==========================================

async function downloadSelectedGalleryImages() {
    const activeAlbum = galleryAlbumsCache.find(
    album => album.id === galleryActiveAlbumId
);

const visibleImages = activeAlbum
    ? galleryImagesCache.filter(image => image.albumId === activeAlbum.id)
    : galleryImagesCache.filter(image => !image.albumId);

const selectedImages = visibleImages.filter(
    image => gallerySelectedIds.has(image.id)
);

    if (selectedImages.length === 0) return;

    for (const image of selectedImages) {
        try {
            const url = URL.createObjectURL(image.blob);

            const link = document.createElement("a");

            link.href = url;
            link.download = image.name;

            document.body.appendChild(link);
            link.click();
            link.remove();

            await new Promise(resolve => setTimeout(resolve, 300));

            URL.revokeObjectURL(url);

        } catch (error) {
            console.error(
                "Erro ao baixar imagem:",
                image.name,
                error
            );
        }
    }
}


function updateGallerySelectionUI() {
    const downloadButton = document.getElementById(
        "gallery-download-selected"
    );

    const selectAllButton = document.getElementById(
        "gallery-select-all"
    );

    const moveButton = document.getElementById(
        "gallery-move-selected"
    );

    if (!downloadButton || !selectAllButton) return;

    const activeAlbum = galleryAlbumsCache.find(
        album => album.id === galleryActiveAlbumId
    );

    const visibleImages = activeAlbum
        ? galleryImagesCache.filter(
            image => image.albumId === activeAlbum.id
        )
        : galleryImagesCache.filter(image => !image.albumId);

    const selectedCount = visibleImages.filter(
        image => gallerySelectedIds.has(image.id)
    ).length;

    downloadButton.textContent =
        `DOWNLOAD SELECTED (${selectedCount})`;

    downloadButton.disabled = selectedCount === 0;

    selectAllButton.textContent =
        visibleImages.length > 0 &&
        selectedCount === visibleImages.length
            ? "DESELECT ALL"
            : "SELECT ALL";

    if (moveButton) {
        moveButton.disabled = selectedCount === 0;
    }
}

async function moveSelectedGalleryImages() {
    const activeAlbum = galleryAlbumsCache.find(
        album => album.id === galleryActiveAlbumId
    );

    const visibleImages = activeAlbum
        ? galleryImagesCache.filter(
            image => image.albumId === activeAlbum.id
        )
        : galleryImagesCache.filter(image => !image.albumId);

    const selectedIds = [...gallerySelectedIds].filter(
        id => visibleImages.some(image => image.id === id)
    );

    if (!selectedIds.length) return;

    const options = [
        "0 - IMAGENS SEM PASTA",
        ...galleryAlbumsCache.map(
            (album, index) => `${index + 1} - ${album.name}`
        )
    ];

    const choice = prompt(
        "Escolha o destino das imagens:\n\n" +
        options.join("\n")
    );

    if (choice === null) return;

    const option = Number(choice);

    if (
        !Number.isInteger(option) ||
        option < 0 ||
        option > galleryAlbumsCache.length
    ) {
        alert("Opção inválida.");
        return;
    }

    const albumId = option === 0
        ? null
        : galleryAlbumsCache[option - 1].id;

    try {
        await moveGalleryImagesToAlbum(selectedIds, albumId);

        gallerySelectedIds.clear();

        await refreshGalleryImages();

        alert("Imagens movimentadas com sucesso!");

    } catch (error) {
        console.error("Erro ao mover imagens:", error);
        alert("Não foi possível mover as imagens.");
    }
}


// ==========================================
// ARCHIVE — DATABASE
// ==========================================

let archiveDB = null;

let archiveFilesCache = [];
let archiveFoldersCache = [];
let archiveSelectedIds = new Set();

let archiveActiveFolderId = null;
let archiveSearchQuery = "";

function openArchiveDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("wolfverse_archive_v1", 1);

        request.onupgradeneeded = event => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains("files")) {
                db.createObjectStore("files", {
                    keyPath: "id"
                });
            }

            if (!db.objectStoreNames.contains("folders")) {
                db.createObjectStore("folders", {
                    keyPath: "id"
                });
            }
        };

        request.onsuccess = event => {
            archiveDB = event.target.result;
            resolve(archiveDB);
        };

        request.onerror = event => {
            reject(event.target.error);
        };
    });
}

function archiveGenerateId() {
    return crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()) + Math.random().toString(36).slice(2);
}

function archiveSaveFile(fileData) {
    return new Promise((resolve, reject) => {
        const transaction = archiveDB.transaction("files", "readwrite");

        transaction.objectStore("files").put(fileData);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}

function archiveGetFiles() {
    return new Promise((resolve, reject) => {
        const transaction = archiveDB.transaction("files", "readonly");
        const request = transaction.objectStore("files").getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function archiveDeleteFile(id) {
    return new Promise((resolve, reject) => {
        const transaction = archiveDB.transaction("files", "readwrite");

        transaction.objectStore("files").delete(id);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}

function archiveSaveFolder(folderData) {
    return new Promise((resolve, reject) => {
        const transaction = archiveDB.transaction("folders", "readwrite");

        transaction.objectStore("folders").put(folderData);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}

function archiveGetFolders() {
    return new Promise((resolve, reject) => {
        const transaction = archiveDB.transaction("folders", "readonly");
        const request = transaction.objectStore("folders").getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function archiveDeleteFolder(id) {
    return new Promise((resolve, reject) => {
        const transaction = archiveDB.transaction(
            ["files", "folders"],
            "readwrite"
        );

        const fileStore = transaction.objectStore("files");
        const folderStore = transaction.objectStore("folders");

        const request = fileStore.getAll();

        request.onsuccess = () => {
            request.result.forEach(file => {
                if (file.folderId === id) {
                    file.folderId = null;
                    fileStore.put(file);
                }
            });

            folderStore.delete(id);
        };

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}

// ==========================================
// ARCHIVE — INTERFACE
// ==========================================

function archiveEscapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function archiveFormatSize(bytes) {
    if (!bytes) return "0 B";

    const units = ["B", "KB", "MB", "GB"];
    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );

    return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${units[index]}`;
}

async function renderArchive() {
    body.innerHTML = `
        <div class="archive-container">

            <aside class="archive-sidebar">
                <div class="archive-sidebar-title">FILE SYSTEM</div>

                <button class="archive-nav-item active" data-archive-library>
                    <span>▤</span> All Files
                </button>

                <div class="archive-sidebar-title">MY FOLDERS</div>
                <div id="archive-folder-list"></div>
            </aside>

            <main class="archive-main">
                <div class="archive-toolbar">
                    <div>
                        <div class="archive-page-title" id="archive-page-title">
                            All Files
                        </div>
                        <div class="archive-page-subtitle">
                            WOLFVERSE FILE MANAGEMENT
                        </div>
                    </div>

                    <div class="archive-actions">
    <input
        type="search"
        id="archive-search"
        placeholder="Search files..."
        autocomplete="off"
    >

    <button id="archive-import-files">+ Import Files</button>
    <button id="archive-import-folder">+ Import Folder</button>
    <button id="archive-create-folder">+ New Folder</button>

    <input type="file" id="archive-file-input" multiple hidden>
    <input type="file" id="archive-folder-input" webkitdirectory multiple hidden>
</div>
                </div>

                <div class="archive-content">
                    <div class="archive-files-grid" id="archive-files-grid">
                        <div class="archive-loading">Loading files...</div>
                    </div>
                </div>
            </main>

        </div>
    `;

    try {
        await openArchiveDatabase();
        await archiveRefresh();
    } catch (error) {
        console.error("ARCHIVE database error:", error);

        document.getElementById("archive-files-grid").innerHTML = `
            <div class="archive-empty">
                Unable to open ARCHIVE storage.
            </div>
        `;
    }

    const searchInput = document.getElementById("archive-search");

    searchInput.addEventListener("input", event => {
        archiveSearchQuery = event.target.value.toLowerCase();
        archiveRenderFiles();
    });

document.getElementById("archive-import-files").addEventListener("click", () => {
    document.getElementById("archive-file-input").click();
});

document.getElementById("archive-import-folder").addEventListener("click", () => {
    document.getElementById("archive-folder-input").click();
});

document.getElementById("archive-create-folder")
    .addEventListener("click", async () => {
        const name = prompt("Digite o nome da nova pasta:");

        if (!name || !name.trim()) return;

        try {
            const folder = {
                id: archiveGenerateId(),
                name: name.trim(),
                dateCreated: Date.now()
            };

            await archiveSaveFolder(folder);
            await archiveRefresh();

        } catch (error) {
            console.error("Erro ao criar pasta:", error);
            alert("Não foi possível criar a pasta.");
        }
    });

document.getElementById("archive-file-input").addEventListener("change", event => {
    archiveImportFiles(event.target.files);
    event.target.value = "";
});

document.getElementById("archive-folder-input").addEventListener("change", event => {
    archiveImportFiles(event.target.files);
    event.target.value = "";
});

    body.querySelector("[data-archive-library]").addEventListener("click", () => {
        archiveOpenFolder(null);
    });
}

async function archiveRefresh() {
    archiveFilesCache = await archiveGetFiles();
    archiveFoldersCache = await archiveGetFolders();

    archiveRenderFolders();
    archiveRenderFiles();
}

function archiveRenderFolders() {
    const container = document.getElementById("archive-folder-list");
    if (!container) return;

    container.innerHTML = archiveFoldersCache.map(folder => `
        <button
            class="archive-nav-item ${
                archiveActiveFolderId === folder.id ? "active" : ""
            }"
            data-archive-folder="${archiveEscapeHTML(folder.id)}"
        >
            <span>📁</span>
            ${archiveEscapeHTML(folder.name)}
        </button>
    `).join("");

    container.querySelectorAll("[data-archive-folder]").forEach(button => {
        button.addEventListener("click", () => {
            archiveOpenFolder(button.dataset.archiveFolder);
        });
    });

    const libraryButton = body.querySelector("[data-archive-library]");

    if (libraryButton) {
        libraryButton.classList.toggle(
            "active",
            archiveActiveFolderId === null
        );
    }
}

function archiveOpenFolder(folderId) {
    archiveActiveFolderId = folderId || null;

    const folder = archiveFoldersCache.find(item => item.id === archiveActiveFolderId);

    const title = document.getElementById("archive-page-title");

    if (title) {
        title.textContent = folder ? folder.name : "All Files";
    }

    archiveRenderFolders();
    archiveRenderFiles();
}

function archiveRenderFiles() {
    const container = document.getElementById("archive-files-grid");
    if (!container) return;

    let files = archiveFilesCache.filter(file => {
        const matchesFolder = archiveActiveFolderId
            ? file.folderId === archiveActiveFolderId
            : true;

        const matchesSearch =
            file.name.toLowerCase().includes(archiveSearchQuery) ||
            (file.extension || "").toLowerCase().includes(archiveSearchQuery);

        return matchesFolder && matchesSearch;
    });

    if (!files.length) {
        container.innerHTML = `
            <div class="archive-empty">
                <div class="archive-empty-icon">▤</div>
                <h3>This folder is empty</h3>
                <p>Your files will appear here.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = files.map(file => `
        <div class="archive-file-card">
            <div class="archive-file-icon">📄</div>

            <div class="archive-file-info">
                <div class="archive-file-name" title="${archiveEscapeHTML(file.name)}">
                    ${archiveEscapeHTML(file.name)}
                </div>

                <div class="archive-file-details">
                    ${(file.extension || "FILE").toUpperCase()}
                    · ${archiveFormatSize(file.size)}
                </div>
                <button
    class="wv-danger-button archive-delete-file"
    type="button"
>
    EXCLUIR
</button>
            </div>
        </div>
        `).join("");

    container.querySelectorAll(".archive-delete-file")
        .forEach((button, index) => {
            const file = files[index];

            button.addEventListener("click", async event => {
                event.stopPropagation();

                if (
                    settings.confirmDelete &&
                    !confirm(`Excluir permanentemente "${file.name}"?`)
                ) {
                    return;
                }

                try {
                    await archiveDeleteFile(file.id);

                    archiveSelectedIds.delete(file.id);

                    await archiveRefresh();

                } catch (error) {
                    console.error("Erro ao excluir arquivo:", error);
                    alert("Não foi possível excluir este arquivo.");
                }
            });
        });
}

async function archiveImportFiles(fileList) {
    const files = Array.from(fileList || []);

    if (!files.length) return;

    try {
        for (const file of files) {
            const extension = file.name.includes(".")
                ? file.name.split(".").pop().toLowerCase()
                : "";

            const fileData = {
                id: archiveGenerateId(),
                name: file.name,
                extension,
                mimeType: file.type || "application/octet-stream",
                size: file.size,
                lastModified: file.lastModified,
                folderId: archiveActiveFolderId,
                blob: file,
                dateAdded: Date.now(),
                originalPath: file.webkitRelativePath || ""
            };

            await archiveSaveFile(fileData);
        }

        await archiveRefresh();

        console.log(`${files.length} file(s) imported into ARCHIVE.`);
    } catch (error) {
        console.error("ARCHIVE import error:", error);
        alert("Unable to import the selected files.");
    }
}

// ==========================================
// SETTINGS — DEFAULT CONFIGURATION
// ==========================================

const DEFAULT_SETTINGS = {
    language: "pt-BR",
    startupPage: "hud",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12",
    confirmDelete: true,
    theme: "wolf",
    scale: "normal",

    animations: {
        hud: true,
        transitions: true,
        effects: true,
        modules: true
    },

    performance: "auto",
    backgroundActivity: true,
    notifications: true,
    autoUpdate: true,
    backupFrequency: "weekly",
    storageMonitor: true,
    storageAlert: 20,
    telemetry: false,
    sync: false,

    permissions: {
        files: true,
        execution: false,
        internet: true,
        notifications: true,
        sync: false
    }
};

function loadSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(SETTINGS_KEY) || "{}"
        );

        return {
            ...structuredClone(DEFAULT_SETTINGS),
            ...saved,

            animations: {
                ...DEFAULT_SETTINGS.animations,
                ...(saved.animations || {})
            },

            permissions: {
                ...DEFAULT_SETTINGS.permissions,
                ...(saved.permissions || {})
            }
        };

    } catch {
        return structuredClone(DEFAULT_SETTINGS);
    }
}

let settings = loadSettings();

// ==========================================
// SETTINGS — SAVE AND APPLY
// ==========================================

function saveSettings() {
    try {
        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(settings)
        );

        applySettings();

    } catch (error) {
        console.error("Erro ao salvar configurações:", error);
        alert("Não foi possível salvar as configurações.");
    }
}

function applySettings() {
    const root = document.documentElement;

    const themes = {
        wolf: ["#ff941f", "#29a9ff", "#ff4058"],
        midnight: ["#a77bff", "#29a9ff", "#ff4058"],
        crimson: ["#ff4058", "#ff941f", "#a77bff"],
        arctic: ["#70d7ff", "#a7e8ff", "#8b9cff"],
        emerald: ["#42db91", "#29a9ff", "#ff941f"]
    };

    const colors = themes[settings.theme] || themes.wolf;

    root.style.setProperty("--orange", colors[0]);
    root.style.setProperty("--blue", colors[1]);
    root.style.setProperty("--red", colors[2]);

    root.dataset.wvScale = settings.scale;

    document.body.classList.toggle(
        "wv-no-animations",
        !Object.values(settings.animations).some(Boolean)
    );

    document.body.classList.toggle(
        "wv-no-hud-animations",
        !settings.animations.hud
    );

    document.body.classList.toggle(
        "wv-no-transitions",
        !settings.animations.transitions
    );

    document.body.classList.toggle(
        "wv-no-effects",
        !settings.animations.effects
    );

    updateClock();
}

// ==========================================
// SETTINGS — COMPONENT HELPERS
// ==========================================

function settingRow(titleText, help, control) {
    return `
        <div class="settings-row">

            <div class="settings-row-copy">
                <strong>${titleText}</strong>
                <span>${help}</span>
            </div>

            <div class="settings-control">
                ${control}
            </div>

        </div>
    `;
}

function settingSelect(key, options, value = settings[key]) {
    return `
        <select data-setting="${key}">
            ${options.map(([v, t]) => `
                <option
                    value="${v}"
                    ${v === value ? "selected" : ""}
                >
                    ${t}
                </option>
            `).join("")}
        </select>
    `;
}

function settingToggle(key, value = settings[key]) {
    return `
        <label class="wv-switch">
            <input
                type="checkbox"
                data-setting="${key}"
                ${value ? "checked" : ""}
            >
            <span></span>
        </label>
    `;
}

// ==========================================
// SETTINGS — MAIN INTERFACE
// ==========================================

function renderSettings() {
    const sections = [

        // GENERAL
        {
            id: "general",
            n: "01",
            title: "GENERAL",
            sub: "Preferências principais",

            rows:
                settingRow(
                    "LANGUAGE",
                    "Idioma da interface",
                    settingSelect("language", [
                        ["pt-BR", "Português"],
                        ["en", "English"],
                        ["es", "Español"],
                        ["fr", "Français"]
                    ])
                ) +

                settingRow(
                    "STARTUP PAGE",
                    "Tela inicial preferida",
                    settingSelect("startupPage", [
                        ["hud", "HUD principal"],
                        ["projects", "PROJECTS"],
                        ["settings", "SETTINGS"]
                    ])
                ) +

                settingRow(
                    "DATE FORMAT",
                    "Formato de data",
                    settingSelect("dateFormat", [
                        ["DD/MM/YYYY", "DD/MM/AAAA"],
                        ["MM/DD/YYYY", "MM/DD/AAAA"],
                        ["YYYY-MM-DD", "AAAA-MM-DD"]
                    ])
                ) +

                settingRow(
                    "TIME FORMAT",
                    "Formato de horário",
                    settingSelect("timeFormat", [
                        ["12", "12 horas"],
                        ["24", "24 horas"]
                    ])
                ) +

                settingRow(
                    "CONFIRM BEFORE DELETING",
                    "Pedir confirmação antes de excluir",
                    settingToggle("confirmDelete")
                )
        },

        // APPEARANCE
        {
            id: "appearance",
            n: "02",
            title: "APPEARANCE",
            sub: "Temas, cores e visual",

            rows:
                settingRow(
                    "THEME",
                    "Escolha uma identidade visual",
                    settingSelect("theme", [
                        ["wolf", "WOLF DEFAULT"],
                        ["midnight", "MIDNIGHT"],
                        ["crimson", "CRIMSON"],
                        ["arctic", "ARCTIC"],
                        ["emerald", "EMERALD"]
                    ])
                ) +

                settingRow(
                    "INTERFACE SCALE",
                    "Tamanho dos elementos",
                    settingSelect("scale", [
                        ["small", "Pequena"],
                        ["normal", "Normal"],
                        ["large", "Grande"]
                    ])
                ) +

                settingRow(
                    "ANIMATIONS",
                    "Ativar ou desativar efeitos visuais",

                    Object.entries(settings.animations).map(([k, v]) => `
                        <label class="settings-check">
                            <input
                                type="checkbox"
                                data-setting="animations.${k}"
                                ${v ? "checked" : ""}
                            >

                            ${
                                {
                                    hud: "HUD",
                                    transitions: "Transições",
                                    effects: "Efeitos",
                                    modules: "Módulos"
                                }[k]
                            }
                        </label>
                    `).join("")
                ) +

                settingRow(
                    "CUSTOM BACKGROUND",
                    "Escolher uma imagem local para o fundo",

                    `
                        <label class="wv-file-button">
                            Escolher imagem
                            <input
                                type="file"
                                id="background-file"
                                accept="image/*"
                                hidden
                            >
                        </label>

                        <button
                            class="wv-small-button"
                            data-action="clear-background"
                        >
                            Remover
                        </button>
                    `
                )
        },

        // SYSTEM
        {
            id: "system",
            n: "03",
            title: "SYSTEM",
            sub: "Funcionamento e notificações",

            rows:
                settingRow(
                    "START WITH WINDOWS",
                    "Recurso depende de uma versão desktop instalada",
                    `<span class="settings-unavailable">INDISPONÍVEL NA VERSÃO WEB</span>`
                ) +

                settingRow(
                    "PERFORMANCE MODE",
                    "Preferência de desempenho",
                    settingSelect("performance", [
                        ["auto", "Automático"],
                        ["quality", "Qualidade visual"],
                        ["performance", "Desempenho"]
                    ])
                ) +

                settingRow(
                    "BACKGROUND ACTIVITY",
                    "Manter preferências para quando a página estiver aberta",
                    settingToggle("backgroundActivity")
                ) +

                settingRow(
                    "SYSTEM NOTIFICATIONS",
                    "Permitir notificações do navegador",
                    settingToggle("notifications")
                ) +

                settingRow(
                    "AUTO UPDATE",
                    "Verificar atualizações automaticamente (quando houver servidor)",
                    settingToggle("autoUpdate")
                )
        },

        // STORAGE
        {
            id: "storage",
            n: "04",
            title: "STORAGE",
            sub: "Backups e espaço",

            rows:
                settingRow(
                    "STORAGE LOCATION",
                    "O navegador mantém os dados no armazenamento local",
                    `<span class="settings-unavailable">GERENCIADO PELO NAVEGADOR</span>`
                ) +

                settingRow(
                    "BACKUP SYSTEM",
                    "Exportar os dados do WOLFVERSE em arquivo JSON",

                    `
                        <button
                            class="wv-small-button"
                            data-action="backup"
                        >
                            CRIAR BACKUP
                        </button>

                        <label class="wv-file-button">
                            Restaurar
                            <input
                                type="file"
                                id="restore-file"
                                accept=".json,application/json"
                                hidden
                            >
                        </label>
                    `
                ) +

                settingRow(
                    "BACKUP FREQUENCY",
                    "Frequência preferida para lembrete de backup",
                    settingSelect("backupFrequency", [
                        ["daily", "Diariamente"],
                        ["weekly", "Semanalmente"],
                        ["monthly", "Mensalmente"],
                        ["manual", "Somente manual"]
                    ])
                ) +

                settingRow(
                    "STORAGE MONITOR",
                    "Exibir aviso de armazenamento do navegador (estimativa)",
                    settingToggle("storageMonitor")
                ) +

                settingRow(
                    "STORAGE ALERT",
                    "Limite de alerta (%)",
                    `
                        <input
                            class="settings-number"
                            type="number"
                            min="1"
                            max="99"
                            data-setting="storageAlert"
                            value="${settings.storageAlert}"
                        >
                    `
                )
        },

        // PRIVACY
        {
            id: "privacy",
            n: "05",
            title: "PRIVACY",
            sub: "Privacidade e permissões locais",

            rows:
                settingRow(
                    "APP LOCK",
                    "Bloqueio por senha exige versão com autenticação",
                    `<span class="settings-unavailable">NÃO IMPLEMENTADO</span>`
                ) +

                settingRow(
                    "DATA PRIVACY",
                    "Sincronização online opcional (ainda sem servidor)",
                    settingToggle("sync")
                ) +

                settingRow(
                    "TELEMETRY & USAGE DATA",
                    "Permitir coleta anônima (desativada por padrão)",
                    settingToggle("telemetry")
                ) +

                settingRow(
                    "PERMISSIONS",
                    "Preferências locais de permissões",

                    Object.entries(settings.permissions).map(([k, v]) => `
                        <label class="settings-check">
                            <input
                                type="checkbox"
                                data-setting="permissions.${k}"
                                ${v ? "checked" : ""}
                            >

                            ${
                                {
                                    files: "Arquivos",
                                    execution: "Executar programas",
                                    internet: "Internet",
                                    notifications: "Notificações",
                                    sync: "Sincronização"
                                }[k]
                            }
                        </label>
                    `).join("")
                )
        },

        // ABOUT
        {
            id: "about",
            n: "06",
            title: "ABOUT",
            sub: "Informações e diagnóstico",

            rows:
                settingRow(
                    "SYSTEM INFORMATION",
                    "Versão e tecnologias",
                    `<span class="settings-value">WOLFVERSE · v1.0 · HTML / CSS / JS</span>`
                ) +

                settingRow(
                    "UPDATE HISTORY",
                    "Registro desta versão",
                    `<span class="settings-value">v1.0 — Estrutura inicial e SETTINGS interativo</span>`
                ) +

                settingRow(
                    "DIAGNOSTICS",
                    "Verificar armazenamento e configurações",

                    `
                        <button
                            class="wv-small-button"
                            data-action="diagnostics"
                        >
                            GERAR DIAGNÓSTICO
                        </button>

                        <button
                            class="wv-small-button"
                            data-action="report"
                        >
                            BAIXAR RELATÓRIO
                        </button>
                    `
                )
        }
    ];

    body.innerHTML = `
        <section class="settings-app">

            <div class="settings-intro">

                <div>
                    <span class="settings-kicker">
                        WOLFVERSE / CONTROL CENTER
                    </span>

                    <h3>SYSTEM SETTINGS</h3>

                    <p>
                        Configure e personalize os sistemas do seu universo.
                    </p>
                </div>

                <span class="settings-status">
                    <i></i>
                    CONFIGURATION PANEL
                </span>

            </div>

            <div class="settings-sections">

                ${sections.map(section => `
                    <details
                        class="settings-section"
                        ${section.id === "general" ? "open" : ""}
                    >

                        <summary>

                            <span class="settings-section-number">
                                ${section.n}
                            </span>

                            <span class="settings-section-heading">
                                <strong>${section.title}</strong>
                                <small>${section.sub}</small>
                            </span>

                            <span class="settings-chevron">⌄</span>

                        </summary>

                        <div class="settings-section-content">
                            ${section.rows}
                        </div>

                    </details>
                `).join("")}

            </div>

            <p
                class="settings-save-status"
                id="settings-save-status"
            >
                ALTERAÇÕES SALVAS AUTOMATICAMENTE NESTE NAVEGADOR
            </p>

            <div class="settings-footer">
                <span>LOCAL CONFIGURATION</span>
                <span>WOLFVERSE // SETTINGS</span>
            </div>

        </section>
    `;

    // Configurações
    body.querySelectorAll("[data-setting]").forEach(control => {
        control.addEventListener("change", () => {
            const path = control.dataset.setting.split(".");
            let target = settings;

            for (let i = 0; i < path.length - 1; i++) {
                target = target[path[i]];
            }

            target[path[path.length - 1]] =
                control.type === "checkbox"
                    ? control.checked
                    : control.type === "number"
                        ? Number(control.value)
                        : control.value;

            saveSettings();

            document.getElementById("settings-save-status").textContent =
                "ALTERAÇÕES SALVAS";
        });
    });

    // Plano de fundo
    body.querySelector("#background-file").addEventListener("change", event => {
        const file = event.target.files[0];

        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            alert("Escolha uma imagem de até 2 MB.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            localStorage.setItem(
                "wolfverse_custom_background",
                reader.result
            );

            document.body.style.backgroundImage =
                `linear-gradient(#080704bb,#080704bb),url("${reader.result}")`;
        };

        reader.readAsDataURL(file);
    });

    // Restaurar backup
    body.querySelector("#restore-file").addEventListener("change", async event => {
        const file = event.target.files[0];

        if (!file) return;

        try {
            const data = JSON.parse(await file.text());

            if (!Array.isArray(data.projects) || !data.settings) {
                throw new Error("Backup incompatível.");
            }

            if (!confirm(
                "Restaurar este backup? Os projetos e configurações atuais serão substituídos."
            )) {
                return;
            }

            projects = data.projects;

            settings = {
                ...structuredClone(DEFAULT_SETTINGS),
                ...data.settings,

                animations: {
                    ...DEFAULT_SETTINGS.animations,
                    ...(data.settings.animations || {})
                },

                permissions: {
                    ...DEFAULT_SETTINGS.permissions,
                    ...(data.settings.permissions || {})
                }
            };

            saveProjects();
            saveSettings();
            renderSettings();

            alert("Backup restaurado.");

        } catch (error) {
            console.error("Erro ao restaurar backup:", error);
            alert("Arquivo de backup inválido ou incompatível.");
        }

        event.target.value = "";
    });

    // Ações
    body.querySelectorAll("[data-action]").forEach(button => {
        button.addEventListener("click", () => {

            if (button.dataset.action === "clear-background") {
                localStorage.removeItem("wolfverse_custom_background");
                document.body.style.backgroundImage = "";

                alert("Plano de fundo personalizado removido.");
            }

            if (button.dataset.action === "backup") {
                const data = {
                    version: 1,
                    createdAt: new Date().toISOString(),
                    projects,
                    settings
                };

                const blob = new Blob(
                    [JSON.stringify(data, null, 2)],
                    { type: "application/json" }
                );

                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = url;
                link.download = "wolfverse-backup.json";
                link.click();

                URL.revokeObjectURL(url);
            }

            if (button.dataset.action === "diagnostics") {
                const report = {
                    app: "WOLFVERSE",
                    version: "1.0",
                    date: new Date().toISOString(),
                    projects: projects.length,
                    settingsStorage: !!localStorage.getItem(SETTINGS_KEY),
                    projectStorage: !!localStorage.getItem(PROJECTS_STORAGE_KEY),
                    browser: navigator.userAgent
                };

                alert(
                    "Diagnóstico concluído.\n" +
                    "Projetos: " + report.projects + "\n" +
                    "Configurações salvas: " +
                    (report.settingsStorage ? "Sim" : "Não") + "\n" +
                    "Dados locais: " +
                    (report.projectStorage ? "OK" : "Sem dados")
                );

                window.wolfverseDiagnostic = report;
            }

            if (button.dataset.action === "report") {
                const report = window.wolfverseDiagnostic || {
                    app: "WOLFVERSE",
                    version: "1.0",
                    date: new Date().toISOString(),
                    projects: projects.length,
                    settings
                };

                const blob = new Blob(
                    [JSON.stringify(report, null, 2)],
                    { type: "application/json" }
                );

                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = url;
                link.download = "wolfverse-diagnostic.json";
                link.click();

                URL.revokeObjectURL(url);
            }
        });
    });

    const background = localStorage.getItem(
        "wolfverse_custom_background"
    );

    if (background) {
        document.body.style.backgroundImage =
            `linear-gradient(#080704bb,#080704bb),url("${background}")`;
    }
}

// ==========================================
// SYSTEM — CLOCK AND DATE
// ==========================================

function updateClock() {
    const now = new Date();

    const clock = document.getElementById("clock");
    const date = document.getElementById("date");

    if (!clock || !date) return;

    clock.textContent = now.toLocaleTimeString(
        settings.language || "pt-BR",
        {
            hour12: settings.timeFormat !== "24"
        }
    );

    const dateOptions =
        settings.dateFormat === "MM/DD/YYYY"
            ? {
                month: "2-digit",
                day: "2-digit",
                year: "numeric"
            }
            : settings.dateFormat === "YYYY-MM-DD"
                ? {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit"
                }
                : {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric"
                };

    date.textContent = now.toLocaleDateString(
        settings.language || "pt-BR",
        dateOptions
    );
}

// ==========================================
// WOLFVERSE — INITIALIZATION
// ==========================================

applySettings();
updateClock();

// Restaurar último módulo aberto
const lastModule = localStorage.getItem(LAST_MODULE_KEY);

if (lastModule && modules[lastModule]) {
    openModule(lastModule);
}

setInterval(updateClock, 1000);

console.log("WOLFVERSE HUD inicializado.");
