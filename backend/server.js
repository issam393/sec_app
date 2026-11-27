import express from 'express';
import cors from 'cors';
import db from './bd.js';

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
}));

app.use(express.json());

app.get('/', (_, res) => {
    res.json({ message: "Backend is working!" });
});

app.post("/register",async (req, res) => {

    const { name, email, password } = req.body

    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
        return res.status(400).json({ message: 'Renseigne le nom, l’email et le mot de passe.' });
    }

    try {

        await db.query(
            'INSERT INTO users (name , email , password ) VALUES (? , ? , ? )',
            [name.trim(), email.trim(), password]
        )

        res.status(201).json({
            message: 'User registered successfully'
        })
        
    } catch (error) {
        console.error(error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Cet email est déjà utilisé. Connecte-toi ou choisis un autre email.' });
        }

        res.status(500).json({
            message: 'Registration failed'
        });
    }
    
})

app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
        return res.status(400).json({ message: 'Renseigne ton email et ton mot de passe.' });
    }

    try {
        const [users] = await db.query(
            'SELECT id, name, email, role FROM users WHERE email = ? AND password = ?',
            [email.trim(), password]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect'
            });
        }

        res.json({
            message: 'Login successful',
            user: users[0]
        });
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Login failed'
        });
    }
});


app.post('/projects', async (req, res) => {
    const { name, description, owner_id } = req.body;

    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 || !Number.isInteger(Number(owner_id)) || Number(owner_id) < 1) {
        return res.status(400).json({ message: 'Un nom de projet (100 caractères maximum) et un propriétaire sont nécessaires.' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)',
            [name.trim(), typeof description === 'string' ? description.trim() : '', owner_id]
        );

        res.status(201).json({
            message: 'Project created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error(error.message);

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ message: 'Le propriétaire du projet n’existe pas.' });
        }

        res.status(500).json({
            message: 'Project creation failed'
        });
    }
});

app.get('/projects/user/:ownerId', async (req, res) => {
    try {
        const [projects] = await db.query(
            'SELECT id, name, description FROM projects WHERE owner_id = ? ORDER BY id DESC',
            [req.params.ownerId]
        );

        res.json(projects);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Impossible de récupérer les projets'
        });
    }
});

app.get('/projects/:id', async (req, res) => {
    try {
        const [projects] = await db.query(
            'SELECT id, name, description FROM projects WHERE id = ?',
            [req.params.id]
        );

        if (projects.length === 0) {
            return res.status(404).json({ message: 'Projet introuvable' });
        }

        res.json(projects[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Impossible de récupérer le projet' });
    }
});

app.get('/projects/:id/comments', async (req, res) => {
    try {
        const [comments] = await db.query(
            `SELECT comments.id, comments.content, users.name
             FROM comments JOIN users ON users.id = comments.user_id
             WHERE comments.project_id = ? ORDER BY comments.id`,
            [req.params.id]
        );

        res.json(comments);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Impossible de récupérer les commentaires' });
    }
});

app.post('/projects/:id/comments', async (req, res) => {
    const { user_id, content } = req.body;

    if (!user_id || typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({ message: 'Écris un commentaire et connecte-toi.' });
    }

    try {
        const [projects] = await db.query('SELECT id FROM projects WHERE id = ?', [req.params.id]);
        if (projects.length === 0) {
            return res.status(404).json({ message: 'Projet introuvable' });
        }

        const [result] = await db.query(
            'INSERT INTO comments (project_id, user_id, content) VALUES (?, ?, ?)',
            [req.params.id, user_id, content.trim()]
        );

        res.status(201).json({ id: result.insertId, content: content.trim() });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Impossible de publier le commentaire' });
    }
});

app.get('/users', async (_, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role FROM users ORDER BY id');
        res.json(users);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Impossible de récupérer les utilisateurs' });
    }
});

app.get('/projects', async (_, res) => {
    try {
        const [projects] = await db.query(
            `SELECT projects.id, projects.name, projects.description, projects.owner_id, users.name AS owner_name
             FROM projects JOIN users ON users.id = projects.owner_id
             ORDER BY projects.id DESC`
        );
        res.json(projects);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Impossible de récupérer les projets' });
    }
});

app.listen(3000, () => {
    console.log('Serveur : http://localhost:3000');
});
