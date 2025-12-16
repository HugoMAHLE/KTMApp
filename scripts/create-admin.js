const { DataSource, Entity, PrimaryGeneratedColumn, Column } = require('typeorm');
const bcrypt = require('bcryptjs');
require('dotenv').config();
require('reflect-metadata');

const UserRole = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  DEVELOPER: 'developer',
  VIEWER: 'viewer',
  GUEST: 'guest',
};

@Entity()
class User {
  @PrimaryGeneratedColumn()
  id;

  @Column({ unique: true })
  email;

  @Column()
  password;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.GUEST,
  })
  role;
}

const email = process.argv[2] || 'admin@example.com';
const password = process.argv[3] || 'admin123';

async function createAdmin() {
  if (process.argv.length < 3) {
    console.log('Usage: node scripts/create-admin.js [email] [password]');
    console.log('Defaults: email=admin@example.com, password=admin123');
    return;
  }

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    synchronize: true,
    logging: false,
    entities: [User],
  });

  try {
    await dataSource.initialize();
    console.log('Database connected');

    const hashedPassword = await bcrypt.hash(password, 10);

    const userRepo = dataSource.getRepository(User);

    const existing = await userRepo.findOne({ where: { email } });
    if (existing) {
      console.log('Admin user already exists');
      return;
    }

    const user = userRepo.create({
      email,
      password: hashedPassword,
      role: 'admin',
    });

    await userRepo.save(user);
    console.log('Admin user created successfully');
  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await dataSource.destroy();
  }
}

createAdmin();