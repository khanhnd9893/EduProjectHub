<?php
$host = "localhost";
$dbname = "eduproje_eduprojecthub";
$username = "eduproje_hubuser";
$password = "Ku)@;RlaMh2I3bc6";

$conn = new PDO(
    "mysql:host={$host};dbname={$dbname};charset=utf8mb4",
    $username,
    $password,
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]
);