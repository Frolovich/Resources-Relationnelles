<?php

namespace App\Controller;

use App\Repository\CategoryRepository;
use App\Repository\ResourceRepository;
use App\Repository\StatistiqueRepository;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin')]
class AdminController extends AbstractController
{
    // GET /api/admin/users — liste des utilisateurs
    #[Route('/users', name: 'api_admin_users', methods: ['GET'])]
    public function users(UserRepository $userRepository): JsonResponse
    {
        $users = $userRepository->findAll();

        $data = array_map(fn($u) => [
            'id'           => $u->getId(),
            'email'        => $u->getEmail(),
            'name'         => $u->getName(),
            'surname'      => $u->getSurname(),
            'roles'        => $u->getRoles(),
            'status'       => $u->isStatus(),
            'registeredAt' => $u->getRegisteredAt()?->format('Y-m-d'),
        ], $users);

        return $this->json($data);
    }

    // PATCH /api/admin/users/{id}/toggle-status — activer/désactiver
    #[Route('/users/{id}/toggle-status', name: 'api_admin_toggle_user', methods: ['PATCH'])]
    public function toggleUser(
        string $id,
        UserRepository $userRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $userRepository->find($id);
        if (!$user) {
            return $this->json(['error' => 'User not found.'], Response::HTTP_NOT_FOUND);
        }

        $user->setStatus(!$user->isStatus());
        $em->flush();

        return $this->json(['status' => $user->isStatus()]);
    }

    // PATCH /api/admin/users/{id}/role — changer le rôle
    #[Route('/users/{id}/role', name: 'api_admin_change_role', methods: ['PATCH'])]
    public function changeRole(
        string $id,
        Request $request,
        UserRepository $userRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $userRepository->find($id);
        if (!$user) {
            return $this->json(['error' => 'User not found.'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true);
        $role = $data['role'] ?? null;

        $allowed = ['ROLE_USER', 'ROLE_MODERATOR', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN'];
        if (!in_array($role, $allowed)) {
            return $this->json(['error' => 'Invalid role.'], Response::HTTP_BAD_REQUEST);
        }

        $user->setRoles([$role]);
        $em->flush();

        return $this->json(['roles' => $user->getRoles()]);
    }

    // GET /api/admin/stats — statistiques globales
    #[Route('/stats', name: 'api_admin_stats', methods: ['GET'])]
    public function stats(
        UserRepository $userRepository,
        ResourceRepository $resourceRepository,
        StatistiqueRepository $statistiqueRepository
    ): JsonResponse {
        $totalUsers     = count($userRepository->findAll());
        $totalResources = count($resourceRepository->findAll());
        $totalViews     = array_sum(array_map(fn($s) => $s->getViews(), $statistiqueRepository->findAll()));
        $totalFavorites = array_sum(array_map(fn($s) => $s->getFavorites(), $statistiqueRepository->findAll()));

        return $this->json([
            'totalUsers'     => $totalUsers,
            'totalResources' => $totalResources,
            'totalViews'     => $totalViews,
            'totalFavorites' => $totalFavorites,
        ]);
    }

    // GET /api/admin/stats/export — export CSV
    #[Route('/stats/export', name: 'api_admin_stats_export', methods: ['GET'])]
    public function exportStats(
        ResourceRepository $resourceRepository,
        StatistiqueRepository $statistiqueRepository
    ): Response {
        $stats = $statistiqueRepository->findAll();

        $csv = "resource_id,description,views,favorites,saves,date_creation\n";
        foreach ($stats as $s) {
            $csv .= sprintf(
                "%d,%s,%d,%d,%d,%s\n",
                $s->getResource()?->getId() ?? 0,
                str_replace(',', ';', $s->getResource()?->getDescription() ?? ''),
                $s->getViews(),
                $s->getFavorites(),
                $s->getSaves(),
                $s->getDateCreation()?->format('Y-m-d')
            );
        }

        return new Response($csv, 200, [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="stats_export.csv"',
        ]);
    }
}
