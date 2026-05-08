UPDATE users SET roles = '["ROLE_ADMIN"]' WHERE email = 'newtest@mail.com';
UPDATE users SET roles = '["ROLE_MODERATOR"]' WHERE email = 'modo@ressources.fr';
SELECT email, roles FROM users WHERE email IN ('newtest@mail.com', 'modo@ressources.fr');
