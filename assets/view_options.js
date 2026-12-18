function applyStoredViewOptions() {
    // Apply text size
    const textSize = localStorage.getItem('text_size') || 'standard';
    const contents = document.querySelector('.contents');
    if (contents) {
        contents.style.fontSize = textSize === 'small' ? '0.875rem' : textSize === 'large' ? '1.25rem' : '1rem';
    }
    // Apply width
    const viewWidth = localStorage.getItem('view_width') || 'wide';
    document.documentElement.style.setProperty('--app-view-w', viewWidth === 'wide' ? '100vw' : '1584px');
}

function initViewOptions(retryCount = 0) {
    const sidebar = document.querySelector('.page-col-sd');
    if (!sidebar) {
        if (retryCount < 5) {
            setTimeout(() => initViewOptions(retryCount + 1), 500);
        }
        return;
    }

    // Width without scrollbar
    document.documentElement.style.setProperty('--scrollbar-w', (window.innerWidth - document.documentElement.clientWidth) + "px");

    const options = document.createElement('div');
    options.className = 'page-view-card body-2 mb-5 pa-5 v-sheet v-card grey--text text--darken-1';

    const createSelectWithLabel = (labelText, items, onChange, storageKey, defaultValue) => {
        const container = document.createElement('div');
        container.className = 'mb-1';
        const label = document.createElement('label');
        label.innerText = labelText;
        const select = document.createElement('select');
        // Restore from localStorage if exists, otherwise use default
        const storedValue = localStorage.getItem(storageKey);
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item.toLowerCase();
            option.text = item;
            select.appendChild(option);
        });
        if (storedValue) {
            select.value = storedValue;
        } else if (defaultValue) {
            select.value = defaultValue.toLowerCase();
        }
        select.addEventListener('change', (e) => {
            localStorage.setItem(storageKey, e.target.value);
            if (onChange) onChange(e.target.value);
        });
        // Trigger onChange on load if value exists or default is set
        if ((storedValue || defaultValue) && onChange) onChange(select.value);
        container.appendChild(label);
        container.appendChild(select);
        options.appendChild(container);
    };

    createSelectWithLabel('Text size: ', ['Small', 'Standard', 'Large'], (value) => {
        document.querySelector('.contents').style.fontSize = value === 'small' ? '0.875rem' : value === 'large' ? '1.25rem' : '1rem';
        }, 'text_size', 'Standard');
    createSelectWithLabel('Width: ', ['Standard', 'Wide'], (value) => {
        // 284px navigation sidebar + 20px margin-left + 948px content + 12px gap + 320px page-col-sd (2 * 12px side paddings) + scrollbar width, if any
        document.documentElement.style.setProperty('--app-view-w', value === 'wide' ? '100vw' : '1584px');
        }, 'view_width', 'Wide');

    sidebar.appendChild(options);
}

applyStoredViewOptions();
initViewOptions();