<?php
header('Content-Type: application/json'); 
include 'db.php'; 

$sql = "SELECT title, author, cover_url, status FROM books";
$result = $conn->query($sql);

$books = array();

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $books[] = $row; 
    }
}

// Sends the list back to your JavaScript
echo json_encode($books);

$conn->close();
?>