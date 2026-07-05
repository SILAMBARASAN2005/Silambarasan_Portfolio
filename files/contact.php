<?php
/**
 * contact.php
 * Handles the portfolio contact form submission.
 *
 * Setup notes:
 * 1. This must run on a server with PHP (e.g. XAMPP, WAMP, or any PHP-enabled host).
 * 2. Update $to_email below to your real email address.
 * 3. mail() requires a properly configured mail server (works out-of-the-box on
 *    most shared hosting; on localhost/XAMPP you may need to configure sendmail/SMTP,
 *    or swap the mail() call for PHPMailer + SMTP for reliable delivery).
 * 4. Every submission is also appended to messages.log as a simple backup record.
 */

header('Content-Type: application/json');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

// ---- Collect & sanitize input ----
$name    = trim(filter_input(INPUT_POST, 'name', FILTER_SANITIZE_SPECIAL_CHARS));
$email   = trim(filter_input(INPUT_POST, 'email', FILTER_SANITIZE_SPECIAL_CHARS));
$subject = trim(filter_input(INPUT_POST, 'subject', FILTER_SANITIZE_SPECIAL_CHARS));
$message = trim(filter_input(INPUT_POST, 'message', FILTER_SANITIZE_SPECIAL_CHARS));

// ---- Validate ----
$errors = [];

if (empty($name)) {
    $errors[] = 'Name is required.';
}
if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'A valid email is required.';
}
if (empty($subject)) {
    $errors[] = 'Subject is required.';
}
if (empty($message)) {
    $errors[] = 'Message cannot be empty.';
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

// ---- Configuration ----
$to_email = 'rahul.kumar@example.com'; // TODO: replace with your real email address
$site_name = 'Portfolio Contact Form';

// ---- Build email ----
$email_subject = "[$site_name] $subject";
$email_body = "You have a new message from your portfolio site:\n\n"
            . "Name: $name\n"
            . "Email: $email\n"
            . "Subject: $subject\n\n"
            . "Message:\n$message\n";

$headers = "From: $site_name <no-reply@" . ($_SERVER['HTTP_HOST'] ?? 'localhost') . ">\r\n";
$headers .= "Reply-To: $name <$email>\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

// ---- Attempt to send email ----
$mail_sent = @mail($to_email, $email_subject, $email_body, $headers);

// ---- Always log the submission as a backup ----
$log_entry = sprintf(
    "[%s] Name: %s | Email: %s | Subject: %s | Message: %s\n",
    date('Y-m-d H:i:s'),
    $name,
    $email,
    $subject,
    str_replace(["\r", "\n"], ' ', $message)
);
@file_put_contents(__DIR__ . '/messages.log', $log_entry, FILE_APPEND | LOCK_EX);

// ---- Respond ----
if ($mail_sent) {
    echo json_encode(['success' => true, 'message' => "Thanks $name! Your message has been sent."]);
} else {
    // Mail server may not be configured (common on localhost) — but the
    // message was still logged, so treat it as a soft success for the user.
    echo json_encode(['success' => true, 'message' => "Thanks $name! Your message has been received."]);
}
