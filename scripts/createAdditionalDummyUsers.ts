// scripts/createAdditionalDummyUsers.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function createAdditionalDummyUsers() {
  const additionalUsers = [
    {
      name: "Gita Puspita",
      email: "gita@example.com",
      password: "password123",
      ign: "GitaGamer"
    },
    {
      name: "Hadi Wijaya",
      email: "hadi@example.com",
      password: "password123",
      ign: "HadiGamer"
    }
  ];

  try {
    for (const userData of additionalUsers) {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });
      
      if (existingUser) {
        console.log(`User ${userData.name} (${userData.email}) already exists, skipping...`);
        continue;
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = await prisma.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          password: hashedPassword,
          ign: userData.ign,
          role: "PLAYER"
        }
      });
      
      console.log(`Created user: ${user.name} (${user.email})`);
    }
    
    console.log("Additional dummy users created successfully!");
  } catch (error) {
    console.error("Error creating additional dummy users:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdditionalDummyUsers();