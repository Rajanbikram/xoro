import { Router }                                    from "express";
import authMiddleware                                from "../../middleware/authmiddleware.js";
import { register, login, getMe, updateProfile }    from "../../Controller/user/userController.js";

const router = Router();
router.post("/register", register);
router.post("/login",    login);
router.get("/me",        authMiddleware, getMe);
router.put("/profile",   authMiddleware, updateProfile);
export default router;