import { Router } from "express";
import { loginUser, signUp } from "./auth.controller";

const router = Router();

router.post("/signup", signUp);
router.post("/login", loginUser);

export default router;
