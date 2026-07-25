import express from "express";
import { authRouter } from "./auth/auth.route.js";


const Router = express.Router();

Router.use("/auth", authRouter);


export const APIS = Router;