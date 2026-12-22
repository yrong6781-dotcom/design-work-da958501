(() => {
    const folder = document.querySelector(".project-folder");
    const grid = document.querySelector("#projects .projects-grid");
    if (!folder || !grid) return;

    const projects = Array.from(grid.querySelectorAll(".project-card"));
    if (projects.length !== 4) return;

    const toggle = folder.querySelector(".project-folder-toggle");
    const action = folder.querySelector(".project-folder-action");
    const returnButton = folder.querySelector(".project-folder-return");
    const files = folder.querySelector(".project-folder-files");
    const caption = folder.querySelector(".project-folder-caption");
    const heading = caption.querySelector("h3");
    const summary = caption.querySelector("p");
    const link = caption.querySelector("a");
    let selected = null;

    function setFolderOpen(open) {
        folder.dataset.state = open ? "open" : "closed";
        files.inert = !open;
        toggle.setAttribute("aria-expanded", String(open));
        action.textContent = open ? "收起文件夹 ↑" : "打开文件夹 ↗";
    }

    function returnToFolder() {
        const previous = selected;
        selected = null;
        folder.dataset.returning = "";
        setFolderOpen(true);
        previous.setAttribute("aria-pressed", "false");
        previous.firstElementChild.style.viewTransitionName = "";
        for (const file of files.children) file.inert = false;
        caption.hidden = true;
        returnButton.hidden = true;
        previous.focus({ preventScroll: true });
    }

    for (const project of projects) {
        const title = project.querySelector(".project-card-title").textContent.trim();
        const sourceImage = project.querySelector(".project-card-media img");
        const cover = sourceImage.cloneNode();
        const sourceLink = project.querySelector(".project-card-link");
        cover.alt = "";
        cover.style.viewTransitionName = "";
        cover.removeAttribute("loading");
        const file = document.createElement("button");
        file.type = "button";
        file.className = "project-folder-file";
        file.setAttribute("aria-label", title);
        file.setAttribute("aria-pressed", "false");
        file.append(cover);
        files.append(file);

        file.addEventListener("click", () => {
            if (selected === file) {
                returnToFolder();
                return;
            }
            selected = file;
            folder.dataset.state = "preview";
            file.setAttribute("aria-pressed", "true");
            cover.style.viewTransitionName = sourceImage.style.viewTransitionName;
            for (const other of files.children) other.inert = other !== file;
            heading.textContent = title;
            summary.textContent = project.dataset.summary;
            link.href = sourceLink.href;
            link.setAttribute("aria-label", "查看" + title);
            returnButton.hidden = false;
            caption.hidden = false;
        });
    }

    toggle.addEventListener("click", () => {
        delete folder.dataset.returning;
        setFolderOpen(folder.dataset.state === "closed");
    });

    returnButton.addEventListener("click", returnToFolder);
    folder.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (selected) {
            returnToFolder();
        } else if (folder.dataset.state === "open") {
            setFolderOpen(false);
            toggle.focus({ preventScroll: true });
        } else {
            return;
        }
        event.preventDefault();
    });

    grid.hidden = true;
    folder.hidden = false;
})();
