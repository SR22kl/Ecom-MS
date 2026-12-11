import { Request, Response } from "express";
import { prisma, Prisma } from "@repo/product-db";

export const createCategory = async (req: Request, res: Response) => {
  const data: Prisma.CategoryCreateInput = req.body;

  const category = await prisma.category.create({ data });

  return res
    .status(201)
    .json({ status: "success", message: "Category created", category });
};

export const updateCategory = async (req: Request, res: Response) => {
  const { id } = req.params;
  const data: Prisma.CategoryUpdateInput = req.body;

  const updatedCategory = await prisma.category.update({
    where: { id: Number(id) },
    data,
  });

  return res.status(200).json({
    status: "success",
    message: "Category updated",
    category: updatedCategory,
  });
};

export const deleteCategory = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || isNaN(Number(id))) {
    return res.status(400).json({
      status: "error",
      message: "Valid Category ID is required",
    });
  }

  try {
    const deletedCategory = await prisma.category.delete({
      where: { id: Number(id) },
    });

    return res.status(200).json({
      status: "success",
      message: "Category deleted successfully",
      category: deletedCategory,
    });
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({
        status: "error",
        message: `Category with ID ${id} is already deleted or doesn't exist.`,
      });
    }

    throw error;
  }
};

export const getCategories = async (req: Request, res: Response) => {
  const categories = await prisma.category.findMany();

  return res.status(200).json({ status: "success", categories });
};
