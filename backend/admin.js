import { Router } from 'express';
import db from './bd.js';
import { getSessionUserId } from './sessions.js';

const admin = Router();

async function requireAdmin(req, res, next) {
    res.set('Cache-Control', 'no-store');
    const userId = getSessionUserId(req);
    if (userId === null) {
        return res.status(401).json({ message: 'Connecte-toi pour accéder au tableau de bord.' });
    }

    try {
        const [[user]] = await db.query('SELECT role FROM users WHERE id = ?', [userId]);
        if (!user) {
            return res.status(401).json({ message: 'Connecte-toi pour accéder au tableau de bord.' });
        }
        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Accès réservé aux administrateurs.' });
        }
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: 'Impossible de vérifier les droits d’accès.' });
    }

    next();
}

admin.use(requireAdmin);

admin.get('/users', async (_, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role FROM users ORDER BY id');
        res.json(users);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Impossible de récupérer les utilisateurs' });
    }
});

admin.get('/projects', async (_, res) => {
    try {
        const [projects] = await db.query(
            'SELECT projects.id, projects.name, projects.description, projects.owner_id, users.name AS owner_name ' +
            'FROM projects JOIN users ON users.id = projects.owner_id ORDER BY projects.id DESC'
        );
        res.json(projects);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Impossible de récupérer les projets' });
    }
});

export default admin;
