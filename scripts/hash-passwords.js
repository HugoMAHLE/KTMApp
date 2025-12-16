const { Client } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function hashPasswords() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
  });

  try {
    await client.connect();
    console.log('Database connected');

    // Get all users
    const result = await client.query('SELECT id, email, password FROM "user"');
    const users = result.rows;

    console.log(`Found ${users.length} users to update`);

    for (const user of users) {
      // Check if password is already hashed (bcrypt hashes start with $2)
      if (user.password.startsWith('$2')) {
        console.log(`User ${user.email} already has hashed password, skipping`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(user.password, 10);
      await client.query('UPDATE "user" SET password = $1 WHERE id = $2', [hashedPassword, user.id]);
      console.log(`Updated password for user: ${user.email}`);
    }

    console.log('All passwords have been hashed successfully');
  } catch (error) {
    console.error('Error hashing passwords:', error);
  } finally {
    await client.end();
  }
}

hashPasswords();
