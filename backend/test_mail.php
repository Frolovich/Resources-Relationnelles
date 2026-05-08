<?php
require 'vendor/autoload.php';

use Symfony\Component\Mailer\Transport;
use Symfony\Component\Mailer\Mailer;
use Symfony\Component\Mime\Email;

$dsn = 'smtp://m.lyahevich89%40gmail.com:ztiqmmlvdyczqqay@smtp.gmail.com:587';

try {
    $transport = Transport::fromDsn($dsn);
    $mailer = new Mailer($transport);
    $email = (new Email())
        ->from('m.lyahevich89@gmail.com')
        ->to('m.lyahevich89@gmail.com')
        ->subject('Test reset password')
        ->text('Ceci est un test. Lien: http://localhost:3002/reset-password?token=test123');
    $mailer->send($email);
    echo "SENT OK\n";
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
