// scripts/createDummyUsers.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function createDummyUsers() {
  const dummyUsers = [
    {
      name: "Andi Prasetyo",
      email: "andi@example.com",
      password: "password123",
      ign: "AndiGamer"
    },
    {
      name: "Budi Santoso",
      email: "budi@example.com",
      password: "password123",
      ign: "BudiGamer"
    },
    {
      name: "Citra Dewi",
      email: "citra@example.com",
      password: "password123",
      ign: "CitraGamer"
    },
    {
      name: "Dedi Kurniawan",
      email: "dedi@example.com",
      password: "password123",
      ign: "DediGamer"
    },
    {
      name: "Eka Putri",
      email: "eka@example.com",
      password: "password123",
      ign: "EkaGamer"
    },
    {
      name: "Fajar Nugroho",
      email: "fajar@example.com",
      password: "password123",
      ign: "FajarGamer"
    }
  ];

  try {
    for (const userData of dummyUsers) {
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
    
    console.log("All dummy users created successfully!");
  } catch (error) {
    console.error("Error creating dummy users:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createDummyUsers();