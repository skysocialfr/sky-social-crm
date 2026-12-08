// Crée le compte Studio 241 dans Supabase (lancé par le workflow
// « Créer compte Studio 241 »). Aucun mot de passe n'est choisi ni
// affiché ici : le compte reçoit un mot de passe aléatoire jetable, et
// la titulaire choisit le sien via « Mot de passe oublié » sur la page
// de connexion. Les journaux GitHub de ce dépôt sont publics : rien de
// secret ne doit y être imprimé.
import { createClient } from '@supabase/supabase-js'
import { randomBytes } from 'node:crypto'

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
const email = (process.env.USER_EMAIL || '').trim().toLowerCase()
if (!url || !key || !email) {
  console.error('Variables manquantes : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, USER_EMAIL')
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password: randomBytes(24).toString('base64url'),
  email_confirm: true,
})
if (error) {
  console.error('Erreur :', error.message)
  process.exit(1)
}

// Nom affiché dans le CRM.
const { error: profileError } = await supabase
  .from('user_profiles')
  .update({ company_name: 'Studio 241' })
  .eq('id', data.user.id)
if (profileError) console.warn('Profil non renommé :', profileError.message)

console.log('Compte créé. Choisir le mot de passe via « Mot de passe oublié » sur la page de connexion.')
