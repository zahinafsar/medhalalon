import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash("admin123", 10);
  const studentPass = await bcrypt.hash("student123", 10);
  const guardianPass = await bcrypt.hash("guardian123", 10);

  await prisma.user.upsert({
    where: { email: "admin@medhalalon.org" },
    update: {},
    create: {
      email: "admin@medhalalon.org",
      name: "Platform Admin",
      passwordHash: adminPass,
      role: "ADMIN",
    },
  });

  const studentSeeds = [
    {
      email: "ayesha@student.test",
      name: "Ayesha Rahman",
      district: "Rangpur",
      institution: "Begum Rokeya University",
      year: "2nd Year",
      subject: "Computer Science",
      financialTier: "CRITICAL" as const,
      story: "Father passed away. Family of four depends on mother's tailoring work. Need housing in Dhaka and tuition support.",
      skills: ["JavaScript", "Python"],
    },
    {
      email: "rakib@student.test",
      name: "Rakib Hasan",
      district: "Khulna",
      institution: "Khulna University",
      year: "3rd Year",
      subject: "Agricultural Engineering",
      financialTier: "LOW" as const,
      story: "First-generation university student. Seeking mentorship and internship leads.",
      skills: ["AutoCAD", "Field Survey"],
    },
    {
      email: "tanzina@student.test",
      name: "Tanzina Akter",
      district: "Sylhet",
      institution: "Shahjalal Univ",
      year: "1st Year",
      subject: "Business",
      financialTier: "LOW" as const,
      story: "Need career counseling and part-time job placement.",
      skills: ["Accounting", "MS Office"],
    },
  ];

  for (const s of studentSeeds) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email,
        name: s.name,
        passwordHash: studentPass,
        role: "STUDENT",
      },
    });
    await prisma.studentProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        district: s.district,
        institution: s.institution,
        year: s.year,
        subject: s.subject,
        financialTier: s.financialTier,
        story: s.story,
        skills: s.skills,
        profileComplete: true,
        xp: 100,
        level: 1,
      },
    });
  }

  const guardianSeeds = [
    {
      email: "karim@guardian.test",
      name: "Karim Chowdhury",
      occupation: "Senior Software Engineer",
      organization: "Brain Station 23",
      district: "Dhaka",
      capacityNote: "Can mentor in tech, help with internship placements, advocate at universities, occasional financial support.",
    },
    {
      email: "shabana@guardian.test",
      name: "Shabana Karim",
      occupation: "Doctor",
      organization: "Square Hospital",
      district: "Dhaka",
      capacityNote: "Can provide accommodation in Dhaka, career counseling, monthly stipend for one student.",
    },
  ];

  for (const g of guardianSeeds) {
    const user = await prisma.user.upsert({
      where: { email: g.email },
      update: {},
      create: {
        email: g.email,
        name: g.name,
        passwordHash: guardianPass,
        role: "GUARDIAN",
      },
    });
    await prisma.guardianProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        occupation: g.occupation,
        organization: g.organization,
        district: g.district,
        capacityNote: g.capacityNote,
        profileComplete: true,
      },
    });
  }

  console.log("Seeded.");
  console.log("Admin: admin@medhalalon.org / admin123");
  console.log("Student: ayesha@student.test / student123");
  console.log("Guardian: karim@guardian.test / guardian123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
