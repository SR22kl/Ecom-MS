import { Router } from "express";
import {
  CreateProduct,
  DeleteProduct,
  GetProduct,
  GetProducts,
  UpdateProduct,
} from "../controllers/productController.js";
import { shouldBeAdmin } from "../middleware/authMiddleware.js";

const router: Router = Router();

router.post("/", shouldBeAdmin, CreateProduct);
router.put("/:id", shouldBeAdmin, UpdateProduct);
router.delete("/:id", shouldBeAdmin, DeleteProduct);
router.get("/", GetProducts);
router.get("/:id", GetProduct);

export default router;
