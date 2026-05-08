<?php
require __DIR__.'/vendor/autoload.php';

$kernel = new \App\Kernel('dev', true);
$kernel->boot();

$em = $kernel->getContainer()->get('doctrine')->getManager();
$user = $em->getRepository(\App\Entity\User::class)->findOneBy(['email' => 'modo@ressources.fr']);

if ($user) {
    $user->setRoles(['ROLE_MODERATOR']);
    $em->flush();
    echo "OK: modo@ressources.fr => ROLE_MODERATOR\n";
} else {
    echo "User not found\n";
}
