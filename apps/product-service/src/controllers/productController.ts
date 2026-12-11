import { Request, Response } from "express";
import { prisma, Prisma } from "@repo/product-db";
import { StripeProductType } from "@repo/types";
import { producer } from "../utils/kafka.js";

export const CreateProduct = async (req: Request, res: Response) => {
  const data: Prisma.ProductCreateInput = req.body;

  const { colors, images } = data;
  if (!colors || !Array.isArray(colors) || colors.length === 0) {
    return res
      .status(400)
      .json({ status: "error", message: "Colors Array is Required!" });
  }

  if (!images || typeof images !== "object") {
    return res
      .status(400)
      .json({ status: "error", message: "Images Object is Required!" });
  }

  const missingColors = colors.filter((color) => !(color in images));

  if (missingColors.length > 0) {
    return res.status(400).json({
      status: "error",
      message: `Missing images for colors: ${missingColors.join(", ")}`,
      missingColors,
    });
  }

  const product = await prisma.product.create({ data });

  const stripeProduct: StripeProductType = {
    id: product.id.toString(),
    name: product.name,
    price: product.price,
  };

  producer.send("product.created", { value: stripeProduct });

  return res
    .status(201)
    .json({ status: "success", message: "Product created", product });
};

export const UpdateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const data: Prisma.ProductUpdateInput = req.body;

  const updatedProduct = await prisma.product.update({
    where: { id: Number(id) },
    data,
  });

  return res.status(200).json({
    status: "success",
    message: "Product updated",
    product: updatedProduct,
  });
};

export const DeleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;

  // Check if product exists
  const existingProduct = await prisma.product.findUnique({
    where: { id: Number(id) },
  });

  // If product doesn't exist
  if (!existingProduct) {
    return res.status(404).json({
      status: "error",
      message: `Product with ID ${id} is already deleted or doesn't exist.`,
    });
  }

  const deletedProduct = await prisma.product.delete({
    where: { id: Number(id) },
  });

  producer.send("product.deleted", { value: Number(id) });

  return res.status(200).json({
    status: "success",
    message: "Product deleted",
    product: deletedProduct,
  });
};

export const GetProducts = async (req: Request, res: Response) => {
  const { sort, category, search, limit } = req.query;

  const orderBy = (() => {
    switch (sort) {
      case "asc":
        return { price: Prisma.SortOrder.asc };
        break;
      case "desc":
        return { price: Prisma.SortOrder.desc };
        break;
      case "oldest":
        return { createdAt: Prisma.SortOrder.asc };
        break;
      default:
        return { createdAt: Prisma.SortOrder.desc };
        break;
    }
  })();

  const products = await prisma.product.findMany({
    where: {
      category: { slug: category as string },
      name: { contains: search as string, mode: "insensitive" },
    },
    orderBy,
    take: limit ? Number(limit) : undefined,
  });

  return res.status(200).json({ status: "success", products });
};

export const GetProduct = async (req: Request, res: Response) => {
  const { id } = req.params;

  const product = await prisma.product.findUnique({
    where: { id: Number(id) },
  });

  if (!product) {
    return res.status(404).json({
      status: "error",
      message: "Product not found",
    });
  }

  return res.status(200).json({
    status: "success",
    message: "Product details retrieved successfully",
    product,
  });
};
