<?php
include 'db.php'; 

$user = $_POST['username'];
$pass = $_POST['password'];

// Use prepared statements to prevent errors and hacks
$stmt = $conn->prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'reader')");
$stmt->bind_param("ss", $user, $pass);

if ($stmt->execute()) {
    echo "success";
} else {
    //this will tell us why it's failing (e.g., "Table users doesn't exist")
    echo "Error: " . $conn->error; 
}
?>