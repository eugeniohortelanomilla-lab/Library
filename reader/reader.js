/* ===== STATE MANAGEMENT ===== */
let books = [];
const currentUsername = sessionStorage.getItem("currentUsername") || "Guest";
let myBookshelf = JSON.parse(localStorage.getItem(`bookshelf_${currentUsername}`)) || [];

document.addEventListener("DOMContentLoaded", () => {
    loadInitialBooks();
    checkNotifications(); //This checks for messages from the librarian
});
    
    const searchInput = document.getElementById('search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = books.filter(b => 
                b.title.toLowerCase().includes(term) || 
                b.author.toLowerCase().includes(term)
            );
            displayBooks(filtered);
        });
    }

/* ===== DATA FETCHING ===== */
async function loadInitialBooks() {
    try {
        const response = await fetch('../shared/books.json'); 
        if (!response.ok) throw new Error("JSON not found");
        books = await response.json();
        displayBooks(books);
    } catch (error) {
        console.error("Path error:", error);
    }
}

/* ===== NOTIFICATION CHECKER ===== */
/* ===== NOTIFICATION SYSTEM ===== */
function checkNotifications() {
    const key = `notifications_${currentUsername}`;
    const note = localStorage.getItem(key);
    
    if (note) {
        // Show the message in the UI
        const msgElement = document.getElementById('message');
        if (msgElement) {
            msgElement.innerText = "🔔 " + note;
            msgElement.style.color = "#a855f7"; //Purple matching your theme
        }
        
        // Alert the user immediately
        alert("NOTIFICATION FROM LIBRARIAN:\n\n" + note);
        
        //clear it after they've seen it so it doesn't pop up forever
        localStorage.removeItem(key);
    }
}

function showToast(text) {
    const toast = document.createElement('div');
    toast.className = 'notification-toast glass-card';
    toast.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:20px;">🔔</span>
            <p style="margin:0; font-size:0.9rem; color:white;">${text}</p>
        </div>
    `;
    document.body.appendChild(toast);

    //fade out after 5 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 5000);
}

//Ensure this runs on load
document.addEventListener("DOMContentLoaded", () => {
    loadInitialBooks();
    checkNotifications(); 
});

/* ===== UPDATED SUBMISSION ===== */
function submitBook() {
    const title = document.getElementById('sTitle').value.trim();
    const author = document.getElementById('sAuthor').value.trim();
    if(!title || !author) return alert("Fill both fields!");

    let pending = JSON.parse(localStorage.getItem("librarySubmissions")) || [];
    
    //WE ADD 'suggestedBy' HERE so the Librarian knows who to reply to
    pending.push({ 
        title, 
        author, 
        suggestedBy: currentUsername, 
        cover: 'https://via.placeholder.com/150?text=Suggestion', 
        category: 'Suggestion' 
    });
    
    localStorage.setItem("librarySubmissions", JSON.stringify(pending));
    
    document.getElementById('sTitle').value = "";
    document.getElementById('sAuthor').value = "";
    alert("Suggestion sent to Librarian!");
}

/* ===== CORE DISPLAY (Exact card match) ===== */
function displayBooks(list) {
    const container = document.getElementById('bookContainer');
    if (!container) return;
    container.innerHTML = "";

    list.forEach((book, index) => {
        container.innerHTML += `
        <div class="card" onclick="openBook(${index}, 'main')" style="cursor:pointer;">
            <img src="${book.cover || 'https://via.placeholder.com/150'}" alt="Cover">
            <div class="card-info">
                <span class="category-tag">${book.category || 'Literature'}</span>
                <h3>${book.title}</h3>
                <p>${book.author} • ${book.year}</p>
                <div class="card-buttons" onclick="event.stopPropagation()">
                    <button class="btn" style="background:#a855f7; color:white;" onclick="addToBookshelf(${index})">+ Shelf</button>
                    <button class="btn" style="background:${book.status === 'Available' ? '#10b981' : '#f43f5e'}; color:white;">${book.status}</button>
                </div>
            </div>
        </div>`;
    });
    document.getElementById('count').textContent = list.length;
}

/* ===== MODAL / READING LOGIC ===== */
function openBook(index, type) {
    const book = (type === 'main') ? books[index] : myBookshelf[index];
    const modal = document.getElementById('bookModal');
    
    document.getElementById('modalTitle').innerText = book.title;
    document.getElementById('modalAuthor').innerText = "By " + book.author;
    document.getElementById('modalYear').innerText = book.year || "N/A";
    document.getElementById('modalStatus').innerText = book.status || "Available";
    document.getElementById('modalImg').src = book.cover;
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('bookModal').style.display = 'none';
}

/* ===== UPDATED START READING ===== */
function startReading() {
    const title = document.getElementById('modalTitle').innerText;
    
    // 1.find the book object to get its readLink
    const book = books.find(b => b.title === title) || myBookshelf.find(b => b.title === title);
    
    if (book && book.readLink) {
        // 2.create the reader overlay on the fly
        const readerOverlay = document.createElement('div');
        readerOverlay.id = "readerOverlay";
        readerOverlay.style = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: #0f172a; z-index: 2000; display: flex; flex-direction: column;
        `;

        readerOverlay.innerHTML = `
            <div style="padding: 20px; background: #1e293b; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155;">
                <h3 style="color: white; margin: 0;">Reading: ${book.title}</h3>
                <button onclick="document.getElementById('readerOverlay').remove()" class="btn btn-delete">Close Reader</button>
            </div>
            <iframe src="${book.readLink}" style="width: 100%; height: 100%; border: none; background: white;"></iframe>
        `;

        document.body.appendChild(readerOverlay);
        closeModal(); //hide the info modal
    } else {
        alert("System: This digital archive is currently empty. The Librarian has not uploaded the manuscript yet.");
    }
}

/* ===== READER ACTIONS ===== */
function addToBookshelf(index) {
    const book = books[index];
    if (myBookshelf.find(b => b.title === book.title)) return alert("Already in your shelf");
    
    myBookshelf.push(book);
    localStorage.setItem(`bookshelf_${currentUsername}`, JSON.stringify(myBookshelf));
    alert("Added to your personal shelf!");
}

function showBookshelf() {
    document.getElementById('bookContainer').style.display = 'none';
    document.getElementById('bookshelf-view').style.display = 'block';
    document.getElementById('view-title').innerText = "My Personal Shelf";
    displayBookshelf();
}

function showMainLibrary() {
    document.getElementById('bookContainer').style.display = 'grid';
    document.getElementById('bookshelf-view').style.display = 'none';
    document.getElementById('view-title').innerHTML = `Central Collection (<span id="count">${books.length}</span>)`;
    displayBooks(books);
}

function displayBookshelf() {
    const container = document.getElementById('bookshelfContainer');
    if (!container) return;
    
    container.innerHTML = myBookshelf.length ? "" : "<p style='color:white; opacity:0.5; padding: 20px;'>Your shelf is empty.</p>";
    
    myBookshelf.forEach((book, index) => {
        container.innerHTML += `
        <div class="card" onclick="openBook(${index}, 'shelf')" style="cursor:pointer;">
            <img src="${book.cover || 'https://via.placeholder.com/150'}" alt="Cover">
            <div class="card-info">
                <span class="category-tag">${book.category || 'Personal'}</span>
                <h3>${book.title}</h3>
                <p>${book.author}</p>
                <div class="card-buttons" onclick="event.stopPropagation()">
                    <button class="btn btn-delete" style="width:100%; background:#f43f5e; color:white;" onclick="removeFromBookshelf(${index})">Remove Book</button>
                </div>
            </div>
        </div>`;
    });
}

function removeFromBookshelf(index) {
    if (confirm("Remove this book from your shelf?")) {
        myBookshelf.splice(index, 1);
        localStorage.setItem(`bookshelf_${currentUsername}`, JSON.stringify(myBookshelf));
        displayBookshelf();
    }
}

/* ===== SUGGESTION LOGIC (Connects to Librarian) ===== */
function submitSuggestion() {
    const title = document.getElementById('sTitle').value.trim();
    const author = document.getElementById('sAuthor').value.trim();

    if (!title || !author) return alert("Please fill in both fields");

    let pending = JSON.parse(localStorage.getItem("librarySubmissions")) || [];
    pending.push({ 
        title, 
        author, 
        cover: 'https://via.placeholder.com/150?text=Suggestion',
        category: 'Reader Choice',
        year: '2026',
        status: 'Available'
    });
    
    localStorage.setItem("librarySubmissions", JSON.stringify(pending));
    
    document.getElementById('sTitle').value = "";
    document.getElementById('sAuthor').value = "";
    alert("Suggestion sent! The Librarian will review it shortly.");
}