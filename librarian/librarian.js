let books = [];
let pendingBooks = JSON.parse(localStorage.getItem("librarySubmissions")) || [];
let myBookshelf = JSON.parse(localStorage.getItem("bookshelf_admin")) || [];
const currentUsername = "admin";

/* ===== INITIALIZATION ===== */
document.addEventListener("DOMContentLoaded", () => {
    loadInitialBooks();
    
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
});

/* ===== DATA FETCHING ===== */
async function loadInitialBooks() {
    try {
        const response = await fetch('../shared/books.json'); 
        if (!response.ok) throw new Error("JSON not found");
        books = await response.json();
    } catch (error) {
        console.error("Path error:", error);
    }
    displayBooks(books);
    renderPendingList(); // Fixed: Moved inside the async flow
}

/* ===== CORE DISPLAY ===== */
function displayBooks(list) {
    const container = document.getElementById('bookContainer');
    if (!container) return;
    container.innerHTML = "";

    list.forEach((book, index) => {
        container.innerHTML += `
        <div class="card" onclick="openBook(${index})" style="cursor:pointer;">
            <img src="${book.cover || 'https://via.placeholder.com/150'}" alt="Cover">
            <div class="card-info">
                <span class="category-tag">${book.category}</span>
                <h3>${book.title}</h3>
                <p>${book.author} • ${book.year}</p>
                <div class="card-buttons" onclick="event.stopPropagation()">
                    <button class="btn" style="background:#a855f7; color:white;" onclick="addToBookshelf(${index})">+ Shelf</button>
                    <button class="btn" style="background:${book.status === 'Available' ? '#10b981' : '#f43f5e'}; color:white;" onclick="toggleStatus(${index})">${book.status}</button>
                </div>
            </div>
        </div>`;
    });
    document.getElementById('count').textContent = list.length;
}





/* ===== MODAL / READING LOGIC ===== */
function openBook(index) {
    const book = books[index];
    const modal = document.getElementById('bookModal');
    
    document.getElementById('modalTitle').innerText = book.title;
    document.getElementById('modalAuthor').innerText = "By " + book.author;
    document.getElementById('modalYear').innerText = book.year;
    document.getElementById('modalStatus').innerText = book.status;
    document.getElementById('modalImg').src = book.cover;
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('bookModal').style.display = 'none';
}

function startReading() {
    const title = document.getElementById('modalTitle').innerText;
    alert("System: Opening digital archives for " + title);
}

/* ===== LIBRARIAN ACTIONS ===== */
function addBook() {
    const titleInput = document.getElementById('title');
    if (!titleInput.value.trim()) return alert("Title is required.");

    const newBook = {
        title: titleInput.value.trim(),
        author: document.getElementById('author').value || "Unknown",
        year: document.getElementById('year').value || "2026",
        category: document.getElementById('category').value || "General",
        cover: document.getElementById('imgUrl').value || "https://via.placeholder.com/150",
        status: "Available"
    };

    books.push(newBook);
    displayBooks(books);
    clearInputs();
    document.getElementById('message').innerText = "Book added successfully!";
}

/* ===== SUGGESTION ENGINE ===== */
function renderPendingList() {
    const panel = document.getElementById('review-panel');
    const container = document.getElementById('pendingBooks');
    if (!panel || !container) return;

    if (pendingBooks.length > 0) {
        panel.style.display = 'block';
        container.innerHTML = pendingBooks.map((book, index) => `
            <div class="glass-card" style="padding: 15px; margin-top: 10px; display: flex; justify-content: space-between; align-items: center;">
                <div><h4>${book.title}</h4><p>${book.author}</p></div>
                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-post" onclick="approveBook(${index})">Approve</button>
                    <button class="btn btn-delete" onclick="rejectBook(${index})">Reject</button>
                </div>
            </div>`).join('');
    } else {
        panel.style.display = 'none';
    }
}

/* ===== UPDATED SUGGESTION ENGINE ===== */
/* ===== LIBRARIAN APPROVAL/REJECTION ===== */

function approveBook(index) {
    const book = pendingBooks[index];
    
    // 1.move to main library
    books.push(book);
    
    // 2.Notify the Reader if we know who they are
    if (book.suggestedBy) {
        localStorage.setItem(`notifications_${book.suggestedBy}`, `✅ Approved: Your suggestion "${book.title}" is now in the library!`);
    }

    pendingBooks.splice(index, 1);
    localStorage.setItem("librarySubmissions", JSON.stringify(pendingBooks));
    displayBooks(books);
    renderPendingList();
}

function rejectBook(index) {
    const book = pendingBooks[index];
    const reason = prompt(`Why are you rejecting "${book.title}"?`, "Not suitable for the collection.");
    
    if (reason === null) return; // Cancel if librarian hits cancel

    //Notify the Reader
    if (book.suggestedBy) {
        localStorage.setItem(`notifications_${book.suggestedBy}`, `❌ Rejected: "${book.title}". Reason: ${reason}`);
    }

    pendingBooks.splice(index, 1);
    localStorage.setItem("librarySubmissions", JSON.stringify(pendingBooks));
    renderPendingList();
}

/* ===== UTILS ===== */
function toggleStatus(index) {
    books[index].status = books[index].status === "Available" ? "Borrowed" : "Available";
    displayBooks(books);
}

function clearInputs() {
    document.querySelectorAll('.admin-controls input').forEach(i => i.value = "");
}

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
    displayBookshelf();
}

function showMainLibrary() {
    document.getElementById('bookContainer').style.display = 'grid';
    document.getElementById('bookshelf-view').style.display = 'none';
}

function displayBookshelf() {
    const container = document.getElementById('bookshelfContainer');
    if (!container) return;
    
    container.innerHTML = myBookshelf.length ? "" : "<p style='color:white; opacity:0.5;'>Your admin shelf is empty.</p>";
    
    myBookshelf.forEach((book, index) => {
        container.innerHTML += `
        <div class="card" onclick="openBookFromShelf(${index})" style="cursor:pointer;">
            <img src="${book.cover || 'https://via.placeholder.com/150'}" alt="Cover">
            <div class="card-info">
                <span class="category-tag">${book.category || 'Personal'}</span>
                <h3>${book.title}</h3>
                <p>${book.author}</p>
                <div class="card-buttons" onclick="event.stopPropagation()">
                    <button class="btn btn-delete" style="width:100%;" onclick="removeFromBookshelf(${index})">Remove from Shelf</button>
                </div>
            </div>
        </div>`;
    });
}

//function to open the modal specifically for books on the shelf
function openBookFromShelf(index) {
    const book = myBookshelf[index];
    const modal = document.getElementById('bookModal');
    
    document.getElementById('modalTitle').innerText = book.title;
    document.getElementById('modalAuthor').innerText = "By " + book.author;
    document.getElementById('modalYear').innerText = book.year || "N/A";
    document.getElementById('modalStatus').innerText = book.status || "In Shelf";
    document.getElementById('modalImg').src = book.cover;
    
    modal.style.display = 'flex';
}

//Function to remove a book from the Admin Personal Shelf
function removeFromBookshelf(index) {
    if (confirm("Remove this book from your personal shelf?")) {
        myBookshelf.splice(index, 1);
        localStorage.setItem("bookshelf_admin", JSON.stringify(myBookshelf));
        displayBookshelf();
    }
}

//ensure the general deleteBook function (for the main library) works
function deleteBook() {
    const titleToDelete = document.getElementById('title').value.trim();
    if (!titleToDelete) return alert("Please type the exact title in the sidebar to delete from main library.");
    
    const initialLength = books.length;
    books = books.filter(b => b.title.toLowerCase() !== titleToDelete.toLowerCase());
    
    if (books.length < initialLength) {
        displayBooks(books);
        clearInputs();
        alert(`"${titleToDelete}" has been removed from the central collection.`);
    } else {
        alert("Book not found in main collection. Check the spelling!");
    }
}