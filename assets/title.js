window.addEventListener("DOMContentLoaded", (event) => {
	const title = document.querySelector(".page-header-headings .headline").innerText;
	const description = document.querySelector(".page-header-headings .caption").innerText;

    const header = document.createElement("div");

    const titleEl = document.createElement("h1");
    titleEl.textContent = title;
	titleEl.style.marginTop = '0px';
    header.appendChild(titleEl);

    if (description) {
        const descriptionEl = document.createElement("p");
        descriptionEl.textContent = description;
		descriptionEl.style.fontSize = '1.25em';
		descriptionEl.style.setProperty('margin', '0px', 'important');
        header.appendChild(descriptionEl);
    }

    header.style.marginBottom = '1em';
    document.querySelector(".contents").prepend(header);
});