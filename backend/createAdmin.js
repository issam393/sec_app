import db from './bd.js'

const [name, email, password] = process.argv.slice(2)

try {
  if (!name || !email || !password) {
    console.error('Usage : node createAdmin.js "Nom" "email" "mot_de_passe"')
    process.exitCode = 1
  } else {
    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
      [name, email, password]
    )

    console.log(`Admin créé : ${name} (${email}), ID ${result.insertId}`)
  }
} catch (error) {
  console.error(error.code === 'ER_DUP_ENTRY'
    ? 'Cet email existe déjà. Choisis un autre email.'
    : `Création impossible : ${error.message}`)
  process.exitCode = 1
} finally {
  await db.end()
}
