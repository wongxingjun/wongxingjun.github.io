let pages = [];
let resList = document.getElementById('searchResults');
let sInput = document.getElementById('searchInput');
let first, last, current_elem = null
let resultsAvailable = false;

fetch('../index.json')
    .then(response => response.json())
    .then(data => {
        pages = data;
        search();
    });

function activeToggle(ae) {
    document.querySelectorAll('.focus').forEach(function (element) {
        // rm focus class
        element.classList.remove("focus")
    });
    if (ae) {
        ae.focus()
        document.activeElement = current_elem = ae;
        ae.parentElement.classList.add("focus")
    } else {
        document.activeElement.parentElement.classList.add("focus")
    }
}

function reset() {
    resultsAvailable = false;
    resList.innerHTML = sInput.value = ''; // clear inputbox and searchResults
    sInput.focus(); // shift focus to input box
}

function search() {
    const query = sInput.value.trim().toLowerCase();
    const titles = [];
    const matches = [];
    if (query) {
        for (const page of pages) {
            if (page.title.toLowerCase().includes(query)) {
                titles.push(page);
            } else if (page.content.toLowerCase().includes(query)) {
                matches.push(page);
            }
        }
    }

    resList.replaceChildren();
    for (const page of titles.concat(matches)) {
        const entry = document.createElement('li');
        entry.className = 'post-entry';
        const header = document.createElement('header');
        header.className = 'entry-header';
        header.textContent = page.title + '\u00a0»';
        const link = document.createElement('a');
        link.href = page.permalink;
        link.setAttribute('aria-label', page.title);
        entry.append(header, link);
        resList.append(entry);
    }
    first = resList.firstChild;
    last = resList.lastChild;
    resultsAvailable = !!first;
}

sInput.addEventListener('input', search);

// kb bindings
document.onkeydown = function (e) {
    let key = e.key;
    let ae = document.activeElement;

    let inbox = document.getElementById("searchbox").contains(ae)

    if (ae === sInput) {
        let elements = document.getElementsByClassName('focus');
        while (elements.length > 0) {
            elements[0].classList.remove('focus');
        }
    } else if (current_elem) ae = current_elem;

    if (key === "Escape") {
        reset()
    } else if (!resultsAvailable || !inbox) {
        return
    } else if (key === "ArrowDown") {
        e.preventDefault();
        if (ae == sInput) {
            // if the currently focused element is the search input, focus the <a> of first <li>
            activeToggle(resList.firstChild.lastChild);
        } else if (ae.parentElement != last) {
            // if the currently focused element's parent is last, do nothing
            // otherwise select the next search result
            activeToggle(ae.parentElement.nextSibling.lastChild);
        }
    } else if (key === "ArrowUp") {
        e.preventDefault();
        if (ae.parentElement == first) {
            // if the currently focused element is first item, go to input box
            activeToggle(sInput);
        } else if (ae != sInput) {
            // if the currently focused element is input box, do nothing
            // otherwise select the previous search result
            activeToggle(ae.parentElement.previousSibling.lastChild);
        }
    } else if (key === "ArrowRight") {
        ae.click(); // click on active link
    }
}
