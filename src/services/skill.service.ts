// src/services/skill.service.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class SkillService {
  // ------------------------------
  // Create a skill category (admin)
  // ------------------------------
  static async createCategory(
    name: string,
    description?: string,
    iconUrl?: string
  ) {
    // ensure unique name
    const existing = await prisma.skillCategory.findUnique({ where: { name } });
    if (existing) throw new Error("Category with that name already exists");

    const category = await prisma.skillCategory.create({
      data: { name, description, iconUrl },
    });

    return category;
  }

  // ------------------------------
  // List all categories
  // ------------------------------
  static async listCategories() {
    return prisma.skillCategory.findMany({ orderBy: { name: "asc" } });
  }

  // ------------------------------
  // Create a skill (admin)
  // ------------------------------
  static async createSkill(
    name: string,
    description?: string,
    categoryId?: number,
    iconUrl?: string
  ) {
    // ensure unique skill name
    const existing = await prisma.skill.findUnique({ where: { name } });
    if (existing) throw new Error("Skill with that name already exists");

    const data: any = { name, description, iconUrl };

    // validate category if provided
    if (categoryId) {
      const cat = await prisma.skillCategory.findUnique({
        where: { id: categoryId },
      });
      if (!cat) throw new Error("Category not found");
      data.categoryId = categoryId;
    }

    const skill = await prisma.skill.create({
      data,
      include: { category: true },
    });
    return skill;
  }

  // ------------------------------
  // List all skills (optional filters)
  // ------------------------------
  static async listSkills(opts?: {
    categoryId?: number;
    q?: string;
    skip?: number;
    take?: number;
  }) {
    const where: any = {};

    if (opts?.categoryId) where.categoryId = opts.categoryId;

    if (opts?.q) {
      where.OR = [
        { name: { contains: opts.q, mode: "insensitive" } },
        { description: { contains: opts.q, mode: "insensitive" } },
      ];
    }

    const skills = await prisma.skill.findMany({
      where,
      include: { category: true },
      orderBy: { name: "asc" },
      skip: opts?.skip,
      take: opts?.take,
    });

    return skills;
  }

  // ------------------------------
  // Get single skill by ID
  // ------------------------------
  static async getSkill(id: number) {
    const skill = await prisma.skill.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!skill) throw new Error("Skill not found");
    return skill;
  }

  // ------------------------------
  // Update skill (admin)
  // ------------------------------
  static async updateSkill(
    id: number,
    payload: {
      name?: string;
      description?: string;
      categoryId?: number;
      iconUrl?: string;
    }
  ) {
    const skill = await prisma.skill.findUnique({ where: { id } });
    if (!skill) throw new Error("Skill not found");

    // validate new name
    if (payload.name && payload.name !== skill.name) {
      const dupe = await prisma.skill.findUnique({
        where: { name: payload.name },
      });
      if (dupe) throw new Error("Another skill with that name already exists");
    }

    // validate category if provided
    if (payload.categoryId) {
      const cat = await prisma.skillCategory.findUnique({
        where: { id: payload.categoryId },
      });
      if (!cat) throw new Error("Category not found");
    }

    const updated = await prisma.skill.update({
      where: { id },
      data: {
        name: payload.name ?? undefined,
        description: payload.description ?? undefined,
        categoryId: payload.categoryId ?? undefined,
        iconUrl: payload.iconUrl ?? undefined,
      },
      include: { category: true },
    });

    return updated;
  }

  // ------------------------------
  // Delete skill (admin)
  // ------------------------------
  static async deleteSkill(id: number) {
    await prisma.skill.delete({ where: { id } });
    return { message: "Skill deleted" };
  }
}
